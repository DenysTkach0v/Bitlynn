"use client";

import React, { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { C } from "@/components/arcade/tokens";
import { useArcadeStore } from "@/components/arcade/useArcadeStore";
import { BitIcon, CheckIcon, FONT_MONO, PixelBurst, XpIcon } from "@/components/arcade/ui";
import { haptic, sfx } from "@/components/arcade/arcadeAudio";
import { BackChevron, Cta, SquareButton } from "@/components/mobile/kit";
import { emit } from "@/lib/events";
import { skillsMasteredBy } from "@/skills/mastery";
import { findLesson } from "./courses";
import { LESSON_REWARD, PracticeQuestion, TheoryCard } from "./lessonTypes";
import { CodeScheme, Scheme } from "./Scheme";

type Step = { kind: "theory"; card: TheoryCard } | { kind: "practice"; q: PracticeQuestion; order: number[]; n: number } | { kind: "done" };

function shuffle(n: number) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Один урок: картки теорії зі схемами → практика (обери відповідь, побач
 * пояснення) → підсумок. Без таймерів і ігор — дитина йде у своєму темпі.
 */
export function LessonScreen({ id, onBack, onOpen }: { id: string; onBack: () => void; onOpen: (id: string) => void }) {
  const found = findLesson(id);
  const completeLesson = useArcadeStore((s) => s.completeLesson);

  const steps = useMemo<Step[]>(() => {
    if (!found) return [];
    const { lesson } = found;
    return [
      ...lesson.theory.map((card) => ({ kind: "theory" as const, card })),
      ...lesson.practice.map((q, n) => ({ kind: "practice" as const, q, n, order: shuffle(q.options.length) })),
      { kind: "done" as const },
    ];
    // new order every time the lesson opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const [idx, setIdx] = useState(0);
  const [picks, setPicks] = useState<Record<number, number>>({});
  const [result, setResult] = useState<{ firstTime: boolean } | null>(null);
  const [firstTry, setFirstTry] = useState<number | null>(null); // right answers on the first pass
  const scroller = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  if (!found) return null;
  const { lesson, index, list } = found;
  const step = steps[idx];
  const theoryCount = lesson.theory.length;
  const practiceCount = lesson.practice.length;
  const correct = steps.filter((s, i) => s.kind === "practice" && picks[i] === 0).length;
  const next = list[index + 1];

  const goTo = (i: number) => {
    setIdx(i);
    scroller.current?.scrollTo({ top: 0 });
  };

  const advance = () => {
    if (busy.current) return; // double tap guard
    busy.current = true;
    setTimeout(() => (busy.current = false), 250);
    const nextIdx = idx + 1;
    if (steps[nextIdx]?.kind === "done" && !result) {
      // Only the first pass counts: a practice retry shows the right answers, so it is not a first try.
      // The lesson only announces mastered skills; it knows nothing about the story.
      for (const skill of skillsMasteredBy(lesson.id, correct, practiceCount)) emit("skillMastered", { skill });
      const r = completeLesson(lesson.id, LESSON_REWARD);
      setResult(r);
      setFirstTry(correct);
      sfx(r.firstTime ? "rankup" : "pearl");
      haptic(12);
    } else {
      sfx("sheet"); // page turn
    }
    goTo(nextIdx);
  };

  const pick = (opt: number) => {
    if (picks[idx] !== undefined) return;
    setPicks((p) => ({ ...p, [idx]: opt }));
    if (opt === 0) {
      sfx("right");
      haptic(8);
    } else {
      sfx("almost");
    }
  };

  const stageLabel =
    step.kind === "theory" ? `ТЕОРІЯ ${idx + 1} з ${theoryCount}` : step.kind === "practice" ? `ПРАКТИКА ${step.n + 1} з ${practiceCount}` : "ПІДСУМОК";
  const answered = step.kind === "practice" && picks[idx] !== undefined;

  return (
    <div className="absolute inset-0">
      <SquareButton label="До списку уроків" onClick={onBack}>
        <BackChevron />
      </SquareButton>
      <span className="absolute left-[72px] top-[14px] text-[12px]" style={{ fontFamily: FONT_MONO, color: C.muted }}>
        УРОК {index + 1} · {stageLabel}
      </span>
      <h1 className="absolute left-[72px] right-4 top-[32px] m-0 truncate text-[19px] font-bold">{lesson.title}</h1>

      {/* progress: one segment per card */}
      <div className="absolute left-5 right-5 top-[76px] flex gap-1" aria-hidden="true">
        {steps.slice(0, -1).map((s, i) => {
          const done = i < idx;
          const now = i === idx;
          const missed = s.kind === "practice" && picks[i] !== undefined && picks[i] !== 0;
          return (
            <span
              key={i}
              className="h-1.5 flex-1 rounded-full"
              style={{ background: missed ? C.almost : done || now ? "var(--acc)" : C.line, opacity: now ? 0.55 : 1 }}
            />
          );
        })}
      </div>

      <div ref={scroller} className="absolute bottom-[184px] left-0 right-0 top-[96px] overflow-y-auto px-5 pb-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.16 }}
            className="flex flex-col gap-3.5"
          >
            {step.kind === "theory" && (
              <>
                <h2 className="m-0 text-[21px] font-bold leading-[1.2]">{step.card.title}</h2>
                <p className="m-0 text-[15px] leading-[1.5]" style={{ color: "#C9CDDB" }}>
                  {step.card.text}
                </p>
                <Scheme s={step.card.scheme} />
              </>
            )}

            {step.kind === "practice" && (
              <>
                <h2 className="m-0 text-[19px] font-bold leading-[1.3]">{step.q.q}</h2>
                {step.q.code && <CodeScheme lines={step.q.code} />}
                <div role="radiogroup" aria-label="Варіанти відповіді" className="flex flex-col gap-2">
                  {step.order.map((opt) => {
                    const chosen = picks[idx] === opt;
                    const right = opt === 0;
                    const show = answered && (right || chosen);
                    const tone = right ? C.success : C.danger;
                    return (
                      <motion.button
                        key={opt}
                        // wrong pick shakes, the right answer gives a small hop
                        animate={answered && chosen && !right ? { x: [0, -7, 7, -5, 5, 0] } : answered && right ? { scale: [1, 1.04, 1] } : { x: 0, scale: 1 }}
                        transition={{ duration: 0.35 }}
                        type="button"
                        role="radio"
                        aria-checked={chosen}
                        disabled={answered}
                        onClick={() => pick(opt)}
                        className="arc-card flex min-h-[52px] items-center gap-3 rounded-[14px] px-4 py-2.5 text-left text-[15px] outline-none"
                        style={{
                          border: show ? `2px solid ${tone}` : `1px solid ${C.line}`,
                          background: show ? (right ? C.successSoft : "#2A1520") : C.card,
                          color: C.text,
                          opacity: answered && !show ? 0.55 : 1,
                          fontFamily: /[<>{}#=:("[]/.test(step.q.options[opt]) ? FONT_MONO : undefined,
                        }}
                      >
                        <span className="flex-1">{step.q.options[opt]}</span>
                        {show && (
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[13px] font-bold" style={{ background: tone, color: "#0E0F13" }}>
                            {right ? <CheckIcon size={13} /> : "✗"}
                          </span>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
                {answered && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    role="status"
                    className="rounded-[14px] px-4 py-3 text-[14px] leading-[1.45]"
                    style={{ background: picks[idx] === 0 ? C.successSoft : C.almostSoft, border: `1px solid ${picks[idx] === 0 ? C.success : C.almost}55` }}
                  >
                    <b style={{ color: picks[idx] === 0 ? C.success : C.almost }}>{picks[idx] === 0 ? "Так! " : "Майже. "}</b>
                    {step.q.explain}
                  </motion.div>
                )}
              </>
            )}

            {step.kind === "done" && (
              <div className="relative flex flex-col items-center gap-3 pt-6 text-center">
                <PixelBurst colors={["#FF7AB6", C.bits, C.xp, C.success]} originY="12%" />
                <motion.span
                  className="flex h-16 w-16 items-center justify-center rounded-full"
                  style={{ background: "var(--acc)", color: "var(--acc-on)" }}
                  initial={{ scale: 0.3, rotate: -30 }}
                  animate={{ scale: [0.3, 1.18, 0.94, 1], rotate: 0 }}
                  transition={{ duration: 0.55, ease: "easeOut" }}
                >
                  <CheckIcon size={30} />
                </motion.span>
                <h2 className="m-0 text-[24px] font-bold">Урок пройдено!</h2>
                <p className="m-0 text-[15px]" style={{ color: C.muted }}>
                  Правильно з першої спроби: <b style={{ color: C.text, fontFamily: FONT_MONO }}>{firstTry ?? correct} з {practiceCount}</b>
                </p>
                {result?.firstTime ? (
                  <div className="flex gap-2">
                    <span className="flex items-center gap-1.5 rounded-[10px] border px-3 py-2 text-[15px] font-bold" style={{ fontFamily: FONT_MONO, borderColor: C.line, background: C.card }}>
                      <XpIcon size={14} /> +{LESSON_REWARD.xp} XP
                    </span>
                    <span className="flex items-center gap-1.5 rounded-[10px] border px-3 py-2 text-[15px] font-bold" style={{ fontFamily: FONT_MONO, borderColor: C.line, background: C.card }}>
                      <BitIcon size={14} /> +{LESSON_REWARD.bits} біт
                    </span>
                  </div>
                ) : (
                  <p className="m-0 text-[14px]" style={{ color: C.muted }}>
                    Нагороду за цей урок уже отримано. Повторювати — корисно!
                  </p>
                )}
                {correct < practiceCount && (
                  <button type="button" onClick={() => { sfx("tap"); setPicks({}); goTo(theoryCount); }} className="mt-2 text-[15px] font-semibold underline-offset-4 hover:underline" style={{ color: "var(--acc-ring)" }}>
                    Пройти практику ще раз
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {step.kind === "done" ? (
        <>
          <Cta onClick={() => (next ? onOpen(next.id) : onBack())}>{next ? "Наступний урок" : "До списку"}</Cta>
          {next && (
            <button type="button" onClick={() => { sfx("tap"); onBack(); }} className="absolute left-0 right-0 top-[748px] text-center text-[15px] font-semibold" style={{ color: C.muted }}>
              До списку уроків
            </button>
          )}
        </>
      ) : (
        <>
          <Cta onClick={advance} disabled={step.kind === "practice" && !answered}>
            {step.kind === "practice" && !answered ? "Обери відповідь" : steps[idx + 1]?.kind === "done" ? "Завершити" : "Далі"}
          </Cta>
          {idx > 0 && step.kind === "theory" && (
            <button type="button" onClick={() => { sfx("tap"); goTo(idx - 1); }} className="absolute left-0 right-0 top-[748px] text-center text-[15px] font-semibold" style={{ color: C.muted }}>
              ‹ Назад
            </button>
          )}
        </>
      )}
    </div>
  );
}

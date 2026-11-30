"use client";

import React, { useState } from "react";
import { C, GAMES, GameId, RANKS, fmt, rankById, rankFor, rankIndexFor } from "@/components/arcade/tokens";
import { useArcadeStore } from "@/components/arcade/useArcadeStore";
import { DIRECTIONS, Direction } from "@/components/arcade/questions";
import { CheckIcon, FONT_MONO } from "@/components/arcade/ui";
import { sfx } from "@/components/arcade/arcadeAudio";
import { Art, At, BackChevron, BitsChip, Cta, SquareButton } from "./kit";
import { COURSES } from "@/components/learn/courses";

const DIR_INFO: Record<Direction, { blurb: string }> = {
  python: { blurb: "Перша справжня мова програмування: команди, цикли, списки." },
  web: { blurb: "Як влаштовані сайти: теги HTML, стилі CSS і трохи JavaScript." },
  logic: { blurb: "Мислення програміста без коду: алгоритми, умови, пошук помилок." },
};

/**
 * Застосунок «Навчання»: режим (він же визначає питання в Аркадах) і уроки
 * цього режиму — теорія зі схемами + практика, без ігор.
 */
export function LearnScreen({ onBack, onPlay, onLesson }: { onBack: () => void; onPlay: () => void; onLesson: (id: string) => void }) {
  const direction = useArcadeStore((s) => s.direction);
  const setDirection = useArcadeStore((s) => s.setDirection);
  const done = useArcadeStore((s) => s.lessonsDone);
  const lessons = COURSES[direction] ?? [];
  const doneCount = lessons.filter((l) => done.includes(l.id)).length;
  const nextIdx = lessons.findIndex((l) => !done.includes(l.id));
  const next = nextIdx >= 0 ? lessons[nextIdx] : lessons[0];

  return (
    <div className="absolute inset-0">
      <SquareButton label="Назад до BitOS" onClick={onBack}>
        <BackChevron />
      </SquareButton>
      <h1 className="absolute left-[72px] top-[22px] m-0 text-[20px] font-bold">Навчання</h1>
      <At r={12} y={16}>
        <BitsChip />
      </At>

      {/* the learning mode — one place for lessons and arcade questions */}
      <div role="radiogroup" aria-label="Режим навчання" className="absolute left-5 right-5 top-[76px] flex gap-1 rounded-[14px] p-1" style={{ background: C.card, border: `1px solid ${C.line}` }}>
        {DIRECTIONS.map((d) => {
          const on = d.id === direction;
          return (
            <button
              key={d.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => {
                sfx("tap");
                setDirection(d.id);
              }}
              className="h-10 flex-1 rounded-[10px] text-[15px] font-bold outline-none"
              style={{ background: on ? "var(--acc)" : "transparent", color: on ? "var(--acc-on)" : C.muted }}
            >
              {d.label}
            </button>
          );
        })}
      </div>
      <p className="absolute left-5 right-5 top-[134px] m-0 text-[14px] leading-[20px]" style={{ color: C.muted }}>
        {DIR_INFO[direction].blurb}
      </p>

      {lessons.length > 0 ? (
        <>
          <div className="absolute left-5 right-5 top-[184px] flex items-center justify-between">
            <span className="text-[12px]" style={{ fontFamily: FONT_MONO, color: C.muted }}>
              УРОКИ · ТЕОРІЯ І ПРАКТИКА
            </span>
            <span className="text-[13px] font-bold" style={{ fontFamily: FONT_MONO }}>
              {doneCount}/{lessons.length}
            </span>
          </div>
          <div className="absolute left-5 right-5 top-[206px] h-1.5 overflow-hidden rounded-full" style={{ background: C.line }}>
            <div className="h-full rounded-full" style={{ width: `${(doneCount / lessons.length) * 100}%`, background: "var(--acc)" }} />
          </div>
          <ol className="absolute bottom-[184px] left-0 right-0 top-[224px] m-0 flex list-none flex-col gap-2 overflow-y-auto px-5 pb-3">
            {lessons.map((l, i) => {
              const isDone = done.includes(l.id);
              const isNext = l.id === next?.id && !isDone;
              return (
                <li key={l.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      sfx("tap");
                      onLesson(l.id);
                    }}
                    className="arc-card flex min-h-[60px] w-full items-center gap-3 rounded-[14px] px-3 text-left outline-none"
                    style={{ border: isNext ? "2px solid var(--acc)" : `1px solid ${C.line}`, background: isNext ? "var(--acc-soft)" : C.card, color: C.text }}
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-[14px] font-bold"
                      style={{ fontFamily: FONT_MONO, background: isDone ? C.successSoft : C.bg, color: isDone ? C.success : C.text }}
                    >
                      {isDone ? <CheckIcon size={15} /> : i + 1}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <b className="truncate text-[15px]">{l.title}</b>
                      <span className="truncate text-[13px]" style={{ color: C.muted }}>
                        {l.sub}
                      </span>
                    </span>
                    <span className="text-[18px]" style={{ color: C.muted }} aria-hidden="true">
                      ›
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <Cta onClick={() => next && onLesson(next.id)}>{doneCount === lessons.length ? "Повторити урок 1" : `Урок ${nextIdx + 1}`}</Cta>
          <button
            type="button"
            onClick={() => {
              sfx("tap");
              onPlay();
            }}
            className="absolute left-0 right-0 top-[748px] text-center text-[15px] font-semibold"
            style={{ color: C.muted }}
          >
            До Аркад ›
          </button>
        </>
      ) : (
        <>
          <div className="absolute left-5 right-5 top-[200px] flex flex-col gap-2 rounded-2xl border px-4 py-5 text-center" style={{ borderColor: C.line, background: C.card }}>
            <b className="text-[17px]">Уроки готуємо</b>
            <span className="text-[14px] leading-[20px]" style={{ color: C.muted }}>
              Поки що тренуйся в Аркадах — питання там уже з цього режиму. Готові уроки є в режимі «Веб».
            </span>
          </div>
          <Cta onClick={onPlay}>До Аркад</Cta>
        </>
      )}
    </div>
  );
}

/** Застосунок «Аркади» (4.0): поточний режим (змінюється в «Навчанні») + один список тренажерів, відкритих рангом. */
export function ArcadeScreen({ onBack, onPlay, onLearn }: { onBack: () => void; onPlay: (g: GameId) => void; onLearn: () => void }) {
  const xp = useArcadeStore((s) => s.xp);
  const best = useArcadeStore((s) => s.best);
  const direction = useArcadeStore((s) => s.direction);
  const rank = rankFor(xp);
  const isOpen = (id: GameId) => {
    const g = GAMES.find((x) => x.id === id)!;
    return g.ready && rankIndexFor(xp) >= RANKS.findIndex((r) => r.id === g.unlockRank);
  };
  const order: GameId[] = ["snake", "maze", "catch", "delivery", "factory"];
  const [sel, setSel] = useState<GameId>("snake");
  const opened = order.filter(isOpen).length;
  const selMeta = GAMES.find((g) => g.id === sel)!;
  const dirLabel = DIRECTIONS.find((d) => d.id === direction)!.label;

  return (
    <div className="absolute inset-0">
      <SquareButton label="Назад" onClick={onBack}>
        <BackChevron />
      </SquareButton>
      <h1 className="absolute left-[72px] top-[22px] m-0 text-[20px] font-bold">Аркади</h1>
      <At r={12} y={16}>
        <BitsChip />
      </At>
      {/* the learning mode is chosen in one place only — «Навчання»; here just show it */}
      <button
        type="button"
        onClick={() => {
          sfx("tap");
          onLearn();
        }}
        className="arc-card absolute left-5 right-5 top-[86px] flex h-14 items-center justify-between gap-3 rounded-[14px] border px-4 text-left outline-none"
        style={{ background: C.card, borderColor: C.line, color: C.text }}
      >
        <span className="flex flex-col">
          <span className="text-[12px]" style={{ fontFamily: FONT_MONO, color: C.muted }}>
            ПИТАННЯ
          </span>
          <b className="text-[16px]">{dirLabel}</b>
        </span>
        <span className="text-[14px] font-semibold" style={{ color: "var(--acc-ring)" }}>
          Змінити ›
        </span>
      </button>
      <span className="absolute left-5 top-[158px] text-[13px]" style={{ color: C.muted }}>
        Ранг {rank.label} · відкрито {opened} з 5 тренажерів
      </span>

      <div className="absolute left-5 right-5 top-[184px] flex flex-col gap-2.5">
        {order.map((id) => {
          const g = GAMES.find((x) => x.id === id)!;
          const open = isOpen(id);
          const on = sel === id && open;
          const need = rankById(g.unlockRank);
          const b = best[id];
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              aria-disabled={!open}
              onClick={() => {
                if (!open) return;
                sfx("tap");
                setSel(id);
              }}
              className="arc-card flex min-h-[68px] w-full items-center gap-3 rounded-[14px] px-3.5 text-left outline-none"
              style={{
                border: on ? "2px solid var(--acc)" : open ? `1px solid ${C.line}` : "1px dashed #3A3D4C",
                background: on ? "var(--acc-soft)" : open ? C.card : "transparent",
                cursor: open ? "pointer" : "default",
              }}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={{ background: C.bg, color: open ? "var(--acc)" : C.muted }}>
                <Art name={`game_${id}`} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                <b className="text-[15px]" style={{ color: open ? C.text : C.muted }}>
                  {g.title}
                </b>
                <span className="text-[13px]" style={{ color: C.muted }}>
                  {open ? (
                    b !== undefined ? (
                      <>
                        Твій найкращий: <span style={{ fontFamily: FONT_MONO }}>{b}/{g.steps}</span>
                      </>
                    ) : (
                      "Ще не грав — спробуй!"
                    )
                  ) : g.ready ? (
                    `з рангом ${need.label} · ${fmt(need.xp)} XP`
                  ) : (
                    `з рангом ${need.label}`
                  )}
                </span>
              </span>
              {open && (
                <span
                  className="h-5 w-5 shrink-0 rounded-full"
                  style={on ? { border: "6px solid var(--acc)", background: "var(--acc-on)" } : { border: "2px solid #3A3D4C" }}
                />
              )}
            </button>
          );
        })}
      </div>

      <p className="absolute left-5 right-5 top-[586px] m-0 text-center text-[14px]" style={{ color: C.muted }}>
        Обрано: <b style={{ color: C.text }}>{selMeta.title}</b>
        {sel === "catch" ? " · слова про залізо" : ` · питання: ${dirLabel}`}
      </p>
      <Cta onClick={() => onPlay(sel)}>Грати</Cta>
    </div>
  );
}

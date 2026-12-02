"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { C } from "@/components/arcade/tokens";
import { FONT_MONO } from "@/components/arcade/ui";
import { haptic, sfx } from "@/components/arcade/arcadeAudio";
import { Cta } from "@/components/mobile/kit";
import { DEFAULT_LINE_MS, SCENE_MAX_MS, StoryChoice, StoryScene as SceneDef } from "./types";

const SPEAKER = { mira: "МІРА · ШІ лабораторії", linn: "Лінн" };

/**
 * One story moment over the room: lines one by one (tap «Далі» or wait),
 * an optional choice, and «Пропустити» always visible. Never longer than
 * SCENE_MAX_MS — then it closes by itself as watched. Skipped moments still
 * give their light and are kept in the finds journal (storyStore.finish).
 */
export function StoryScene({ beat, onDone }: { beat: { id: string; scene: SceneDef; choice?: StoryChoice[] }; onDone: (r: { skipped: boolean; choiceId?: string }) => void }) {
  const [line, setLine] = useState(0);
  const done = useRef(false);
  const lines = beat.scene.lines;
  const last = line >= lines.length - 1;
  const choosing = last && !!beat.choice?.length;

  const close = (r: { skipped: boolean; choiceId?: string }) => {
    if (done.current) return;
    done.current = true;
    onDone(r);
  };

  useEffect(() => {
    sfx("wave");
    haptic(10);
    // hard cap: a scene is never longer than 30 s
    const cap = setTimeout(() => close({ skipped: false }), SCENE_MAX_MS);
    return () => clearTimeout(cap);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat.id]);

  // lines move on by themselves; the last line waits for the child
  useEffect(() => {
    if (last) return;
    const t = setTimeout(() => setLine((l) => l + 1), beat.scene.lineMs ?? DEFAULT_LINE_MS);
    return () => clearTimeout(t);
  }, [line, last, beat.scene.lineMs]);

  return (
    <motion.div className="absolute inset-0 z-40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-label="Сюжетна сцена">
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(8,9,12,0) 0%, rgba(8,9,12,.55) 45%, rgba(8,9,12,.92) 100%)" }} />

      <div className="absolute left-5 right-5 top-[330px] rounded-2xl border p-4" style={{ background: "rgba(23,24,31,.96)", borderColor: C.line }}>
        <div className="flex items-start justify-between gap-3">
          <span className="pt-1 text-[12px]" style={{ fontFamily: FONT_MONO, color: beat.scene.speaker === "mira" ? C.xp : "var(--acc)" }}>
            {SPEAKER[beat.scene.speaker]}
          </span>
          <button
            type="button"
            onClick={() => {
              sfx("tap");
              close({ skipped: true });
            }}
            className="arc-icon -mr-2 -mt-2 flex h-12 min-w-[48px] items-center justify-center rounded-xl px-3 text-[14px] font-semibold outline-none"
            style={{ color: C.muted }}
          >
            Пропустити
          </button>
        </div>
        <AnimatePresence mode="wait">
          <motion.p
            key={line}
            className="m-0 mt-1 min-h-[72px] text-[18px] font-semibold leading-[1.4]"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {lines[line]}
          </motion.p>
        </AnimatePresence>
        <div className="mt-2 flex gap-1" aria-hidden="true">
          {lines.map((_, i) => (
            <span key={i} className="h-1.5 flex-1 rounded-full" style={{ background: i <= line ? "var(--acc)" : C.line }} />
          ))}
        </div>
        {choosing && (
          <div className="mt-3 flex flex-col gap-2">
            {beat.choice!.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  sfx("tap");
                  close({ skipped: false, choiceId: c.id });
                }}
                className="arc-card h-12 rounded-[14px] border px-4 text-left text-[15px] font-semibold outline-none"
                style={{ background: C.bg, borderColor: C.line, color: C.text }}
              >
                {c.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {!choosing && <Cta onClick={() => (last ? close({ skipped: false }) : setLine((l) => l + 1))}>{last ? "Готово" : "Далі"}</Cta>}
    </motion.div>
  );
}

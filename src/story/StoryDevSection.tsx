"use client";

import React from "react";
import { C } from "@/components/arcade/tokens";
import { FONT_MONO } from "@/components/arcade/ui";
import { sfx } from "@/components/arcade/arcadeAudio";
import { emit } from "@/lib/events";
import { ALL_FLAGS, BEATS, MAX_LIGHT, SKILLS } from "./content";
import { useStoryStore } from "./storyStore";

const btn = "h-11 rounded-xl border px-2 text-[12px] font-semibold outline-none";

/**
 * Story part of the developer panel: master any skill (through the same
 * skillMastered event a lesson sends), show any moment now, set flags,
 * reset the story. Not for kids — only inside DevPanel.
 */
export function StoryDevSection({ onPlay }: { onPlay: () => void }) {
  const s = useStoryStore();
  const tap = (fn: () => void) => () => {
    sfx("tap");
    fn();
  };
  // the scene opens under the panel, so the panel folds away to show it
  const play = (fn: () => void) =>
    tap(() => {
      fn();
      onPlay();
    });
  const on = (active: boolean) => ({
    borderColor: active ? "var(--acc)" : C.line,
    background: C.bg,
    color: C.text,
  });

  return (
    <div className="flex max-h-[340px] flex-col gap-2 overflow-y-auto">
      <span className="text-[12px]" style={{ fontFamily: FONT_MONO, color: C.muted }}>
        світло {s.light}/{MAX_LIGHT} · довіра {s.aiTrust} · цікавість {s.curiosity} · журнал {s.journal.length} (пропущено {s.journal.filter((j) => j.skipped).length})
      </span>

      <span className="text-[12px]" style={{ color: C.muted }}>
        Засвоїти навичку
      </span>
      <div className="grid grid-cols-3 gap-2">
        {SKILLS.skills.map((k) => (
          <button key={k.id} type="button" className={btn} style={on(s.mastered.includes(k.id))} onClick={play(() => emit("skillMastered", { skill: k.id }))}>
            {k.title}
          </button>
        ))}
      </div>

      <span className="text-[12px]" style={{ color: C.muted }}>
        Показати момент зараз (✓ — уже бачили)
      </span>
      <div className="grid grid-cols-3 gap-2">
        {BEATS.map((b) => (
          <button key={b.id} type="button" className={btn} style={{ ...on(s.forced === b.id), fontFamily: FONT_MONO }} onClick={play(() => s.devPlay(b.id))}>
            {s.seen.includes(b.id) ? "✓ " : ""}
            {b.id}
          </button>
        ))}
      </div>

      <span className="text-[12px]" style={{ color: C.muted }}>
        Прапорці
      </span>
      <div className="grid grid-cols-3 gap-2">
        {ALL_FLAGS.map((f) => (
          <button key={f} type="button" className={btn} style={{ ...on(s.flags.includes(f)), fontFamily: FONT_MONO }} onClick={tap(() => s.devSetFlag(f, !s.flags.includes(f)))}>
            {f}
          </button>
        ))}
      </div>

      <button type="button" className={btn} style={{ borderColor: C.line, background: C.bg, color: C.danger }} onClick={tap(() => s.devReset())}>
        Скинути сюжет
      </button>
    </div>
  );
}

"use client";

import React from "react";
import { C } from "@/components/arcade/tokens";
import { FONT_MONO } from "@/components/arcade/ui";
import { sfx } from "@/components/arcade/arcadeAudio";
import { emit } from "@/lib/events";
import { ALL_FLAGS, BEATS, MAX_LIGHT, ROOM_EVENTS, ROOM_LIGHTS, SKILLS } from "./content";
import { eventStatus, EventStatus } from "./randomEvents";
import { useStoryStore } from "./storyStore";
import type { StoryState } from "./types";

const btn = "h-11 rounded-xl border px-2 text-[12px] font-semibold outline-none";

/** Why a random event may not play now, in a few words. */
function statusText(st: EventStatus): string {
  if (st.ok) return "може статися";
  if (st.why === "played") return "вже була";
  if (st.why === "cooldown") return `пауза ще ${st.sessionsLeft}`;
  return `немає ${st.detail}`;
}

/**
 * Story part of the developer panel: master any skill (through the same
 * skillMastered event a lesson sends), show any moment or random event now,
 * set flags, count a new app start, reset. Not for kids — only inside DevPanel.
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

  const state = s as unknown as StoryState;
  const roomTitle = (key: string) => ROOM_LIGHTS.find((r) => r.key === key)?.title ?? key;

  return (
    <div className="flex max-h-[340px] flex-col gap-2 overflow-y-auto">
      <span className="text-[12px]" style={{ fontFamily: FONT_MONO, color: C.muted }}>
        світло {s.light}/{MAX_LIGHT} · довіра {s.aiTrust} · цікавість {s.curiosity} · журнал {s.journal.length} (пропущено {s.journal.filter((j) => j.skipped).length}) · запуск №{s.events.session}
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

      <span className="text-[12px]" style={{ color: C.muted }}>
        Випадкові події (показати зараз; під назвою — чи може статися сама)
      </span>
      <div className="grid grid-cols-2 gap-2">
        {ROOM_EVENTS.map((e) => (
          <button
            key={e.id}
            type="button"
            className="flex min-h-11 flex-col items-start justify-center rounded-xl border px-2 py-1 text-left text-[12px] font-semibold outline-none"
            style={{ ...on(s.currentEvent === e.id), fontFamily: FONT_MONO }}
            onClick={play(() => s.devPlayEvent(e.id))}
          >
            {e.id}
            <span className="text-[10px] font-normal" style={{ color: C.muted }}>
              {roomTitle(e.room)} · {statusText(eventStatus(e, state))}
            </span>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className={btn} style={on(false)} onClick={tap(() => s.newSession())}>
          Новий запуск
        </button>
        <button type="button" className={btn} style={on(false)} onClick={tap(() => s.devResetEvents())}>
          Скинути паузи подій
        </button>
      </div>

      <button type="button" className={btn} style={{ borderColor: C.line, background: C.bg, color: C.danger }} onClick={tap(() => s.devReset())}>
        Скинути сюжет
      </button>
    </div>
  );
}

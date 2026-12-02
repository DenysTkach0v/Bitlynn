"use client";

import { create } from "zustand";
import { createJSONStorage, persist, StateStorage } from "zustand/middleware";
import { safeStorage } from "@/lib/safeStorage";
import { on } from "@/lib/events";
import { BEATS, MAX_LIGHT } from "./content";
import { finishBeat, initialStory, readyBeats, recordRoomEvent, recordSkill } from "./engine";
import { migrateStory } from "./migrate";
import { STORY_VERSION, StoryBeat, StoryState } from "./types";

export const STORY_KEY = "bitlynn-story-v1";

interface StoryStore extends StoryState {
  /** debug only: a moment forced on screen from the dev panel (not saved) */
  forced: string | null;
  masterSkill: (skill: string) => void;
  roomEvent: (event: string) => void;
  finish: (beatId: string, opts: { skipped: boolean; choiceId?: string }) => void;
  devSetFlag: (flag: string, on: boolean) => void;
  devPlay: (beatId: string) => void;
  devReset: () => void;
}

const stateOf = (s: StoryStore): StoryState => ({
  version: s.version,
  act: s.act,
  seen: s.seen,
  flags: s.flags,
  aiTrust: s.aiTrust,
  curiosity: s.curiosity,
  light: s.light,
  mastered: s.mastered,
  roomEvents: s.roomEvents,
  journal: s.journal,
});

/** Version of whatever is saved under `key` now (0 when none or unreadable). */
function savedVersion(key: string): number {
  try {
    const v = (JSON.parse(safeStorage.getItem(key) ?? "null") as { version?: unknown } | null)?.version;
    return typeof v === "number" ? v : 0;
  } catch {
    return 0;
  }
}

/**
 * localStorage that never overwrites a save from a newer app version (e.g. an
 * old Bitlynn.html opened after a new one): the old app reads what it can and
 * keeps its changes in memory only, so the newer progress is not lost.
 */
const guardedStorage: StateStorage = {
  getItem: (key) => safeStorage.getItem(key),
  setItem: (key, value) => {
    if (savedVersion(key) > STORY_VERSION) return;
    safeStorage.setItem(key, value);
  },
  removeItem: (key) => safeStorage.removeItem(key),
};

export const useStoryStore = create<StoryStore>()(
  persist(
    (set, get) => ({
      ...initialStory(),
      forced: null,
      masterSkill: (skill) => set(recordSkill(stateOf(get()), skill)),
      roomEvent: (event) => set(recordRoomEvent(stateOf(get()), event)),
      finish: (beatId, opts) => {
        const beat = BEATS.find((b) => b.id === beatId);
        const s = get();
        if (!beat) return set({ forced: null });
        // a forced (debug) replay of a seen moment just closes
        set({ ...finishBeat(stateOf(s), beat, { ...opts, maxLight: MAX_LIGHT }), forced: null });
      },
      devSetFlag: (flag, isOn) => {
        const flags = get().flags.filter((f) => f !== flag);
        set({ flags: isOn ? [...flags, flag] : flags });
      },
      devPlay: (beatId) => set({ forced: beatId }),
      devReset: () => set({ ...initialStory(), forced: null }),
    }),
    {
      name: STORY_KEY,
      version: STORY_VERSION,
      storage: createJSONStorage(() => guardedStorage),
      partialize: stateOf,
      migrate: (saved, fromVersion) => migrateStory(saved, fromVersion) as unknown as StoryStore,
      // a broken save never breaks the app: unknown fields are fixed by migrateStory too
      merge: (saved, current) => ({ ...current, ...migrateStory(saved, STORY_VERSION) }),
    }
  )
);

/** The moment to show now: a forced one (debug) or the first ready one. */
export function nextBeat(s: StoryStore): StoryBeat | null {
  if (s.forced) return BEATS.find((b) => b.id === s.forced) ?? null;
  return readyBeats(BEATS, stateOf(s))[0] ?? null;
}

/** Listen to lesson / room events. Returns the unsubscribe function. */
export function connectStory(): () => void {
  const offSkill = on("skillMastered", ({ skill }) => useStoryStore.getState().masterSkill(skill));
  const offRoom = on("roomEvent", ({ event }) => useStoryStore.getState().roomEvent(event));
  return () => {
    offSkill();
    offRoom();
  };
}

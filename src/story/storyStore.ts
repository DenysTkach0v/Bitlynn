"use client";

import { create } from "zustand";
import { createJSONStorage, persist, StateStorage } from "zustand/middleware";
import { safeStorage } from "@/lib/safeStorage";
import { useArcadeStore } from "@/components/arcade/useArcadeStore";
import { on } from "@/lib/events";
import { BEATS, MAX_LIGHT, ROOM_EVENTS, SKILLS, eventChance, roomKey } from "./content";
import { finishBeat, initialStory, readyBeats, recordRoomEvent, recordSkill } from "./engine";
import { migrateStory, newSeed } from "./migrate";
import { finishEvent, nextSession, pickEvent } from "./randomEvents";
import { RoomEventDef, STORY_VERSION, StoryBeat, StoryState } from "./types";

export const STORY_KEY = "bitlynn-story-v1";

interface StoryStore extends StoryState {
  /** debug only: a moment forced on screen from the dev panel (not saved) */
  forced: string | null;
  /** the random room event on screen now, and whether it was forced from the dev panel (not saved) */
  currentEvent: string | null;
  eventForced: boolean;
  /** an event already played in this app start (not saved: a new start is a new session) */
  sessionHadEvent: boolean;
  masterSkill: (skill: string) => void;
  roomEvent: (event: string) => void;
  finish: (beatId: string, opts: { skipped: boolean; choiceId?: string }) => void;
  devSetFlag: (flag: string, on: boolean) => void;
  devPlay: (beatId: string) => void;
  devReset: () => void;
  /** a new app start: the session counter goes up (call through startSession) */
  newSession: () => void;
  /** the child opened room `room` (index): maybe start a random event */
  openRoom: (room: number) => void;
  finishRoomEvent: (eventId: string, opts: { skipped: boolean }) => void;
  devPlayEvent: (eventId: string) => void;
  devResetEvents: () => void;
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
  events: s.events,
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

/**
 * A save from before a skill existed (`since` in skills.json): lessons the child
 * already finished count for that skill once. First-try answers were not kept
 * back then, so a finished lesson is enough — the child is never asked to redo it.
 */
export function creditFinishedLessons(s: StoryState, fromVersion: number, lessonsDone: readonly string[]): StoryState {
  let next = s;
  for (const k of SKILLS.skills) {
    if ((k.since ?? 0) > fromVersion && k.lessons.some((l) => lessonsDone.includes(l))) next = recordSkill(next, k.id);
  }
  return next;
}

export const useStoryStore = create<StoryStore>()(
  persist(
    (set, get) => ({
      ...initialStory(newSeed()),
      forced: null,
      currentEvent: null,
      eventForced: false,
      sessionHadEvent: false,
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
      devReset: () => set({ ...initialStory(newSeed()), forced: null, currentEvent: null, eventForced: false, sessionHadEvent: false }),
      newSession: () => set({ ...nextSession(stateOf(get())), sessionHadEvent: false, currentEvent: null, eventForced: false }),
      openRoom: (room) => {
        const s = get();
        if (s.currentEvent || s.sessionHadEvent || s.forced) return;
        // a waiting story moment always goes first; events never get in its way
        if (readyBeats(BEATS, stateOf(s)).length) return;
        const key = roomKey(room);
        const ev = pickEvent(ROOM_EVENTS, stateOf(s), key, eventChance(key));
        if (ev) set({ currentEvent: ev.id, eventForced: false, sessionHadEvent: true });
      },
      finishRoomEvent: (eventId, opts) => {
        const ev = ROOM_EVENTS.find((e) => e.id === eventId);
        if (!ev) return set({ currentEvent: null, eventForced: false });
        set({ ...finishEvent(stateOf(get()), ev, opts), currentEvent: null, eventForced: false });
      },
      devPlayEvent: (eventId) => set({ currentEvent: eventId, eventForced: true }),
      devResetEvents: () => set({ events: { ...get().events, last: {}, playedOnce: [] }, sessionHadEvent: false }),
    }),
    {
      name: STORY_KEY,
      version: STORY_VERSION,
      storage: createJSONStorage(() => guardedStorage),
      partialize: stateOf,
      // the arcade store is already loaded here (imported above, read synchronously)
      migrate: (saved, fromVersion) => creditFinishedLessons(migrateStory(saved, fromVersion), fromVersion, useArcadeStore.getState().lessonsDone) as unknown as StoryStore,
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

/** The random room event to show now, if any. */
export function currentRoomEvent(s: StoryStore): RoomEventDef | null {
  return s.currentEvent ? (ROOM_EVENTS.find((e) => e.id === s.currentEvent) ?? null) : null;
}

let sessionStarted = false;
/** Count this app start once (React may run effects twice in development). */
export function startSession() {
  if (sessionStarted) return;
  sessionStarted = true;
  useStoryStore.getState().newSession();
}

/** Listen to lesson / room events and count the app start. Returns the unsubscribe function. */
export function connectStory(): () => void {
  startSession();
  const offSkill = on("skillMastered", ({ skill }) => useStoryStore.getState().masterSkill(skill));
  const offRoom = on("roomEvent", ({ event }) => useStoryStore.getState().roomEvent(event));
  return () => {
    offSkill();
    offRoom();
  };
}

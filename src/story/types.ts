/**
 * Story data types. Moments (beats) live in JSON, one file per act
 * (src/content/story/act*.json); the engine only reads them.
 */

export type Trigger = { skillMastered: string } | { roomEvent: string } | { allOf: Trigger[] };

export interface StorySets {
  /** how many more room objects come back to normal (see room-lights.json) */
  light?: number;
  flags?: string[];
  aiTrust?: number;
  curiosity?: number;
}

export interface StoryScene {
  speaker: "mira" | "linn";
  lines: string[];
  /** how long one line stays on screen; whole scene = lines × lineMs ≤ SCENE_MAX_MS */
  lineMs?: number;
}

export interface StoryChoice {
  id: string;
  label: string;
  sets: StorySets;
}

export interface StoryBeat {
  id: string;
  act: number;
  trigger: Trigger;
  requires?: { flags?: string[] };
  scene: StoryScene;
  choice?: StoryChoice[];
  sets?: StorySets;
}

export interface StoryAct {
  act: number;
  title: string;
  /** the room (index) where this act's scenes play */
  room: number;
  beats: StoryBeat[];
}

/** A finds-journal line: a story moment (`beat`) or a random room event (`event`). */
export interface JournalEntry {
  beat?: string;
  event?: string;
  skipped: boolean;
}

/**
 * A random room event (src/content/events/room-events.json): a short scene when
 * the child opens a room. It gives nothing (no light, coins, flags) — it only
 * makes the room feel alive and goes to the finds journal.
 */
export interface RoomEventDef {
  id: string;
  /** room key: capsule | studio | loft | dome */
  room: string;
  weight: number;
  repeat: "once" | "repeatable";
  /** repeatable: how many app starts must pass before it may come back */
  cooldownSessions?: number;
  requires?: { flags?: string[]; skills?: string[] };
  scene: StoryScene;
}

/** Random-event memory. A "session" is one app start — no clocks, no dates. */
export interface EventsState {
  /** made once per save; lets each child get their own order of events */
  seed: number;
  session: number;
  /** event id → the session it last played in */
  last: Record<string, number>;
  /** "once" events that already played */
  playedOnce: string[];
}

/** Everything the story remembers. `version` drives migrations (see migrate.ts). */
export interface StoryState {
  version: number;
  act: number;
  seen: string[];
  flags: string[];
  aiTrust: number;
  curiosity: number;
  light: number;
  /** facts the triggers are checked against — kept so triggers can be re-checked at any start */
  mastered: string[];
  roomEvents: string[];
  /** finds journal: every played beat, skipped ones included (so nothing is lost) */
  journal: JournalEntry[];
  events: EventsState;
}

/** 1 — act 1; 2 — random room events (`events`), journal entries may be events. */
export const STORY_VERSION = 2;
export const SCENE_MAX_MS = 30_000;
export const DEFAULT_LINE_MS = 4000;

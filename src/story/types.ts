/**
 * Story data types. Moments (beats) live in JSON, one file per act
 * (src/content/story/act*.json); the engine only reads them.
 */

export type Trigger = { skillMastered: string } | { roomEvent: string } | { allOf: Trigger[] };

export interface StorySets {
  /** how many more light sources switch on in the room */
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
  beats: StoryBeat[];
}

export interface JournalEntry {
  beat: string;
  skipped: boolean;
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
}

export const STORY_VERSION = 1;
export const SCENE_MAX_MS = 30_000;
export const DEFAULT_LINE_MS = 4000;

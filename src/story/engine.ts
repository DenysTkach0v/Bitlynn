/**
 * The story engine as plain functions (no React, no storage) so it is easy to test.
 *
 * Triggers are checked against FACTS kept in the state (mastered skills, room
 * events), not against a single event. So a moment added to JSON later still
 * fires for a skill mastered long ago, and every start re-checks everything.
 * A moment whose required flags are not set yet simply waits.
 */
import { DEFAULT_LINE_MS, STORY_VERSION, StoryBeat, StorySets, StoryState, Trigger } from "./types";

export function initialStory(seed = 0): StoryState {
  return {
    version: STORY_VERSION,
    act: 1,
    seen: [],
    flags: [],
    aiTrust: 0,
    curiosity: 0,
    light: 0,
    mastered: [],
    roomEvents: [],
    journal: [],
    events: { seed, session: 0, last: {}, playedOnce: [] },
  };
}

export function triggerMet(t: Trigger, s: Pick<StoryState, "mastered" | "roomEvents">): boolean {
  if ("allOf" in t) return t.allOf.length > 0 && t.allOf.every((x) => triggerMet(x, s));
  if ("skillMastered" in t) return s.mastered.includes(t.skillMastered);
  return s.roomEvents.includes(t.roomEvent);
}

export function requiresMet(b: StoryBeat, s: Pick<StoryState, "flags">): boolean {
  return (b.requires?.flags ?? []).every((f) => s.flags.includes(f));
}

/** Moments that may play now, in file order: not seen, trigger met, flags in place. */
export function readyBeats(beats: StoryBeat[], s: StoryState): StoryBeat[] {
  return beats.filter((b) => !s.seen.includes(b.id) && triggerMet(b.trigger, s) && requiresMet(b, s));
}

/** Moments whose trigger is met but that still wait for a flag. */
export function waitingBeats(beats: StoryBeat[], s: StoryState): StoryBeat[] {
  return beats.filter((b) => !s.seen.includes(b.id) && triggerMet(b.trigger, s) && !requiresMet(b, s));
}

const union = (a: string[], b: string[] = []) => [...a, ...b.filter((x) => !a.includes(x))];

function applySets(s: StoryState, sets: StorySets | undefined, maxLight: number): StoryState {
  if (!sets) return s;
  return {
    ...s,
    light: Math.max(0, Math.min(maxLight, s.light + (sets.light ?? 0))),
    flags: union(s.flags, sets.flags),
    aiTrust: s.aiTrust + (sets.aiTrust ?? 0),
    curiosity: s.curiosity + (sets.curiosity ?? 0),
  };
}

/** Record a fact. Returns the same object when nothing changed. */
export function recordSkill(s: StoryState, skill: string): StoryState {
  return s.mastered.includes(skill) ? s : { ...s, mastered: [...s.mastered, skill] };
}
export function recordRoomEvent(s: StoryState, event: string): StoryState {
  return s.roomEvents.includes(event) ? s : { ...s, roomEvents: [...s.roomEvents, event] };
}

/**
 * A moment finished (watched or skipped). Its `sets` and the chosen option apply
 * either way — skipping never costs the child the light. Played twice → no-op.
 */
export function finishBeat(
  s: StoryState,
  beat: StoryBeat,
  opts: { skipped: boolean; choiceId?: string; maxLight: number }
): StoryState {
  if (s.seen.includes(beat.id)) return s;
  let next = applySets(s, beat.sets, opts.maxLight);
  const choice = beat.choice?.find((c) => c.id === opts.choiceId);
  next = applySets(next, choice?.sets, opts.maxLight);
  return {
    ...next,
    act: Math.max(next.act, beat.act),
    seen: [...next.seen, beat.id],
    journal: [...next.journal, { beat: beat.id, skipped: opts.skipped }],
  };
}

export function sceneMs(beat: StoryBeat): number {
  return beat.scene.lines.length * (beat.scene.lineMs ?? DEFAULT_LINE_MS);
}

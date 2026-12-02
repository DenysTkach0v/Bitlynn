import { initialStory } from "./engine";
import { EventsState, JournalEntry, STORY_VERSION, StoryState } from "./types";

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const num = (v: unknown, d = 0) => (typeof v === "number" && Number.isFinite(v) ? v : d);
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/** A new random seed for the order of room events (made once per save, stays on the device). */
export const newSeed = () => Math.floor(Math.random() * 0xffffffff);

/**
 * Bring any saved story (older version, missing or broken fields) to the
 * current StoryState. Unknown data never crashes the app — it falls back to
 * defaults field by field, so progress that is readable is kept.
 *
 * Version history:
 *   0 — no version field (anything saved before versioning)
 *   1 — act 1: seen, flags, light, mastered, roomEvents, journal of beats
 *   2 — + `events` (random room events); journal lines may be `{ event }`
 * Every step only adds fields, so one field-by-field pick covers 0 → 2 and 1 → 2.
 * `_fromVersion` is where a future step that renames or drops a field will branch.
 */
export function migrateStory(saved: unknown, _fromVersion: number): StoryState {
  const base = initialStory(newSeed());
  if (!saved || typeof saved !== "object") return base;
  const o = saved as Record<string, unknown>;
  // A save from a newer app: show what we understand. It is never written back
  // over (storyStore's storage refuses), so the newer app keeps its data.
  return { ...base, ...pick(o, base.events.seed), version: STORY_VERSION };
}

function pickEvents(v: unknown, seed: number): EventsState {
  const e = obj(v);
  const last: Record<string, number> = {};
  for (const [k, n] of Object.entries(obj(e.last))) if (typeof n === "number" && Number.isFinite(n)) last[k] = n;
  const saved = num(e.seed, -1);
  return {
    seed: saved >= 0 ? saved : seed,
    session: Math.max(0, num(e.session)),
    last,
    playedOnce: strings(e.playedOnce),
  };
}

function pickJournal(v: unknown): JournalEntry[] {
  if (!Array.isArray(v)) return [];
  const out: JournalEntry[] = [];
  for (const raw of v) {
    const j = obj(raw);
    const skipped = j.skipped === true;
    if (typeof j.beat === "string") out.push({ beat: j.beat, skipped });
    else if (typeof j.event === "string") out.push({ event: j.event, skipped });
  }
  return out;
}

function pick(o: Record<string, unknown>, seed: number): Partial<StoryState> {
  return {
    act: Math.max(1, num(o.act, 1)),
    seen: strings(o.seen),
    flags: strings(o.flags),
    aiTrust: num(o.aiTrust),
    curiosity: num(o.curiosity),
    light: Math.max(0, num(o.light)),
    mastered: strings(o.mastered),
    roomEvents: strings(o.roomEvents),
    journal: pickJournal(o.journal),
    events: pickEvents(o.events, seed),
  };
}

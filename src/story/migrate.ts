import { initialStory } from "./engine";
import { STORY_VERSION, StoryState } from "./types";

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const num = (v: unknown, d = 0) => (typeof v === "number" && Number.isFinite(v) ? v : d);

/**
 * Bring any saved story (older version, missing or broken fields) to the
 * current StoryState. Unknown data never crashes the app — it falls back to
 * defaults field by field, so progress that is readable is kept.
 *
 * Version history:
 *   0 — no version field (anything saved before versioning)
 *   1 — current shape (types.ts)
 * `_fromVersion` is where a future step (e.g. 1 → 2) will branch.
 */
export function migrateStory(saved: unknown, _fromVersion: number): StoryState {
  const base = initialStory();
  if (!saved || typeof saved !== "object") return base;
  const o = saved as Record<string, unknown>;
  // A save from a newer app: show what we understand. It is never written back
  // over (storyStore's storage refuses), so the newer app keeps its data.
  return { ...base, ...pick(o), version: STORY_VERSION };
}

function pick(o: Record<string, unknown>): Partial<StoryState> {
  const journal = Array.isArray(o.journal)
    ? o.journal
        .filter((j): j is { beat: string; skipped?: unknown } => !!j && typeof (j as { beat?: unknown }).beat === "string")
        .map((j) => ({ beat: j.beat, skipped: j.skipped === true }))
    : [];
  return {
    act: Math.max(1, num(o.act, 1)),
    seen: strings(o.seen),
    flags: strings(o.flags),
    aiTrust: num(o.aiTrust),
    curiosity: num(o.curiosity),
    light: Math.max(0, num(o.light)),
    mastered: strings(o.mastered),
    roomEvents: strings(o.roomEvents),
    journal,
  };
}

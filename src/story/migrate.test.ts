import { describe, expect, it } from "vitest";
import { initialStory } from "./engine";
import { migrateStory } from "./migrate";
import { STORY_VERSION } from "./types";

describe("story state migration", () => {
  it("nothing saved → a fresh dark story (with its own events seed)", () => {
    for (const saved of [undefined, "garbage"]) {
      const s = migrateStory(saved, 0);
      expect({ ...s, events: { ...s.events, seed: 0 } }).toEqual(initialStory());
      expect(Number.isInteger(s.events.seed)).toBe(true);
    }
  });

  it("a version-1 save gets the events state and keeps everything else", () => {
    const v1 = { version: 1, act: 1, seen: ["a1_power"], flags: ["sector_power"], light: 1, aiTrust: 1, curiosity: 0, mastered: ["sequence_basic"], roomEvents: [], journal: [{ beat: "a1_power", skipped: true }] };
    const s = migrateStory(v1, 1);
    expect(s).toMatchObject({ version: STORY_VERSION, seen: ["a1_power"], light: 1, journal: [{ beat: "a1_power", skipped: true }] });
    expect(s.events).toMatchObject({ session: 0, last: {}, playedOnce: [] });
  });

  it("a version-2 save keeps its events state; broken parts fall back", () => {
    const s = migrateStory({ events: { seed: 42, session: 7, last: { ev_a: 5, ev_b: "x" }, playedOnce: ["ev_c", 3] }, journal: [{ event: "ev_c", skipped: false }, { nothing: 1 }] }, 2);
    expect(s.events).toEqual({ seed: 42, session: 7, last: { ev_a: 5 }, playedOnce: ["ev_c"] });
    expect(s.journal).toEqual([{ event: "ev_c", skipped: false }]);
  });

  it("an old save without version keeps what it can and gets the current version", () => {
    const s = migrateStory({ seen: ["a1_power"], flags: ["sector_power"], light: 1, mastered: ["sequence_basic"] }, 0);
    expect(s).toMatchObject({ version: STORY_VERSION, seen: ["a1_power"], flags: ["sector_power"], light: 1, mastered: ["sequence_basic"], journal: [], aiTrust: 0 });
  });

  it("broken fields fall back to defaults instead of crashing", () => {
    const s = migrateStory({ seen: "x", flags: [1, "ok"], light: -3, aiTrust: "lots", act: 0, journal: [{ beat: 5 }, { beat: "b", skipped: true }] }, 1);
    expect(s).toMatchObject({ seen: [], flags: ["ok"], light: 0, aiTrust: 0, act: 1, journal: [{ beat: "b", skipped: true }] });
  });
});

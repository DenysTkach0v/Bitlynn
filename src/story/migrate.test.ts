import { describe, expect, it } from "vitest";
import { initialStory } from "./engine";
import { migrateStory } from "./migrate";
import { STORY_VERSION } from "./types";

describe("story state migration", () => {
  it("nothing saved → a fresh dark story", () => {
    expect(migrateStory(undefined, 0)).toEqual(initialStory());
    expect(migrateStory("garbage", 0)).toEqual(initialStory());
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

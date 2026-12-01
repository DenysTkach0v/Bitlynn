import { beforeEach, describe, expect, it } from "vitest";
import { emit } from "@/lib/events";
import { safeStorage } from "@/lib/safeStorage";
import { connectStory, nextBeat, STORY_KEY, useStoryStore } from "./storyStore";
import { STORY_VERSION } from "./types";

const st = () => useStoryStore.getState();

beforeEach(() => {
  st().devReset();
});

describe("story store", () => {
  it("a lesson's skillMastered event reaches the story and makes its moment ready", () => {
    const off = connectStory();
    expect(nextBeat(st())).toBeNull();
    emit("skillMastered", { skill: "sequence_basic" });
    expect(st().mastered).toEqual(["sequence_basic"]);
    expect(nextBeat(st())?.id).toBe("a1_power");
    off();
    emit("skillMastered", { skill: "loops_basic" }); // after unsubscribe nothing is recorded
    expect(st().mastered).toEqual(["sequence_basic"]);
  });

  it("watching or skipping a moment lights the room and moves on to the next one", () => {
    st().masterSkill("sequence_basic");
    st().masterSkill("loops_basic");
    st().finish("a1_power", { skipped: true });
    expect(st()).toMatchObject({ light: 1, flags: ["sector_power"], journal: [{ beat: "a1_power", skipped: true }] });
    expect(nextBeat(st())?.id).toBe("a1_window");
  });

  it("a moment waiting for a flag shows up once the flag is set", () => {
    st().masterSkill("loops_basic");
    expect(nextBeat(st())).toBeNull(); // a1_window needs sector_power
    st().devSetFlag("sector_power", true);
    expect(nextBeat(st())?.id).toBe("a1_window");
  });

  it("debug: any moment can be forced on screen", () => {
    st().devPlay("a1_all_lit");
    expect(nextBeat(st())?.id).toBe("a1_all_lit");
    st().finish("a1_all_lit", { skipped: true });
    expect(st().forced).toBeNull();
  });

  it("is saved with its version and restored", async () => {
    st().masterSkill("debug_basic");
    const saved = JSON.parse(safeStorage.getItem(STORY_KEY) ?? "{}");
    expect(saved.version).toBe(STORY_VERSION);
    expect(saved.state.mastered).toEqual(["debug_basic"]);
    expect(saved.state.forced).toBeUndefined(); // debug state is not saved
  });

  it("an old save without a version is migrated on load", async () => {
    safeStorage.setItem(STORY_KEY, JSON.stringify({ state: { seen: ["a1_power"], light: 1, flags: ["sector_power"], mastered: ["sequence_basic"] }, version: 0 }));
    await useStoryStore.persist.rehydrate();
    expect(st()).toMatchObject({ version: STORY_VERSION, seen: ["a1_power"], light: 1, mastered: ["sequence_basic"], journal: [], curiosity: 0 });
  });

  it("a save from a newer app is read but never overwritten by this older app", async () => {
    const newer = JSON.stringify({ state: { seen: ["a1_power"], light: 1, mastered: ["sequence_basic"], act2: { x: 1 } }, version: STORY_VERSION + 1 });
    safeStorage.setItem(STORY_KEY, newer);
    await useStoryStore.persist.rehydrate();
    expect(st()).toMatchObject({ seen: ["a1_power"], light: 1 });
    st().masterSkill("loops_basic"); // a change in this session stays in memory
    expect(st().mastered).toContain("loops_basic");
    expect(safeStorage.getItem(STORY_KEY)).toBe(newer);
    safeStorage.removeItem(STORY_KEY);
  });

  it("a broken save does not crash and falls back to a fresh story", async () => {
    safeStorage.setItem(STORY_KEY, "{not json");
    await useStoryStore.persist.rehydrate();
    expect(st().light).toBeGreaterThanOrEqual(0);
    expect(Array.isArray(st().seen)).toBe(true);
  });
});

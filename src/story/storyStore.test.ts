import { beforeEach, describe, expect, it } from "vitest";
import { emit } from "@/lib/events";
import { safeStorage } from "@/lib/safeStorage";
import { connectStory, currentRoomEvent, nextBeat, STORY_KEY, useStoryStore } from "./storyStore";
import { BEATS, roomIndex } from "./content";
import { useArcadeStore } from "@/components/arcade/useArcadeStore";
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

  it("updating from version 1: lessons finished before the new skills existed count for them once", async () => {
    const before = useArcadeStore.getState().lessonsDone;
    useArcadeStore.setState({ lessonsDone: ["py-14", "lg-02"] });
    safeStorage.setItem(STORY_KEY, JSON.stringify({ state: { mastered: ["sequence_basic"] }, version: 1 }));
    await useStoryStore.persist.rehydrate();
    expect(st().mastered).toEqual(["sequence_basic", "lists_basic"]); // py-14 → lists_basic; old skills untouched
    safeStorage.setItem(STORY_KEY, JSON.stringify({ state: { mastered: [] }, version: STORY_VERSION }));
    await useStoryStore.persist.rehydrate();
    expect(st().mastered).toEqual([]); // a current save is never credited again
    useArcadeStore.setState({ lessonsDone: before });
  });

  it("a broken save does not crash and falls back to a fresh story", async () => {
    safeStorage.setItem(STORY_KEY, "{not json");
    await useStoryStore.persist.rehydrate();
    expect(st().light).toBeGreaterThanOrEqual(0);
    expect(Array.isArray(st().seen)).toBe(true);
  });
});

const playAll = () => {
  for (let b = nextBeat(st()); b; b = nextBeat(st())) st().finish(b.id, { skipped: true });
};

describe("acts 2–3", () => {
  it("the Studio moment waits until act 1 is done AND the child opens the Studio", () => {
    st().roomEvent("enter_studio");
    expect(nextBeat(st())).toBeNull(); // act 1 not done yet: waits, never breaks
    for (const k of ["sequence_basic", "loops_basic", "conditions_basic", "debug_basic", "variables_basic"]) st().masterSkill(k);
    playAll();
    expect(st().flags).toContain("act1_done");
    expect(st().seen).toContain("a2_studio"); // the Studio was opened earlier: it plays now
  });

  it("all nine skills play the whole story to act3_done and switch on all nine lamps", () => {
    for (const k of ["sequence_basic", "loops_basic", "conditions_basic", "debug_basic", "variables_basic"]) st().masterSkill(k);
    playAll();
    st().roomEvent("enter_studio");
    for (const k of ["logic_operators", "lists_basic"]) st().masterSkill(k);
    playAll();
    expect(st().flags).toContain("act2_done");
    st().roomEvent("enter_loft");
    for (const k of ["functions_basic", "loops_while"]) st().masterSkill(k); // order does not matter
    playAll();
    expect(st().flags).toContain("act3_done");
    expect(st().seen).toHaveLength(BEATS.length);
    expect(st().light).toBe(9);
    expect(st().act).toBe(3);
  });
});

describe("random events in the store", () => {
  const capsule = roomIndex("capsule");
  const openUntilEvent = () => {
    for (let n = 0; n < 60 && !st().currentEvent; n++) {
      st().newSession();
      st().openRoom(capsule);
    }
  };

  it("an event starts when a room opens, at most one per app start", () => {
    openUntilEvent();
    const id = st().currentEvent;
    expect(id).toBeTruthy();
    st().finishRoomEvent(id!, { skipped: true });
    expect(st().currentEvent).toBeNull();
    st().openRoom(capsule);
    st().openRoom(roomIndex("studio"));
    expect(st().currentEvent).toBeNull(); // same app start: no second event
    expect(st().journal).toEqual([{ event: id, skipped: true }]);
  });

  it("a waiting story moment always goes first", () => {
    st().masterSkill("sequence_basic"); // a1_power is ready
    for (let n = 0; n < 30; n++) {
      st().newSession();
      st().openRoom(capsule);
      expect(st().currentEvent).toBeNull();
    }
  });

  it("events give no coins and no light", () => {
    const bits = useArcadeStore.getState().bits;
    openUntilEvent();
    st().finishRoomEvent(st().currentEvent!, { skipped: false });
    expect(useArcadeStore.getState().bits).toBe(bits);
    expect(st().light).toBe(0);
  });

  it("debug: any event can be shown now, and pauses can be reset", () => {
    st().devPlayEvent("ev_linn_bubble");
    expect(currentRoomEvent(st())?.id).toBe("ev_linn_bubble");
    expect(st().eventForced).toBe(true);
    st().finishRoomEvent("ev_linn_bubble", { skipped: false });
    expect(st().events.last.ev_linn_bubble).toBe(st().events.session);
    st().devResetEvents();
    expect(st().events.last).toEqual({});
  });

  it("the events state is saved with the story", () => {
    st().newSession();
    const saved = JSON.parse(safeStorage.getItem(STORY_KEY) ?? "{}");
    expect(saved.state.events.session).toBe(st().events.session);
    expect(saved.state.currentEvent).toBeUndefined();
  });
});

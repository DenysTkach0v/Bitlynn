import { describe, expect, it } from "vitest";
import { finishBeat, initialStory, readyBeats, recordRoomEvent, recordSkill, sceneMs, triggerMet, waitingBeats } from "./engine";
import type { StoryBeat } from "./types";

const scene = { speaker: "mira" as const, lines: ["a", "b"], lineMs: 1000 };
const beat = (b: Partial<StoryBeat> & Pick<StoryBeat, "id" | "trigger">): StoryBeat => ({ act: 1, scene, ...b });

const A = beat({ id: "A", trigger: { skillMastered: "s1" }, sets: { light: 1, flags: ["f1"], aiTrust: 1 } });
const B = beat({ id: "B", trigger: { skillMastered: "s2" }, requires: { flags: ["f1"] }, sets: { light: 1 } });
const C = beat({ id: "C", trigger: { allOf: [{ skillMastered: "s1" }, { roomEvent: "door" }] }, sets: { curiosity: 2 } });

describe("triggers", () => {
  it("skillMastered, roomEvent and allOf are checked against the saved facts", () => {
    const s = { mastered: ["s1"], roomEvents: [] as string[] };
    expect(triggerMet({ skillMastered: "s1" }, s)).toBe(true);
    expect(triggerMet({ skillMastered: "s2" }, s)).toBe(false);
    expect(triggerMet({ roomEvent: "door" }, s)).toBe(false);
    expect(triggerMet(C.trigger, s)).toBe(false);
    expect(triggerMet(C.trigger, { ...s, roomEvents: ["door"] })).toBe(true);
  });

  it("an empty allOf never fires", () => {
    expect(triggerMet({ allOf: [] }, { mastered: ["s1"], roomEvents: [] })).toBe(false);
  });
});

describe("ready and waiting moments", () => {
  it("a moment that needs a missing flag waits instead of breaking, then plays once the flag is set", () => {
    let s = recordSkill(initialStory(), "s2");
    expect(readyBeats([A, B], s)).toEqual([]);
    expect(waitingBeats([A, B], s).map((b) => b.id)).toEqual(["B"]);

    s = recordSkill(s, "s1");
    expect(readyBeats([A, B], s).map((b) => b.id)).toEqual(["A"]);
    s = finishBeat(s, A, { skipped: false, maxLight: 5 });
    expect(readyBeats([A, B], s).map((b) => b.id)).toEqual(["B"]);
  });

  it("re-check on start: a moment added later fires for a skill mastered earlier", () => {
    const old = recordSkill(initialStory(), "s1"); // saved before moment C existed
    const withDoor = recordRoomEvent(old, "door");
    expect(readyBeats([C], withDoor).map((b) => b.id)).toEqual(["C"]);
  });

  it("seen moments never come back", () => {
    let s = recordSkill(initialStory(), "s1");
    s = finishBeat(s, A, { skipped: true, maxLight: 5 });
    expect(readyBeats([A], s)).toEqual([]);
  });
});

describe("finishing a moment", () => {
  it("applies light, flags, trust and act; records the journal", () => {
    const s = finishBeat(initialStory(), A, { skipped: false, maxLight: 5 });
    expect(s).toMatchObject({ light: 1, flags: ["f1"], aiTrust: 1, seen: ["A"], journal: [{ beat: "A", skipped: false }] });
  });

  it("a skipped moment still gives its light and is kept in the finds journal", () => {
    const s = finishBeat(initialStory(), A, { skipped: true, maxLight: 5 });
    expect(s.light).toBe(1);
    expect(s.journal).toEqual([{ beat: "A", skipped: true }]);
  });

  it("applies the chosen option on top of the moment's sets", () => {
    const D = beat({ id: "D", trigger: { skillMastered: "s1" }, sets: { light: 1 }, choice: [{ id: "x", label: "X", sets: { curiosity: 1, flags: ["picked_x"] } }, { id: "y", label: "Y", sets: { aiTrust: 1 } }] });
    const s = finishBeat(initialStory(), D, { skipped: false, choiceId: "x", maxLight: 5 });
    expect(s).toMatchObject({ light: 1, curiosity: 1, aiTrust: 0, flags: ["picked_x"] });
  });

  it("light never goes above the number of light sources", () => {
    const big = beat({ id: "big", trigger: { skillMastered: "s1" }, sets: { light: 9 } });
    expect(finishBeat(initialStory(), big, { skipped: false, maxLight: 5 }).light).toBe(5);
  });

  it("finishing the same moment twice changes nothing", () => {
    const once = finishBeat(initialStory(), A, { skipped: false, maxLight: 5 });
    expect(finishBeat(once, A, { skipped: false, maxLight: 5 })).toBe(once);
  });

  it("flags are not duplicated", () => {
    const again = beat({ id: "A2", trigger: { skillMastered: "s1" }, sets: { flags: ["f1"] } });
    const s = finishBeat(finishBeat(initialStory(), A, { skipped: false, maxLight: 5 }), again, { skipped: false, maxLight: 5 });
    expect(s.flags).toEqual(["f1"]);
  });
});

describe("facts", () => {
  it("recording a fact twice returns the same state", () => {
    const s = recordSkill(initialStory(), "s1");
    expect(recordSkill(s, "s1")).toBe(s);
    const r = recordRoomEvent(s, "door");
    expect(recordRoomEvent(r, "door")).toBe(r);
  });

  it("scene length is lines × lineMs", () => {
    expect(sceneMs(A)).toBe(2000);
  });
});

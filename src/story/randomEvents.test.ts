import { describe, expect, it } from "vitest";
import { initialStory, recordSkill } from "./engine";
import { eligibleEvents, eventStatus, finishEvent, nextSession, pickEvent, rand } from "./randomEvents";
import type { RoomEventDef, StoryState } from "./types";

const scene = { speaker: "mira" as const, lineMs: 4000, lines: ["a", "b"] };
const ONCE: RoomEventDef = { id: "once", room: "capsule", weight: 1, repeat: "once", scene };
const REP: RoomEventDef = { id: "rep", room: "capsule", weight: 1, repeat: "repeatable", cooldownSessions: 3, scene };
const SKILL: RoomEventDef = { id: "skill", room: "capsule", weight: 1, repeat: "once", requires: { skills: ["loops_basic"] }, scene };
const FLAG: RoomEventDef = { id: "flag", room: "capsule", weight: 1, repeat: "once", requires: { flags: ["studio_open"] }, scene };
const STUDIO: RoomEventDef = { id: "studio", room: "studio", weight: 1, repeat: "once", scene };

const fresh = (seed = 7): StoryState => initialStory(seed);
const withSession = (s: StoryState, n: number): StoryState => ({ ...s, events: { ...s.events, session: n } });

describe("random events: who may play", () => {
  it("only events of the opened room", () => {
    expect(eligibleEvents([ONCE, STUDIO], fresh(), "studio").map((e) => e.id)).toEqual(["studio"]);
  });

  it("an event that needs a skill waits for it", () => {
    expect(eventStatus(SKILL, fresh())).toEqual({ ok: false, why: "skill", detail: "loops_basic" });
    expect(eventStatus(SKILL, recordSkill(fresh(), "loops_basic")).ok).toBe(true);
  });

  it("an event that needs a flag waits for it", () => {
    expect(eventStatus(FLAG, fresh())).toMatchObject({ ok: false, why: "flag" });
    expect(eventStatus(FLAG, { ...fresh(), flags: ["studio_open"] }).ok).toBe(true);
  });

  it("a once-event plays once and is never missed: it waits until it plays", () => {
    let s = withSession(fresh(), 100); // many app starts later it is still there
    expect(eventStatus(ONCE, s).ok).toBe(true);
    s = finishEvent(s, ONCE, { skipped: false });
    expect(eventStatus(ONCE, s)).toMatchObject({ ok: false, why: "played" });
  });

  it("a repeatable event comes back only after its pause (in app starts, not hours)", () => {
    let s = finishEvent(withSession(fresh(), 5), REP, { skipped: false });
    expect(eventStatus(REP, withSession(s, 6))).toEqual({ ok: false, why: "cooldown", sessionsLeft: 2 });
    expect(eventStatus(REP, withSession(s, 7))).toMatchObject({ why: "cooldown", sessionsLeft: 1 });
    expect(eventStatus(REP, withSession(s, 8)).ok).toBe(true);
    s = nextSession(s);
    expect(s.events.session).toBe(6);
  });
});

describe("random events: the pick", () => {
  it("chance 0 → never; chance 1 → always when something may play", () => {
    for (let n = 0; n < 50; n++) {
      expect(pickEvent([ONCE], withSession(fresh(), n), "capsule", 0)).toBeNull();
      expect(pickEvent([ONCE], withSession(fresh(), n), "capsule", 1)?.id).toBe("once");
    }
  });

  it("nothing eligible → nothing, whatever the chance", () => {
    expect(pickEvent([STUDIO], fresh(), "capsule", 1)).toBeNull();
  });

  it("is the same for the same seed, start and room (reloading changes nothing)", () => {
    const s = withSession(fresh(123), 9);
    const a = pickEvent([ONCE, REP], s, "capsule", 0.5);
    for (let i = 0; i < 5; i++) expect(pickEvent([ONCE, REP], s, "capsule", 0.5)).toBe(a);
    expect(rand(1, 2, "x")).toBe(rand(1, 2, "x"));
  });

  it("roughly follows the room chance and the weights over many app starts", () => {
    const heavy = { ...REP, id: "heavy", weight: 3, cooldownSessions: 1 };
    const light = { ...REP, id: "light", weight: 1, cooldownSessions: 1 };
    const count: Record<string, number> = { heavy: 0, light: 0, none: 0 };
    for (let n = 0; n < 4000; n++) count[pickEvent([heavy, light], withSession(fresh(99), n), "capsule", 0.4)?.id ?? "none"]++;
    expect(count.none / 4000).toBeGreaterThan(0.55);
    expect(count.none / 4000).toBeLessThan(0.65);
    expect(count.heavy / (count.heavy + count.light)).toBeGreaterThan(0.7);
    expect(count.heavy / (count.heavy + count.light)).toBeLessThan(0.8);
  });

  it("different children (seeds) get different orders", () => {
    const seq = (seed: number) => Array.from({ length: 30 }, (_, n) => (pickEvent([ONCE], withSession(fresh(seed), n), "capsule", 0.5) ? 1 : 0)).join("");
    expect(seq(1)).not.toBe(seq(2));
  });
});

describe("random events give nothing but a journal line", () => {
  it("light, flags, trust, curiosity, facts stay the same", () => {
    const s = { ...fresh(), light: 2, flags: ["f"], aiTrust: 3, curiosity: 1, mastered: ["m"], roomEvents: ["r"] };
    const after = finishEvent(s, ONCE, { skipped: false });
    expect(after).toMatchObject({ light: 2, flags: ["f"], aiTrust: 3, curiosity: 1, mastered: ["m"], roomEvents: ["r"], seen: [] });
  });

  it("a skipped event is kept in the journal; a repeat does not add a second line", () => {
    let s = finishEvent(fresh(), REP, { skipped: true });
    expect(s.journal).toEqual([{ event: "rep", skipped: true }]);
    s = finishEvent(withSession(s, 10), REP, { skipped: false });
    expect(s.journal).toHaveLength(1);
    expect(s.events.last.rep).toBe(10);
  });
});

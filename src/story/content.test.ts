import { describe, expect, it } from "vitest";
import { ACTS, ALL_FLAGS, BEATS, DEFAULT_DIM, MAX_LIGHT, ROOM_EVENTS, ROOM_LIGHTS, SKILLS, beatRoom, eventChance, litShare } from "./content";
import { sceneMs } from "./engine";
import { skillsMasteredBy } from "@/skills/mastery";
import { COURSES } from "@/components/learn/courses";
import { SCENE_MAX_MS, Trigger } from "./types";

const allLessonIds = Object.values(COURSES).flatMap((l) => (l ?? []).map((x) => x.id));
const skillIds = SKILLS.skills.map((s) => s.id);
const skillsIn = (t: Trigger): string[] => ("allOf" in t ? t.allOf.flatMap(skillsIn) : "skillMastered" in t ? [t.skillMastered] : []);

describe("content JSON is consistent", () => {
  it("the 5 MVP skills and the 4 skills of acts 2–3 exist", () => {
    expect([...skillIds].sort()).toEqual([
      "conditions_basic",
      "debug_basic",
      "functions_basic",
      "lists_basic",
      "logic_operators",
      "loops_basic",
      "loops_while",
      "sequence_basic",
      "variables_basic",
    ]);
  });

  it("every skill brings one object back to normal: the room gets a bit more colourful", () => {
    const lit = new Set(ROOM_LIGHTS.flatMap((r) => r.objects.map((o) => o.beat)));
    for (const k of skillIds) {
      const beats = BEATS.filter((b) => "skillMastered" in b.trigger && b.trigger.skillMastered === k && b.sets?.light);
      expect(beats.length, k).toBe(1);
      expect(lit.has(beats[0].id), k).toBe(true);
    }
  });

  it("every room has objects and starts grey and dark", () => {
    expect(ROOM_LIGHTS.map((r) => r.room)).toEqual([0, 1, 2, 3]);
    for (const r of ROOM_LIGHTS) {
      expect(r.objects.length, r.key).toBeGreaterThan(0);
      expect(litShare(r.room, []), r.key).toBe(0);
      expect(litShare(r.room, r.objects.map((o) => o.beat)), r.key).toBe(1);
    }
    for (const d of [DEFAULT_DIM, ...ROOM_LIGHTS.flatMap((r) => (r.dim ? [r.dim] : []))]) {
      expect(d.grayscale).toBeGreaterThan(0);
      expect(d.grayscale).toBeLessThanOrEqual(1);
      expect(d.brightness).toBeGreaterThan(0);
      expect(d.brightness).toBeLessThan(1);
    }
  });

  it("every object lies on the room picture (390×330) and has a size", () => {
    for (const r of ROOM_LIGHTS)
      for (const o of r.objects) {
        expect(o.parts.length, o.id).toBeGreaterThan(0);
        for (const p of o.parts) {
          expect(p.w > 0 && p.h > 0, o.id).toBe(true);
          expect(p.x >= 0 && p.y >= 0 && p.x + p.w <= 390 && p.y + p.h <= 330, o.id).toBe(true);
        }
      }
  });

  it("acts play in rooms that exist; act 1 in the Capsule", () => {
    for (const a of ACTS) expect(ROOM_LIGHTS.map((r) => r.room), `act ${a.act}`).toContain(a.room);
    expect(beatRoom(BEATS.find((b) => b.id === "a1_power")!)).toBe(0);
  });

  it("every skill points at real lessons", () => {
    for (const s of SKILLS.skills) for (const l of s.lessons) expect(allLessonIds, `${s.id} → ${l}`).toContain(l);
  });

  it("moment ids are unique and every act number matches its file", () => {
    const ids = BEATS.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const a of ACTS) for (const b of a.beats) expect(b.act).toBe(a.act);
  });

  it("triggers only use skills that exist", () => {
    for (const b of BEATS) for (const s of skillsIn(b.trigger)) expect(skillIds, b.id).toContain(s);
  });

  it("every scene is at most 30 seconds", () => {
    for (const b of BEATS) expect(sceneMs(b), b.id).toBeLessThanOrEqual(SCENE_MAX_MS);
  });

  it("there is an object for every light the moments give", () => {
    const total = BEATS.reduce((n, b) => n + (b.sets?.light ?? 0), 0);
    expect(total).toBeLessThanOrEqual(MAX_LIGHT);
  });

  it("every moment that gives light brings back its own object, one object each", () => {
    const lamps = ROOM_LIGHTS.flatMap((r) => r.objects.map((o) => o.beat));
    expect(new Set(lamps).size).toBe(lamps.length);
    for (const id of lamps) expect(BEATS.find((b) => b.id === id)?.sets?.light, id).toBe(1);
    for (const b of BEATS) if (b.sets?.light) expect(lamps, b.id).toContain(b.id);
  });

  it("choice ids are unique inside a moment", () => {
    for (const b of BEATS) {
      const ids = (b.choice ?? []).map((c) => c.id);
      expect(new Set(ids).size, b.id).toBe(ids.length);
    }
  });
});

describe("random room events JSON", () => {
  const rooms = ROOM_LIGHTS.map((r) => r.key);

  it("ids are unique, rooms exist, chances are 0..1", () => {
    const ids = ROOM_EVENTS.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of ROOM_EVENTS) expect(rooms, e.id).toContain(e.room);
    for (const r of rooms) {
      expect(eventChance(r)).toBeGreaterThanOrEqual(0);
      expect(eventChance(r)).toBeLessThanOrEqual(1);
    }
  });

  it("every room has at least one event", () => {
    for (const r of rooms) expect(ROOM_EVENTS.some((e) => e.room === r), r).toBe(true);
  });

  it("scenes are at most 30 s and lines are short", () => {
    for (const e of ROOM_EVENTS) {
      expect(sceneMs({ scene: e.scene } as never), e.id).toBeLessThanOrEqual(SCENE_MAX_MS);
      for (const l of e.scene.lines) expect(l.length, e.id).toBeLessThanOrEqual(90);
    }
  });

  it("events give nothing: no sets, choice, coins or light", () => {
    for (const e of ROOM_EVENTS) for (const k of ["sets", "choice", "coins", "bits", "light", "check"]) expect(e, e.id).not.toHaveProperty(k);
  });

  it("requirements point at real skills and flags", () => {
    for (const e of ROOM_EVENTS) {
      for (const k of e.requires?.skills ?? []) expect(skillIds, e.id).toContain(k);
      for (const f of e.requires?.flags ?? []) expect(ALL_FLAGS, e.id).toContain(f);
    }
  });

  it("repeatable events have a pause of at least 1 app start; weights are positive", () => {
    for (const e of ROOM_EVENTS) {
      expect(e.weight, e.id).toBeGreaterThan(0);
      if (e.repeat === "repeatable") expect(e.cooldownSessions ?? 0, e.id).toBeGreaterThanOrEqual(1);
    }
  });

  it("no guilt or missing-you lines (spec: Linn is never sad because the child was away)", () => {
    const bad = /сумува|скучи|скучила|давно не|де ти був|де ти була|чекав тебе|чекала тебе/i;
    for (const e of ROOM_EVENTS) for (const l of e.scene.lines) expect(l, e.id).not.toMatch(bad);
    for (const b of BEATS) for (const l of b.scene.lines) expect(l, b.id).not.toMatch(bad);
  });
});

describe("mastery rule", () => {
  it("needs the minimum of first-try answers", () => {
    expect(skillsMasteredBy("lg-02", 1, 3)).toEqual([]);
    expect(skillsMasteredBy("lg-02", 2, 3)).toEqual(["sequence_basic"]);
    expect(skillsMasteredBy("lg-09", 3, 3)).toEqual(["loops_basic"]);
    expect(skillsMasteredBy("py-13", 2, 3)).toEqual(["loops_while"]);
    expect(skillsMasteredBy("py-17", 2, 3)).toEqual(["functions_basic"]);
  });

  it("lessons outside the skill map master nothing", () => {
    expect(skillsMasteredBy("web-01", 3, 3)).toEqual([]);
  });
});

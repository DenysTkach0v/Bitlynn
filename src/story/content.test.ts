import { describe, expect, it } from "vitest";
import { ACTS, BEATS, MAX_LIGHT, SKILLS } from "./content";
import { sceneMs } from "./engine";
import { skillsMasteredBy } from "@/skills/mastery";
import { COURSES } from "@/components/learn/courses";
import { SCENE_MAX_MS, Trigger } from "./types";

const allLessonIds = Object.values(COURSES).flatMap((l) => (l ?? []).map((x) => x.id));
const skillIds = SKILLS.skills.map((s) => s.id);
const skillsIn = (t: Trigger): string[] => ("allOf" in t ? t.allOf.flatMap(skillsIn) : "skillMastered" in t ? [t.skillMastered] : []);

describe("content JSON is consistent", () => {
  it("the 5 MVP skills exist", () => {
    expect(skillIds.sort()).toEqual(["conditions_basic", "debug_basic", "loops_basic", "sequence_basic", "variables_basic"]);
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

  it("there is a light source for every light the moments give", () => {
    const total = BEATS.reduce((n, b) => n + (b.sets?.light ?? 0), 0);
    expect(total).toBeLessThanOrEqual(MAX_LIGHT);
  });

  it("choice ids are unique inside a moment", () => {
    for (const b of BEATS) {
      const ids = (b.choice ?? []).map((c) => c.id);
      expect(new Set(ids).size, b.id).toBe(ids.length);
    }
  });
});

describe("mastery rule", () => {
  it("needs the minimum of first-try answers", () => {
    expect(skillsMasteredBy("lg-02", 1, 3)).toEqual([]);
    expect(skillsMasteredBy("lg-02", 2, 3)).toEqual(["sequence_basic"]);
    expect(skillsMasteredBy("lg-09", 3, 3)).toEqual(["loops_basic"]);
  });

  it("lessons outside the skill map master nothing", () => {
    expect(skillsMasteredBy("web-01", 3, 3)).toEqual([]);
  });
});

/** Typed access to the story / skills / light JSON. Add a new act by importing its file here. */
import act1 from "@/content/story/act1.json";
import skillsJson from "@/content/skills.json";
import capsuleLights from "@/content/rooms/capsule-lights.json";
import type { StoryAct, StoryBeat } from "./types";

export const ACTS: StoryAct[] = [act1 as StoryAct];
export const BEATS: StoryBeat[] = ACTS.flatMap((a) => a.beats);

export interface SkillDef {
  id: string;
  title: string;
  /** any of these lessons can master the skill */
  lessons: string[];
}
export const SKILLS = skillsJson as { version: number; masteryMinFirstTry: number; skills: SkillDef[] };

export interface LightSource {
  id: string;
  x: number;
  y: number;
  r: number;
  color: string;
}
export const ROOM_LIGHTS = capsuleLights as { room: number; darkness: { atZero: number; atFull: number }; sources: LightSource[] };
export const MAX_LIGHT = ROOM_LIGHTS.sources.length;

/** Every flag any moment sets or needs (for the debug panel). */
export const ALL_FLAGS = [...new Set(BEATS.flatMap((b) => [...(b.requires?.flags ?? []), ...(b.sets?.flags ?? []), ...(b.choice ?? []).flatMap((c) => c.sets.flags ?? [])]))];

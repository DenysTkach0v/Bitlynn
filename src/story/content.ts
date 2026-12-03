/** Typed access to the story / skills / light / events JSON. Add a new act by importing its file here. */
import act1 from "@/content/story/act1.json";
import act2 from "@/content/story/act2.json";
import act3 from "@/content/story/act3.json";
import roomLights from "@/content/rooms/room-lights.json";
import roomEvents from "@/content/events/room-events.json";
import type { RoomEventDef, StoryAct, StoryBeat } from "./types";

export const ACTS: StoryAct[] = [act1, act2, act3] as StoryAct[];
export const BEATS: StoryBeat[] = ACTS.flatMap((a) => a.beats);

export { SKILLS } from "@/skills/mastery";
export type { SkillDef } from "@/skills/mastery";

/** A piece of an object on the room art (pixels of the 390×330 picture). `round` = an oval / circle. */
export interface ObjectPart {
  x: number;
  y: number;
  w: number;
  h: number;
  round?: boolean;
}
/** A thing in a room (window, lamp, monitor…): grey and dark until its moment plays, then normal. */
export interface RoomObject {
  id: string;
  /** the moment that brings this object back to normal */
  beat: string;
  parts: ObjectPart[];
}
/** How grey (0..1) and how bright (0..1, 1 = normal) a room is before anything is back. */
export interface RoomDim {
  grayscale: number;
  brightness: number;
}
export interface RoomLightsDef {
  room: number;
  /** stable name used by room events and `enter_<key>` story triggers */
  key: string;
  title: string;
  dim?: RoomDim;
  objects: RoomObject[];
}
const LIGHTS = roomLights as { dim: RoomDim; rooms: RoomLightsDef[] };

/** Light of every room, by room index. Every room starts grey and dark. */
export const ROOM_LIGHTS: RoomLightsDef[] = LIGHTS.rooms;
export const DEFAULT_DIM = LIGHTS.dim;
export const MAX_LIGHT = ROOM_LIGHTS.reduce((n, r) => n + r.objects.length, 0);

export const roomLightsOf = (room: number) => ROOM_LIGHTS.find((r) => r.room === room) ?? null;

/** Share (0..1) of a room's objects already back to normal; a room without objects counts as lit. */
export function litShare(room: number, beats: readonly string[]): number {
  const def = roomLightsOf(room);
  if (!def || !def.objects.length) return 1;
  return def.objects.filter((o) => beats.includes(o.beat)).length / def.objects.length;
}
export const roomKey = (room: number) => roomLightsOf(room)?.key ?? `room${room}`;
export const roomIndex = (key: string) => ROOM_LIGHTS.find((r) => r.key === key)?.room ?? -1;
/** The story trigger a room sends when the child opens it, e.g. `enter_studio`. */
export const enterEvent = (room: number) => `enter_${roomKey(room)}`;

/** The room where a moment's scene plays: its act's room. */
export function beatRoom(beat: StoryBeat): number {
  return ACTS.find((a) => a.act === beat.act)?.room ?? 0;
}

const EVENTS = roomEvents as { version: number; chance: Record<string, number>; events: RoomEventDef[] };
export const ROOM_EVENTS: RoomEventDef[] = EVENTS.events;
/** Chance (0..1) that something happens when a room opens. */
export const eventChance = (key: string) => EVENTS.chance[key] ?? 0;

/** Every flag any moment or event sets or needs (for the debug panel). */
export const ALL_FLAGS = [
  ...new Set([
    ...BEATS.flatMap((b) => [...(b.requires?.flags ?? []), ...(b.sets?.flags ?? []), ...(b.choice ?? []).flatMap((c) => c.sets.flags ?? [])]),
    ...ROOM_EVENTS.flatMap((e) => e.requires?.flags ?? []),
  ]),
];

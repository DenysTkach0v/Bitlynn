/**
 * Random room events as plain functions (no React, no storage).
 *
 * Rules (src/content/events/room-events.json):
 * - an event may play when the child opens a room, at most once per app start
 *   ("session"); a waiting story moment always goes first (checked by the store);
 * - it gives nothing: no light, coins, flags, trust — only a scene and a journal line;
 * - "once" events wait until they play (never missed for good); "repeatable"
 *   ones come back after `cooldownSessions` app starts. No clocks, no dates.
 * - "random" is a hash of (seed, session, room): the same start in the same
 *   room always gives the same answer, so reloading the page changes nothing.
 */
import type { RoomEventDef, StoryState } from "./types";

/** FNV-1a string hash → mulberry32 → a number in [0, 1). */
export function rand(seed: number, ...parts: (string | number)[]): number {
  let h = 0x811c9dc5 ^ seed;
  for (const ch of parts.join("|")) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 0x01000193);
  }
  let t = (h + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export type EventStatus =
  | { ok: true }
  | { ok: false; why: "played" | "skill" | "flag" | "cooldown"; detail?: string; sessionsLeft?: number };

/** Why an event may or may not play in the current session. */
export function eventStatus(ev: RoomEventDef, s: StoryState): EventStatus {
  if (ev.repeat === "once" && s.events.playedOnce.includes(ev.id)) return { ok: false, why: "played" };
  const skill = (ev.requires?.skills ?? []).find((k) => !s.mastered.includes(k));
  if (skill) return { ok: false, why: "skill", detail: skill };
  const flag = (ev.requires?.flags ?? []).find((f) => !s.flags.includes(f));
  if (flag) return { ok: false, why: "flag", detail: flag };
  const last = s.events.last[ev.id];
  if (ev.repeat === "repeatable" && last !== undefined) {
    const left = (ev.cooldownSessions ?? 0) - (s.events.session - last);
    if (left > 0) return { ok: false, why: "cooldown", sessionsLeft: left };
  }
  return { ok: true };
}

export function eligibleEvents(defs: RoomEventDef[], s: StoryState, room: string): RoomEventDef[] {
  return defs.filter((e) => e.room === room && eventStatus(e, s).ok);
}

/**
 * The event to play when `room` opens in this session, or null.
 * `chance` is the room's chance (0..1) that anything happens at all.
 */
export function pickEvent(defs: RoomEventDef[], s: StoryState, room: string, chance: number): RoomEventDef | null {
  const pool = eligibleEvents(defs, s, room);
  if (!pool.length) return null;
  if (rand(s.events.seed, s.events.session, room, "chance") >= chance) return null;
  const total = pool.reduce((n, e) => n + Math.max(0, e.weight), 0);
  if (total <= 0) return null;
  let r = rand(s.events.seed, s.events.session, room, "pick") * total;
  for (const e of pool) {
    r -= Math.max(0, e.weight);
    if (r < 0) return e;
  }
  return pool[pool.length - 1];
}

/** An event finished (watched or skipped). Only `events` and the journal change. */
export function finishEvent(s: StoryState, ev: RoomEventDef, opts: { skipped: boolean }): StoryState {
  const first = !s.journal.some((j) => j.event === ev.id);
  return {
    ...s,
    events: {
      ...s.events,
      last: { ...s.events.last, [ev.id]: s.events.session },
      playedOnce: ev.repeat === "once" && !s.events.playedOnce.includes(ev.id) ? [...s.events.playedOnce, ev.id] : s.events.playedOnce,
    },
    // the journal keeps the first time only; repeats would just fill it up
    journal: first ? [...s.journal, { event: ev.id, skipped: opts.skipped }] : s.journal,
  };
}

/** A new app start. */
export function nextSession(s: StoryState): StoryState {
  return { ...s, events: { ...s.events, session: s.events.session + 1 } };
}

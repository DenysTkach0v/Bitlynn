/**
 * A tiny app-wide event bus. Lessons and rooms only announce what happened;
 * whoever cares (the story engine) listens. Nobody imports the listener.
 */
export interface AppEvents {
  skillMastered: { skill: string };
  roomEvent: { event: string };
}

type Handler<K extends keyof AppEvents> = (payload: AppEvents[K]) => void;
const handlers = new Map<keyof AppEvents, Set<(payload: never) => void>>();

export function on<K extends keyof AppEvents>(name: K, fn: Handler<K>): () => void {
  let set = handlers.get(name);
  if (!set) handlers.set(name, (set = new Set()));
  set.add(fn as (payload: never) => void);
  return () => {
    set.delete(fn as (payload: never) => void);
  };
}

export function emit<K extends keyof AppEvents>(name: K, payload: AppEvents[K]) {
  (handlers.get(name) as Set<Handler<K>> | undefined)?.forEach((fn) => {
    try {
      fn(payload);
    } catch (e) {
      console.error(`[events] ${name} handler failed`, e); // one bad listener never breaks the lesson
    }
  });
}

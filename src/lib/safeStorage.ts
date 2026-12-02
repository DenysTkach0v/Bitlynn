/**
 * localStorage that never throws.
 *
 * Some sites show an uploaded page inside a sandboxed frame where touching
 * localStorage throws a SecurityError; the whole app then crashed with
 * «Application error». Here every call is guarded and, when the real storage
 * is not allowed, progress lives in memory for the visit instead.
 */
const memory = new Map<string, string>();

function real(): Storage | null {
  try {
    const s = window.localStorage;
    const k = "__bitlynn_probe__";
    s.setItem(k, "1");
    s.removeItem(k);
    return s;
  } catch {
    return null;
  }
}

let cached: Storage | null | undefined;
const store = () => (cached === undefined ? (cached = typeof window === "undefined" ? null : real()) : cached);

export const safeStorage = {
  getItem(key: string): string | null {
    try {
      const s = store();
      return s ? s.getItem(key) : memory.get(key) ?? null;
    } catch {
      return memory.get(key) ?? null;
    }
  },
  setItem(key: string, value: string) {
    try {
      const s = store();
      if (s) s.setItem(key, value);
      else memory.set(key, value);
    } catch {
      memory.set(key, value); // full or blocked: keep it for this visit
    }
  },
  removeItem(key: string) {
    memory.delete(key);
    try {
      store()?.removeItem(key);
    } catch {
      /* blocked */
    }
  },
};

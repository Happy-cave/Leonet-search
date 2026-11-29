// Namespaced localStorage with JSON values. Never throws: private windows and
// blocked storage just fall back to defaults for this visit.
import { config } from '../config.js';

const P = config.storagePrefix + ':';
const listeners = new Map();

function safe(fn, fallback) {
  try { return fn(); } catch { return fallback; }
}

export const store = {
  get(key, fallback) {
    const raw = safe(() => localStorage.getItem(P + key), null);
    if (raw == null) return structuredClone(fallback);
    return safe(() => JSON.parse(raw), structuredClone(fallback));
  },
  set(key, value) {
    safe(() => localStorage.setItem(P + key, JSON.stringify(value)));
    (listeners.get(key) || []).forEach((fn) => fn(value));
  },
  remove(key) {
    safe(() => localStorage.removeItem(P + key));
    (listeners.get(key) || []).forEach((fn) => fn(undefined));
  },
  on(key, fn) {
    if (!listeners.has(key)) listeners.set(key, []);
    listeners.get(key).push(fn);
  },
  /** All keys this app owns, for the privacy panel and "reset everything". */
  keys() {
    return safe(() => Object.keys(localStorage).filter((k) => k.startsWith(P)).map((k) => k.slice(P.length)), []);
  },
  clearAll() {
    this.keys().forEach((k) => safe(() => localStorage.removeItem(P + k)));
  },
};

/** One-time migration from the project's old "prism" keys. */
export function migrateLegacyKeys() {
  safe(() => {
    for (const k of Object.keys(localStorage)) {
      const m = k.match(/^prism[:\-_.](.+)$/);
      if (!m) continue;
      const nk = P + m[1];
      if (localStorage.getItem(nk) == null) localStorage.setItem(nk, localStorage.getItem(k));
      localStorage.removeItem(k);
    }
  });
}

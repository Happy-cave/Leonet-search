// Persisted widget state (enabled, size, options, position) merged over defaults.
import { store } from '../core/store.js';
import { widgetIds, DEFAULT_ON } from './registry.js';

const KEY = 'widgets';
const subs = new Set();

/** Cheap check that doesn't need the widget's code. */
export function isEnabled(id) {
  return store.get(KEY, {})[id]?.enabled ?? DEFAULT_ON.has(id);
}

/** Full state; needs the loaded definition. */
export function widgetState(def) {
  const saved = store.get(KEY, {})[def.id] || {};
  const d = def.defaults;
  return {
    enabled: saved.enabled ?? d.enabled,
    size: def.sizes.includes(saved.size) ? saved.size : d.size,
    options: { ...d.options, ...saved.options },
    pos: { ...d.pos, ...saved.pos },
  };
}

export function updateWidget(id, patch) {
  const all = store.get(KEY, {});
  const prev = all[id] || {};
  all[id] = { ...prev, ...patch };
  if (patch.options) all[id].options = { ...prev.options, ...patch.options };
  store.set(KEY, all);
  subs.forEach((fn) => fn(id));
}

export function resetLayout() {
  const all = store.get(KEY, {});
  for (const id of Object.keys(all)) delete all[id].pos;
  store.set(KEY, all);
  subs.forEach((fn) => fn(null));
}

export function resetAllWidgets() {
  store.set(KEY, {});
  widgetIds.forEach((id) => store.remove('w.' + id + '.cache'));
  subs.forEach((fn) => fn(null));
}

/** fn(id | null) — null means "everything changed". */
export const onWidgetChange = (fn) => { subs.add(fn); return () => subs.delete(fn); };

/** Small per-widget data store (notes, todos, cached weather...). */
export const widgetData = (id) => ({
  get: (k, fallback) => store.get(`w.${id}.${k}`, fallback),
  set: (k, v) => store.set(`w.${id}.${k}`, v),
});

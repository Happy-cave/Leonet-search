// Export / import everything Leonet Search keeps in localStorage as JSON.
import { store } from '../core/store.js';

const APP = 'leonet-search';
const MAX_BYTES = 2_000_000;

export function buildBackup(entries, now = new Date()) {
  return { app: APP, version: 1, exportedAt: now.toISOString(), data: entries };
}

/** Validates a backup file's text and returns its { key: value } data. Throws a readable Error. */
export function parseBackup(text) {
  if (text.length > MAX_BYTES) throw new Error('That file is too big to be a Leonet Search backup.');
  let json;
  try { json = JSON.parse(text); } catch { throw new Error('That file isn’t valid JSON.'); }
  if (!json || json.app !== APP || typeof json.data !== 'object' || Array.isArray(json.data) || json.data === null) {
    throw new Error('That file isn’t a Leonet Search backup.');
  }
  const out = {};
  for (const [k, v] of Object.entries(json.data)) {
    if (!/^[\w.\-]{1,80}$/.test(k)) continue; // ignore anything odd
    out[k] = v;
  }
  return out;
}

export function exportSettings() {
  const data = {};
  for (const k of store.keys()) data[k] = store.get(k, null);
  const blob = new Blob([JSON.stringify(buildBackup(data), null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `leonet-search-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export async function importSettings(file) {
  const data = parseBackup(await file.text());
  const keys = Object.keys(data);
  if (!keys.length) throw new Error('That backup is empty.');
  store.clearAll();
  for (const k of keys) store.set(k, data[k]);
  return keys.length;
}

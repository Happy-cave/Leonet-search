// Recent searches, stored only in this browser.
import { config } from '../config.js';
import { store } from '../core/store.js';

export const history = {
  all: () => store.get('history', []),
  add(q) {
    q = q.trim();
    if (!q || store.get('historyEnabled', true) === false) return;
    const list = history.all().filter((x) => x.toLowerCase() !== q.toLowerCase());
    list.unshift(q);
    store.set('history', list.slice(0, config.historyLimit));
  },
  remove(q) {
    store.set('history', history.all().filter((x) => x !== q));
  },
  clear: () => store.set('history', []),
  /** Prefix matches first, then substring matches. */
  match(q, limit = 6) {
    const s = q.trim().toLowerCase();
    const list = history.all();
    if (!s) return list.slice(0, limit);
    const pre = list.filter((x) => x.toLowerCase().startsWith(s) && x.toLowerCase() !== s);
    const sub = list.filter((x) => !x.toLowerCase().startsWith(s) && x.toLowerCase().includes(s));
    return [...pre, ...sub].slice(0, limit);
  },
};

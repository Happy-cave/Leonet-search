// Opens the TCP+TLS connection to a site you're about to visit, so the page
// starts loading ~100-300 ms sooner when you press Enter or click.
// Only called for the engine you've chosen, a bang you've typed, or a quick
// link you're pointing at — never for addresses you are still typing.
import { prefs } from './settings.js';

const done = new Set();

export function preconnect(url) {
  if (!prefs.get('warmConnections')) return;
  let origin;
  try { origin = new URL(url).origin; } catch { return; }
  if (!/^https?:/.test(origin) || origin === location.origin || done.has(origin)) return;
  done.add(origin);
  for (const rel of ['dns-prefetch', 'preconnect']) {
    const l = document.createElement('link');
    l.rel = rel;
    l.href = origin;
    document.head.append(l);
  }
}

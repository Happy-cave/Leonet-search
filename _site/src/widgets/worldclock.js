// Times in other cities. Uses the browser's own time-zone data (no network).
import { h } from '../core/dom.js';

const ALIASES = {
  'new york': 'America/New_York', nyc: 'America/New_York', 'san francisco': 'America/Los_Angeles',
  'los angeles': 'America/Los_Angeles', la: 'America/Los_Angeles', seattle: 'America/Los_Angeles',
  beijing: 'Asia/Shanghai', 'hong kong': 'Asia/Hong_Kong', mumbai: 'Asia/Kolkata', delhi: 'Asia/Kolkata',
  'new delhi': 'Asia/Kolkata', bangalore: 'Asia/Kolkata', dubai: 'Asia/Dubai', utc: 'UTC',
  'washington': 'America/New_York', boston: 'America/New_York', miami: 'America/New_York',
  'rio de janeiro': 'America/Sao_Paulo', rio: 'America/Sao_Paulo', munich: 'Europe/Berlin',
  edinburgh: 'Europe/London', manchester: 'Europe/London', dublin: 'Europe/Dublin',
};

let zones;
/** "Tokyo" -> "Asia/Tokyo". Returns null when the place isn't known. */
export function findZone(name) {
  const q = name.trim().toLowerCase();
  if (!q) return null;
  if (ALIASES[q]) return ALIASES[q];
  zones ??= (Intl.supportedValuesOf?.('timeZone') || []);
  const exact = zones.find((z) => z.toLowerCase() === q);
  if (exact) return exact;
  const key = q.replace(/\s+/g, '_');
  return zones.find((z) => z.toLowerCase().split('/').pop() === key) || null;
}

const offsetMinutes = (zone, d) => {
  const local = new Date(d.toLocaleString('en-US', { timeZone: zone }));
  const here = new Date(d.toLocaleString('en-US'));
  return Math.round((local - here) / 60000);
};

export default {
  id: 'worldclock',
  name: 'World clock',
  description: 'The time in up to four other cities.',
  sizes: ['s', 'm'],
  defaults: {
    enabled: false, size: 'm',
    options: { cities: 'New York, London, Tokyo, Sydney', hour12: false },
    pos: { ax: 'right', ay: 'top', x: 32, y: 214 },
  },
  options: [
    { key: 'cities', label: 'Cities', type: 'text', placeholder: 'London, Tokyo, New York', hint: 'Separate with commas. Big cities and time-zone names work.' },
    { key: 'hour12', label: '12-hour time', type: 'toggle' },
  ],
  mount(el, ctx) {
    const { size, options: o } = ctx;
    const names = o.cities.split(',').map((s) => s.trim()).filter(Boolean).slice(0, size === 's' ? 2 : 4);
    const rows = names.map((n) => ({ name: n, zone: findZone(n) }));

    const render = () => {
      const now = new Date();
      el.replaceChildren(h('div.worldclock.size-' + size,
        rows.length ? rows.map(({ name, zone }) => {
          if (!zone) return h('div.wc-row.wc-bad', h('div.wc-city', name), h('div.w-sub', 'Unknown place'));
          const time = now.toLocaleTimeString([], { timeZone: zone, hour: '2-digit', minute: '2-digit', hour12: !!o.hour12 });
          const diff = offsetMinutes(zone, now);
          const sign = diff >= 0 ? '+' : '−';
          const hours = Math.abs(diff) / 60;
          const dayShift = new Date(now.toLocaleString('en-US', { timeZone: zone })).getDate() - now.getDate();
          const when = dayShift > 0 || dayShift < -20 ? 'Tomorrow' : dayShift < 0 || dayShift > 20 ? 'Yesterday' : 'Today';
          const offset = diff === 0 ? 'Same time' : `${sign}${Number.isInteger(hours) ? hours : hours.toFixed(1)}h`;
          return h('div.wc-row',
            h('div.wc-city', name),
            h('div.wc-time', time),
            h('div.w-sub.wc-sub', when === 'Today' ? offset : `${when} · ${offset}`));
        }) : h('p.w-sub', 'Add cities in this widget’s settings.')));
    };
    render();
    const t = ctx.preview ? 0 : setInterval(render, 15_000);
    return { destroy: () => clearInterval(t) };
  },
};

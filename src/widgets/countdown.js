// Days until (or since) a date you care about.
import { h } from '../core/dom.js';

/** Whole calendar days from today to an ISO date (yyyy-mm-dd), local time. */
export function daysUntil(iso, today = new Date()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return null;
  const target = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((target - start) / 864e5);
}

const nextNewYear = () => `${new Date().getFullYear() + 1}-01-01`;

export default {
  id: 'countdown',
  name: 'Countdown',
  description: 'Days left until a birthday, trip or deadline.',
  sizes: ['s', 'm'],
  defaults: {
    enabled: false, size: 's',
    options: { title: 'New Year', date: '' },
    pos: { ax: 'left', ay: 'bottom', x: 32, y: 244 },
  },
  options: [
    { key: 'title', label: 'What for', type: 'text', placeholder: 'Holiday' },
    { key: 'date', label: 'Date', type: 'date' },
  ],
  mount(el, ctx) {
    const { options: o, size } = ctx;
    let timer = 0;
    const render = () => {
      const date = o.date || nextNewYear();
      const d = daysUntil(date);
      const when = new Date(date + 'T12:00').toLocaleDateString(undefined, { weekday: size === 'm' ? 'long' : undefined, day: 'numeric', month: 'long', year: 'numeric' });
      const big = d === 0 ? 'Today' : String(Math.abs(d));
      const unit = d === 0 ? '' : Math.abs(d) === 1 ? 'day' : 'days';
      const label = d > 0 ? `${unit} until` : d < 0 ? `${unit} since` : '';
      el.replaceChildren(h('div.countdown.size-' + size,
        h('div.cd-title', o.title || 'Countdown'),
        h('div.cd-num' + (d === 0 ? '.cd-today' : ''), big),
        h('div.w-sub', label ? `${label}` : 'It’s the day!'),
        h('div.w-sub.cd-date', when)));
    };
    render();
    if (!ctx.preview) timer = setInterval(render, 60_000);
    return { destroy: () => clearInterval(timer) };
  },
};

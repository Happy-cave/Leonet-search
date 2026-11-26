import { h } from '../core/dom.js';

function monthGrid(date, weekStart) {
  const y = date.getFullYear(), m = date.getMonth();
  const first = new Date(y, m, 1).getDay();
  const offset = (first - weekStart + 7) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const names = Array.from({ length: 7 }, (_, i) =>
    new Date(2024, 0, 7 + ((i + weekStart) % 7)).toLocaleDateString(undefined, { weekday: 'narrow' }));
  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(h('span.cal-day.empty'));
  for (let d = 1; d <= days; d++) {
    const dow = (offset + d - 1) % 7;
    const weekend = [0, 6].includes((dow + weekStart) % 7);
    cells.push(h('span.cal-day' + (d === date.getDate() ? '.today' : '') + (weekend ? '.weekend' : ''), String(d)));
  }
  return h('div.cal-grid',
    h('div.cal-month', date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })),
    h('div.cal-head', names.map((n) => h('span', n))),
    h('div.cal-days', cells));
}

export default {
  id: 'calendar',
  name: 'Calendar',
  description: 'Today’s date, or the whole month.',
  sizes: ['s', 'm', 'l'],
  defaults: {
    enabled: true, size: 's',
    options: { weekStart: '1' },
    pos: { ax: 'right', ay: 'top', x: 32, y: 32 },
  },
  options: [
    { key: 'weekStart', label: 'Week starts on', type: 'select', choices: [['1', 'Monday'], ['0', 'Sunday']] },
  ],
  mount(el, ctx) {
    let day = -1, timer = 0;
    const render = () => {
      const d = new Date();
      if (d.getDate() === day) return;
      day = d.getDate();
      const today = h('div.cal-today',
        h('div.cal-weekday', d.toLocaleDateString(undefined, { weekday: 'long' })),
        h('div.cal-date', String(d.getDate())),
        h('div.w-sub', d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })));
      el.replaceChildren(h('div.calendar.size-' + ctx.size,
        ctx.size !== 'l' ? today : null,
        ctx.size !== 's' ? monthGrid(d, Number(ctx.options.weekStart)) : null));
    };
    render();
    if (!ctx.preview) timer = setInterval(render, 60_000);
    return { destroy: () => clearInterval(timer) };
  },
};

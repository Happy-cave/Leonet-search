import { h } from '../core/dom.js';

const pad = (n) => String(n).padStart(2, '0');

function analog(size) {
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    const r1 = i % 3 === 0 ? 39 : 41;
    return `<line x1="${50 + Math.sin(a) * r1}" y1="${50 - Math.cos(a) * r1}" x2="${50 + Math.sin(a) * 44}" y2="${50 - Math.cos(a) * 44}" />`;
  }).join('');
  const el = h('div.clock-analog', { style: { width: size + 'px', height: size + 'px' } });
  el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="48" class="face"/>
    <g class="ticks">${ticks}</g>
    <line class="hand hour" x1="50" y1="50" x2="50" y2="28"/>
    <line class="hand min" x1="50" y1="50" x2="50" y2="14"/>
    <line class="hand sec" x1="50" y1="56" x2="50" y2="12"/>
    <circle cx="50" cy="50" r="2.2" class="pin"/></svg>`;
  return el;
}

export default {
  id: 'clock',
  name: 'Clock',
  description: 'Analog or digital time.',
  sizes: ['s', 'm'],
  defaults: {
    enabled: true, size: 's',
    options: { style: 'analog', hour12: false, seconds: true },
    pos: { ax: 'left', ay: 'top', x: 32, y: 32 },
  },
  options: [
    { key: 'style', label: 'Style', type: 'select', choices: [['analog', 'Analog'], ['digital', 'Digital']] },
    { key: 'hour12', label: '12-hour time', type: 'toggle' },
    { key: 'seconds', label: 'Show seconds', type: 'toggle' },
  ],
  mount(el, ctx) {
    const { size, options: o } = ctx;
    const useAnalog = o.style === 'analog';
    const face = useAnalog ? analog(size === 's' ? 118 : 112) : null;
    const time = h('div.clock-time');
    const sub = h('div.w-sub');
    el.append(h('div.clock.' + (useAnalog ? 'is-analog' : 'is-digital') + '.size-' + size,
      face, (!useAnalog || size === 'm') ? h('div.clock-text', time, sub) : null));
    if (!o.seconds && face) face.querySelector('.sec').style.display = 'none';

    const tick = () => {
      const d = new Date();
      if (face) {
        const s = d.getSeconds(), m = d.getMinutes() + s / 60, hr = (d.getHours() % 12) + m / 60;
        face.querySelector('.hour').setAttribute('transform', `rotate(${hr * 30} 50 50)`);
        face.querySelector('.min').setAttribute('transform', `rotate(${m * 6} 50 50)`);
        face.querySelector('.sec').setAttribute('transform', `rotate(${s * 6} 50 50)`);
      }
      let hh = d.getHours();
      const ampm = hh >= 12 ? 'PM' : 'AM';
      if (o.hour12) hh = hh % 12 || 12;
      time.textContent = `${o.hour12 ? hh : pad(hh)}:${pad(d.getMinutes())}${o.seconds && !useAnalog ? ':' + pad(d.getSeconds()) : ''}`;
      if (o.hour12) time.append(h('span.ampm', ampm));
      const part = d.getHours() < 5 ? 'Good night' : d.getHours() < 12 ? 'Good morning' : d.getHours() < 18 ? 'Good afternoon' : 'Good evening';
      sub.textContent = size === 'm' ? part : d.toLocaleDateString(undefined, { weekday: 'long' });
    };
    tick();
    const id = ctx.preview ? 0 : setInterval(tick, 1000);
    return { destroy: () => clearInterval(id) };
  },
};

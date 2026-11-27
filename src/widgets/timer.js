// Focus timer (Pomodoro-style). Keeps running across reloads: it stores the
// end time, not a counter. Plays a soft generated chime when a block ends.
import { h, icon } from '../core/dom.js';

const fmt = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

function chime() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    [660, 880].forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = f; o.type = 'sine';
      const t = ac.currentTime + i * 0.22;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.12, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      o.connect(g).connect(ac.destination);
      o.start(t); o.stop(t + 1);
    });
    setTimeout(() => ac.close(), 1600);
  } catch { /* audio blocked: silent is fine */ }
}

export default {
  id: 'timer',
  name: 'Focus timer',
  description: 'Work in focused blocks with short breaks.',
  sizes: ['s', 'm'],
  defaults: {
    enabled: false, size: 's',
    options: { focus: 25, rest: 5, sound: true },
    pos: { ax: 'right', ay: 'bottom', x: 32, y: 276 },
  },
  options: [
    { key: 'focus', label: 'Focus minutes', type: 'number', min: 1, max: 180 },
    { key: 'rest', label: 'Break minutes', type: 'number', min: 1, max: 60 },
    { key: 'sound', label: 'Chime when time is up', type: 'toggle' },
  ],
  mount(el, ctx) {
    const { options: o, data, size } = ctx;
    // state: { phase: 'focus'|'rest', endsAt?: number, left?: number (ms when paused), done: number }
    let st = ctx.preview ? { phase: 'focus', left: 17 * 60e3 + 42e3, done: 2 } : data.get('state', null) || { phase: 'focus', done: 0 };
    const total = () => (st.phase === 'focus' ? o.focus : o.rest) * 60e3;
    if (st.left == null && !st.endsAt) st.left = total();
    const save = () => { if (!ctx.preview) data.set('state', st); };

    const ring = h('div.tm-ring');
    const time = h('div.tm-time');
    const phase = h('div.w-sub.tm-phase');
    const startBtn = h('button.tm-btn', { type: 'button' });
    const resetBtn = h('button.tm-btn.tm-secondary', { type: 'button', 'aria-label': 'Reset timer' }, icon('reset', 15));
    const skipBtn = h('button.tm-btn.tm-secondary', { type: 'button' }, 'Skip');
    el.replaceChildren(h('div.timer.size-' + size,
      h('div.tm-face', ring, h('div.tm-center', time, phase)),
      h('div.tm-controls', startBtn, resetBtn, size === 'm' ? skipBtn : null)));

    const brandTitle = () => document.getElementById('brand')?.textContent || document.title;
    let titled = false;
    const setTitle = (text) => {
      if (ctx.preview) return;
      if (text) { document.title = text; titled = true; }
      else if (titled) { document.title = brandTitle(); titled = false; }
    };
    const remaining = () => (st.endsAt ? st.endsAt - Date.now() : st.left);
    const running = () => !!st.endsAt;

    const switchPhase = (play) => {
      if (st.phase === 'focus') st.done = (st.done || 0) + 1;
      st = { phase: st.phase === 'focus' ? 'rest' : 'focus', done: st.done };
      st.left = total();
      if (play && o.sound) chime();
      save();
    };

    const render = () => {
      let left = remaining();
      if (running() && left <= 0) { switchPhase(true); left = remaining(); }
      const pct = 1 - left / total();
      ring.style.setProperty('--p', String(Math.min(1, Math.max(0, pct))));
      time.textContent = fmt(left);
      phase.textContent = st.phase === 'focus' ? `Focus · ${st.done || 0} done` : 'Break';
      startBtn.replaceChildren(icon(running() ? 'pause' : 'play', 15), running() ? 'Pause' : left < total() ? 'Resume' : 'Start');
      startBtn.setAttribute('aria-label', running() ? 'Pause timer' : 'Start timer');
      el.querySelector('.timer').classList.toggle('is-rest', st.phase === 'rest');
      setTitle(running() ? `${fmt(left)} · ${st.phase === 'focus' ? 'Focus' : 'Break'}` : null);
    };

    startBtn.onclick = () => {
      if (running()) { st.left = remaining(); delete st.endsAt; }
      else { st.endsAt = Date.now() + st.left; delete st.left; }
      save(); render();
    };
    resetBtn.onclick = () => { st = { phase: 'focus', done: 0, left: o.focus * 60e3 }; save(); render(); };
    skipBtn.onclick = () => { switchPhase(false); render(); };

    render();
    const t = ctx.preview ? 0 : setInterval(render, 250);
    return { destroy: () => { clearInterval(t); setTitle(null); } };
  },
};

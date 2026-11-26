// Shared rules for anything that moves: honour prefers-reduced-motion and
// stop all work while the tab is hidden.

const mq = matchMedia('(prefers-reduced-motion: reduce)');
export const reducedMotion = () => mq.matches;

const subs = new Set();
export function onActiveChange(fn) {
  subs.add(fn);
  return () => subs.delete(fn);
}
const emit = () => subs.forEach((fn) => fn(isActive()));
export const isActive = () => !document.hidden && !mq.matches;

document.addEventListener('visibilitychange', emit);
mq.addEventListener?.('change', emit);

/** requestAnimationFrame loop that pauses when hidden / reduced motion. */
export function loop(draw) {
  let raf = 0, last = 0, stopped = false;
  const frame = (t) => {
    const dt = last ? Math.min(t - last, 64) : 16;
    last = t;
    draw(dt / 1000, t / 1000);
    raf = requestAnimationFrame(frame);
  };
  const sync = (active) => {
    cancelAnimationFrame(raf);
    last = 0;
    if (active && !stopped) raf = requestAnimationFrame(frame);
  };
  const off = onActiveChange(sync);
  if (isActive()) sync(true); else draw(0, 0); // one still frame
  return () => { stopped = true; cancelAnimationFrame(raf); off(); };
}

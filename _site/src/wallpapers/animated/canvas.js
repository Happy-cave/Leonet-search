// Shared canvas setup for procedural wallpapers.
import { loop } from '../motion.js';

/**
 * scene: { init(ctx, w, h) -> state, draw(ctx, w, h, dt, t, state) }
 * Returns a stop() function.
 */
export function runScene(canvas, scene) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, state;
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = innerWidth; h = innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    state = scene.init(ctx, w, h, state);
  };
  resize();
  addEventListener('resize', resize);
  const stop = loop((dt, t) => scene.draw(ctx, w, h, dt, t, state));
  return () => { stop(); removeEventListener('resize', resize); };
}

export const rand = (a, b) => a + Math.random() * (b - a);

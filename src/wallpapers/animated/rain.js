// Soft rain falling over a (darkened) photo that sits behind the canvas.
import { rand } from './canvas.js';

const drop = (w, h, anywhere) => ({
  x: rand(-0.1, 1.1) * w,
  y: anywhere ? rand(0, h) : rand(-h * 0.2, 0),
  len: rand(10, 26),
  speed: rand(520, 900),
  alpha: rand(0.08, 0.28),
});

export const rain = {
  init(ctx, w, h) {
    const n = Math.round((w * h) / 4200);
    return Array.from({ length: n }, () => drop(w, h, true));
  },
  draw(ctx, w, h, dt, t, drops) {
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';
    ctx.lineWidth = 1;
    const slant = 0.12;
    for (const d of drops) {
      d.y += d.speed * dt;
      d.x += d.speed * dt * slant;
      if (d.y > h + 30) Object.assign(d, drop(w, h, false));
      ctx.strokeStyle = `rgba(225,232,240,${d.alpha})`;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - d.len * slant, d.y - d.len);
      ctx.stroke();
    }
  },
};

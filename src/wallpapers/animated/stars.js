// A calm night sky: slow drift, gentle twinkle, a rare shooting star.
import { rand } from './canvas.js';

export const stars = {
  init(ctx, w, h) {
    const n = Math.round((w * h) / 2600);
    return {
      stars: Array.from({ length: n }, () => ({
        x: rand(0, w), y: rand(0, h), r: Math.pow(Math.random(), 3) * 1.4 + 0.3,
        base: rand(0.25, 0.9), phase: rand(0, 6.28), rate: rand(0.3, 1.2),
      })),
      shooter: null,
      nextShooter: rand(12, 30),
    };
  },
  draw(ctx, w, h, dt, t, s) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#05070c');
    sky.addColorStop(0.7, '#0b111c');
    sky.addColorStop(1, '#151c28');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    for (const st of s.stars) {
      st.x -= dt * 1.2 * (0.4 + st.r); // very slow drift
      if (st.x < -2) st.x = w + 2;
      const a = st.base * (0.75 + 0.25 * Math.sin(t * st.rate + st.phase));
      ctx.fillStyle = `rgba(235,238,245,${a})`;
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill();
    }

    s.nextShooter -= dt;
    if (!s.shooter && s.nextShooter <= 0 && t > 0) {
      s.shooter = { x: rand(0.2, 0.9) * w, y: rand(0.05, 0.35) * h, life: 0 };
      s.nextShooter = rand(18, 40);
    }
    if (s.shooter) {
      const sh = s.shooter;
      sh.life += dt;
      const p = sh.life / 0.9;
      const x = sh.x - p * 260, y = sh.y + p * 110;
      const g = ctx.createLinearGradient(x, y, x + 90, y - 38);
      g.addColorStop(0, `rgba(255,255,255,${0.7 * (1 - p)})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 90, y - 38); ctx.stroke();
      if (p >= 1) s.shooter = null;
    }
  },
};

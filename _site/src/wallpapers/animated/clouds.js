// Slow-drifting cumulus over a plain daytime sky. Each cloud is pre-rendered
// once from many small soft puffs with a flat base, then just translated.
import { rand } from './canvas.js';

const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

function cloudSprite(scale) {
  const w = Math.round(560 * scale), hgt = Math.round(240 * scale);
  const c = document.createElement('canvas');
  c.width = w; c.height = hgt;
  const g = c.getContext('2d');
  const base = hgt * 0.78;
  const puffs = 70;
  g.filter = `blur(${Math.max(2, Math.round(5 * scale))}px)`;
  for (let i = 0; i < puffs; i++) {
    const t = gauss();                       // -1..1, centre-weighted
    const x = w / 2 + t * w * 0.36;
    const lift = (1 - Math.abs(t)) * rand(0.25, 0.6) * hgt;   // taller in the middle
    const r = (0.05 + (1 - Math.abs(t)) * 0.07) * w * rand(0.7, 1.15);
    const y = Math.min(base - r * 0.35, base - lift);
    const grad = g.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.1, x, y, r);
    grad.addColorStop(0, 'rgba(255,255,255,0.5)');
    grad.addColorStop(0.7, 'rgba(250,251,253,0.22)');
    grad.addColorStop(1, 'rgba(246,248,250,0)');
    g.fillStyle = grad;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  g.filter = 'none';
  // flat, slightly grey base
  g.globalCompositeOperation = 'source-atop';
  const shade = g.createLinearGradient(0, base - hgt * 0.3, 0, base);
  shade.addColorStop(0, 'rgba(160,170,184,0)');
  shade.addColorStop(1, 'rgba(160,170,184,0.4)');
  g.fillStyle = shade; g.fillRect(0, 0, w, hgt);
  g.globalCompositeOperation = 'destination-out';
  const cut = g.createLinearGradient(0, base - 6 * scale, 0, base + 10 * scale);
  cut.addColorStop(0, 'rgba(0,0,0,0)');
  cut.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = cut; g.fillRect(0, base - 6 * scale, w, hgt);
  return c;
}

export const clouds = {
  init(ctx, w, h) {
    const layers = [];
    const count = Math.max(5, Math.round(w / 260));
    for (let i = 0; i < count; i++) {
      const depth = rand(0.3, 1);              // 1 = near: bigger, lower, faster
      layers.push({
        img: cloudSprite(0.45 + depth * 0.75),
        x: rand(-0.2, 1.05) * w,
        y: (0.08 + (1 - depth) * 0.18 + rand(0, 0.32)) * h,
        speed: 3 + depth * 8,                  // px per second — slow on purpose
        alpha: 0.6 + depth * 0.4,
      });
    }
    return layers.sort((a, b) => a.speed - b.speed);
  },
  draw(ctx, w, h, dt, t, layers) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#6f99bd');
    sky.addColorStop(0.6, '#a5bfd5');
    sky.addColorStop(1, '#d8e1ea');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    for (const c of layers) {
      c.x += c.speed * dt;
      if (c.x > w + 40) c.x = -c.img.width - rand(0, 200);
      ctx.globalAlpha = c.alpha;
      ctx.drawImage(c.img, c.x, c.y);
    }
    ctx.globalAlpha = 1;
  },
};

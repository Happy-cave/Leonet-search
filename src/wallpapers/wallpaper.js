// Renders the current wallpaper (photo, video or canvas scene) into #wallpaper.
import { config } from '../config.js';
import { store } from '../core/store.js';
import { files } from '../core/idb.js';
import { h } from '../core/dom.js';
import { photos, findPreset } from './presets.js';
import { onActiveChange, isActive } from './motion.js';
import { runScene } from './animated/canvas.js';
import { clouds } from './animated/clouds.js';
import { rain } from './animated/rain.js';
import { stars } from './animated/stars.js';

const scenes = { clouds, rain, stars };
const listeners = [];
let cleanup = () => {};
let current = { tone: 'light', credit: null };

export const getWallpaper = () => store.get('wallpaper', config.wallpaper);
export const currentInfo = () => current;
export const onWallpaper = (fn) => listeners.push(fn);

export function setWallpaper(value) {
  store.set('wallpaper', value);
  return applyWallpaper(value);
}

/** Rotation picks a bundled photo per new tab or per day. */
function rotated(choice) {
  const mode = store.get('wallpaperRotation', config.wallpaperRotation);
  if (mode === 'off') return choice;
  if (mode === 'daily') {
    const day = Math.floor(Date.now() / 864e5);
    return { type: 'preset', id: photos[day % photos.length].id };
  }
  const last = store.get('lastRotated', null);
  const pool = photos.filter((p) => p.id !== last);
  const pick = pool[Math.floor(Math.random() * pool.length)];
  store.set('lastRotated', pick.id);
  return { type: 'preset', id: pick.id };
}

export async function initWallpaper() {
  await applyWallpaper(rotated(getWallpaper()));
}

export async function applyWallpaper(choice) {
  const host = document.getElementById('wallpaper');
  cleanup();
  cleanup = () => {};
  let el, tone = 'dark', credit = null, kind = 'image', src, extra = {};

  if (choice.type === 'preset') {
    const p = findPreset(choice.id) || findPreset(config.wallpaper.id);
    kind = p.kind; tone = p.tone; src = p.src; extra = p;
    if (p.author) credit = { author: p.author, source: p.source, license: p.license?.name };
  } else if (choice.type === 'upload') {
    const blob = await files.get('wallpaper');
    if (!blob) return applyWallpaper(config.wallpaper);
    kind = blob.type.startsWith('video/') ? 'video' : 'image';
    src = URL.createObjectURL(blob);
    const url = src;
    cleanup = () => URL.revokeObjectURL(url);
    tone = null;
  } else if (choice.type === 'url') {
    kind = choice.kind || (/\.(mp4|webm|mov)(\?|#|$)/i.test(choice.url) ? 'video' : 'image');
    src = choice.url;
    tone = null;
  }

  if (kind === 'image') {
    el = h('img.wp-media', { alt: '', src, decoding: 'async', crossOrigin: choice.type === 'url' ? 'anonymous' : null });
    if (choice.type === 'url') el.onerror = () => { el.removeAttribute('crossorigin'); el.src = src + ''; el.onerror = null; };
    if (!tone) el.addEventListener('load', () => setTone(measureTone(el)), { once: true });
  } else if (kind === 'video') {
    el = h('video.wp-media', { muted: true, loop: true, playsInline: true, autoplay: false, preload: 'auto', poster: extra.poster || null });
    el.setAttribute('muted', '');
    if (extra.webm) el.append(h('source', { src: extra.webm, type: 'video/webm' }));
    el.append(h('source', { src }));
    const sync = (active) => (active ? el.play().catch(() => {}) : el.pause());
    const off = onActiveChange(sync);
    const prev = cleanup;
    cleanup = () => { off(); el.pause(); prev(); };
    el.addEventListener('loadeddata', () => { if (isActive()) sync(true); if (!tone) setTone(measureTone(el)); }, { once: true });
  } else if (kind === 'canvas') {
    const canvas = h('canvas.wp-media.wp-canvas');
    el = h('div.wp-scene', extra.base ? h('img.wp-media.wp-dim', { src: extra.base, alt: '' }) : null, canvas);
    requestAnimationFrame(() => {
      const stop = runScene(canvas, scenes[extra.scene]);
      const prev = cleanup;
      cleanup = () => { stop(); prev(); };
    });
  }

  host.replaceChildren(el);
  host.dataset.kind = kind;
  // Used by the widget editor so previews sit on the real wallpaper.
  const thumb = extra.thumb || extra.poster || (kind === 'image' ? src : null);
  if (thumb) document.documentElement.style.setProperty('--wp-thumb', `url("${new URL(thumb, location.href).href}")`);
  else document.documentElement.style.removeProperty('--wp-thumb');
  current = { tone: tone || 'dark', credit };
  setTone(current.tone);
  return current;
}

function setTone(tone) {
  current.tone = tone;
  listeners.forEach((fn) => fn(current));
}

/** Average luminance of the area behind the search box decides text colour. */
function measureTone(media) {
  try {
    const c = document.createElement('canvas');
    c.width = 48; c.height = 27;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(media, 0, 0, 48, 27);
    const d = g.getImageData(8, 4, 32, 18).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    return sum / (d.length / 4) > 140 ? 'light' : 'dark';
  } catch {
    return 'dark'; // cross-origin image without CORS: safe default
  }
}

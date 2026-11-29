import { config } from '../config.js';
import { h, icon } from '../core/dom.js';
import { store } from '../core/store.js';
import { files } from '../core/idb.js';
import { segmented, field, range } from '../ui/fields.js';
import { prefs } from '../core/settings.js';
import { photos, videos, animated } from '../wallpapers/presets.js';
import { getWallpaper, setWallpaper } from '../wallpapers/wallpaper.js';

const MAX_UPLOAD_MB = 250;

export function wallpaperSection() {
  const status = h('p.field-hint', { role: 'status' });

  const isCurrent = (p) => { const w = getWallpaper(); return w.type === 'preset' && w.id === p.id; };
  const pick = async (choice) => {
    await setWallpaper(choice);
    if (store.get('wallpaperRotation', config.wallpaperRotation) !== 'off' && choice.type !== 'preset') {
      store.set('wallpaperRotation', 'off');
      renderRotation();
    }
    refresh();
  };

  const thumb = (p) => h('button.wp-thumb', {
    type: 'button', 'aria-pressed': String(isCurrent(p)), dataset: { id: p.id },
    onclick: () => pick({ type: 'preset', id: p.id }),
  },
  h('span.wp-frame', p.thumb ? h('img', { src: p.thumb, alt: '', loading: 'lazy' }) : h('span.wp-swatch.swatch-' + p.scene)),
  h('span.wp-thumb-name', p.name),
  p.author ? h('span.wp-thumb-credit', `${p.author} · ${p.license.name}`) : h('span.wp-thumb-credit', 'Animated · original'));

  const grids = h('div');
  const refresh = () => grids.querySelectorAll('.wp-thumb').forEach((b) => b.setAttribute('aria-pressed', String(isCurrent({ id: b.dataset.id }))));

  grids.append(
    h('h3.sec-title', 'Photos'), h('div.wp-grid', photos.map(thumb)),
    h('h3.sec-title', 'Animated'), h('div.wp-grid', [...videos, ...animated].map(thumb)),
    h('p.field-hint', 'Animations pause when the tab is hidden and stay still if your system asks for reduced motion.'));

  // --- upload ---------------------------------------------------------------
  const fileInput = h('input', { type: 'file', accept: 'image/*,video/mp4,video/webm', hidden: true });
  fileInput.addEventListener('change', async () => {
    const f = fileInput.files[0];
    if (!f) return;
    if (f.size > MAX_UPLOAD_MB * 1e6) { status.textContent = `That file is over ${MAX_UPLOAD_MB} MB.`; return; }
    try {
      await files.put('wallpaper', f);
      await pick({ type: 'upload', name: f.name });
      status.textContent = `Using “${f.name}”. It stays in this browser only.`;
    } catch {
      status.textContent = 'Could not save that file (storage may be full or blocked).';
    }
  });

  // --- link -----------------------------------------------------------------
  const cur = getWallpaper();
  const urlInput = h('input.input', { type: 'url', placeholder: 'https://example.com/photo.jpg or .mp4', value: cur.type === 'url' ? cur.url : '' });
  const applyUrl = async () => {
    const v = urlInput.value.trim();
    if (!/^https?:\/\//i.test(v)) { status.textContent = 'Enter a link starting with https://'; return; }
    await pick({ type: 'url', url: v });
    status.textContent = 'Link applied. Make sure you have the right to use that image or video.';
  };
  urlInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') applyUrl(); });

  const rotationWrap = h('div');
  const renderRotation = () => rotationWrap.replaceChildren(field('Change wallpaper',
    segmented([['off', 'Never'], ['tab', 'Every new tab'], ['daily', 'Daily']],
      store.get('wallpaperRotation', config.wallpaperRotation), (v) => store.set('wallpaperRotation', v), 'Change wallpaper'),
    'Rotates through the bundled photos.'));
  renderRotation();

  const el = h('div.section',
    grids,
    h('h3.sec-title', 'Your own'),
    h('div.btn-row', h('button.btn', { type: 'button', onclick: () => fileInput.click() }, icon('upload', 15), 'Upload photo or video'), fileInput),
    field('Or paste a link', h('div.input-row', urlInput, h('button.btn', { type: 'button', onclick: applyUrl }, icon('link', 15), 'Use link'))),
    status,
    rotationWrap,
    field('Dim wallpaper', range({ min: 0, max: 60, step: 5, value: prefs.get('wallpaperDim'), label: 'Dim wallpaper',
      format: (v) => (v ? v + '%' : 'Off'), onInput: (v) => prefs.set('wallpaperDim', v) }),
      'Darkens the photo so text and glass stand out. Over 30% switches to light text.'));
  return { el, cleanup: () => {} };
}

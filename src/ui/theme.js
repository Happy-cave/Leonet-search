// Light / dark text and glass tone. "auto" follows the wallpaper's brightness.
import { prefs } from '../core/settings.js';
import { currentInfo, onWallpaper } from '../wallpapers/wallpaper.js';

function apply() {
  const t = prefs.get('theme');
  const dim = Number(prefs.get('wallpaperDim')) || 0;
  const root = document.documentElement.style;
  const frost = Number(prefs.get('frost'));
  root.setProperty('--k', String((Number.isFinite(frost) ? frost : 50) / 50));
  root.setProperty('--wp-dim', String(dim / 100));
  // A strongly dimmed wallpaper needs light text even if the photo is bright.
  const tone = t === 'auto' ? (dim >= 30 ? 'dark' : currentInfo().tone) : t;
  document.documentElement.dataset.tone = tone;
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', tone);
}

export function initTheme() {
  apply();
  prefs.on('theme', apply);
  prefs.on('frost', apply);
  prefs.on('wallpaperDim', apply);
  onWallpaper(apply);
}

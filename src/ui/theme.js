// Light / dark text and glass tone. "auto" follows the wallpaper's brightness.
import { prefs } from '../core/settings.js';
import { currentInfo, onWallpaper } from '../wallpapers/wallpaper.js';

function apply() {
  const t = prefs.get('theme');
  const tone = t === 'auto' ? currentInfo().tone : t;
  document.documentElement.dataset.tone = tone;
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', tone);
}

export function initTheme() {
  apply();
  prefs.on('theme', apply);
  onWallpaper(apply);
}

// Site icon loaded by the visitor's browser, with a neutral letter tile fallback.
import { h } from '../core/dom.js';
import { prefs } from '../core/settings.js';

export function hostOf(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; }
}

const providers = {
  duckduckgo: (host) => `https://icons.duckduckgo.com/ip3/${host}.ico`,
};

export function siteIcon(link, size = 28) {
  const host = hostOf(link.url);
  const letter = (link.name || host || '?').trim().charAt(0).toUpperCase();
  const tile = h('span.tile', { style: { width: size + 'px', height: size + 'px' } }, h('span.tile-letter', letter));
  const provider = providers[prefs.get('iconService')];
  if (!provider || !host) return tile;
  const img = h('img.tile-img', {
    alt: '', width: size, height: size, loading: 'lazy', decoding: 'async',
    referrerPolicy: 'no-referrer', src: provider(host),
  });
  img.onload = () => {
    // DuckDuckGo returns a tiny placeholder for unknown sites; keep the letter then.
    if (img.naturalWidth > 8) tile.classList.add('has-img');
    else img.remove();
  };
  img.onerror = () => img.remove();
  tile.prepend(img);
  return tile;
}

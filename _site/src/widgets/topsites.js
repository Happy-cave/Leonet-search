// "Most visited": ranks the links you open from this page. Web pages can't read
// your browser history, so this only counts clicks made here.
import { h } from '../core/dom.js';
import { store } from '../core/store.js';
import { prefs } from '../core/settings.js';
import { linkEl } from '../ui/quicklinks.js';
import { hostOf } from '../ui/favicon.js';

export default {
  id: 'topsites',
  name: 'Most visited',
  description: 'Your most-clicked links from this page.',
  sizes: ['s', 'm'],
  defaults: {
    enabled: false, size: 'm',
    options: {},
    pos: { ax: 'left', ay: 'top', x: 32, y: 214 },
  },
  options: [],
  mount(el, ctx) {
    const visits = store.get('visits', {});
    const links = prefs.get('links');
    const known = new Map(links.map((l) => [l.url, l]));
    for (const url of Object.keys(visits)) if (!known.has(url)) known.set(url, { name: hostOf(url), url });
    const ranked = [...known.values()]
      .sort((a, b) => (visits[b.url] || 0) - (visits[a.url] || 0))
      .slice(0, ctx.size === 's' ? 4 : 8);
    el.replaceChildren(h('div.topsites.size-' + ctx.size,
      h('div.w-title', 'Most visited'),
      h('div.ts-grid', ranked.map((l) => linkEl(l, 'ts')))));
    if (ctx.preview) el.querySelectorAll('a').forEach((a) => { a.tabIndex = -1; a.onclick = (e) => e.preventDefault(); });
    return {};
  },
};

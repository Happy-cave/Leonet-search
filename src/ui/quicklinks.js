// The single merged glass box of quick links under the search bar.
import { h } from '../core/dom.js';
import { store } from '../core/store.js';
import { prefs, linkTarget } from '../core/settings.js';
import { siteIcon } from './favicon.js';
import { preconnect } from '../core/preconnect.js';

/** Counts clicks per URL so the "Most visited" widget has something to rank. */
export function recordVisit(url) {
  const v = store.get('visits', {});
  v[url] = (v[url] || 0) + 1;
  store.set('visits', v);
}

export function linkEl(link, cls = 'ql') {
  return h('a.' + cls, {
    href: link.url, target: linkTarget(), rel: 'noopener noreferrer', title: link.name,
    onclick: () => recordVisit(link.url),
    onpointerenter: () => preconnect(link.url),
    onfocus: () => preconnect(link.url),
  }, siteIcon(link, 30), h('span.ql-name', link.name));
}

export function mountQuickLinks(root) {
  const box = h('nav.quicklinks.glass', { 'aria-label': 'Quick links' });
  const render = () => {
    const links = prefs.get('links');
    box.hidden = links.length === 0;
    box.replaceChildren(...links.map((l) => linkEl(l)));
  };
  render();
  prefs.on('links', render);
  prefs.on('iconService', render);
  prefs.on('openLinksInNewTab', render);
  root.append(box);
}

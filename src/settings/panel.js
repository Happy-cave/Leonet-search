// Settings side sheet: General, Wallpaper, Quick links, Widgets, About.
import { config } from '../config.js';
import { h, icon } from '../core/dom.js';
import { store } from '../core/store.js';
import { prefs } from '../core/settings.js';
import { files } from '../core/idb.js';
import { history } from '../search/history.js';
import { openModal } from '../ui/modal.js';
import { toggle, segmented, field } from '../ui/fields.js';
import { wallpaperSection } from './wallpaper-section.js';
import { linksSection } from './links-section.js';
import { aboutSection } from './about-section.js';

const TABS = [
  ['general', 'General'],
  ['wallpaper', 'Wallpaper'],
  ['links', 'Quick links'],
  ['widgets', 'Widgets'],
  ['about', 'About'],
];

function generalSection() {
  const brand = h('input.input', { type: 'text', value: prefs.get('brand'), maxLength: 40, placeholder: config.brand });
  brand.addEventListener('input', () => prefs.set('brand', brand.value.trim() || config.brand));

  const engineSel = h('select.input', { onchange: (e) => prefs.set('engine', e.target.value) },
    Object.entries(config.engines).map(([id, e]) => h('option', { value: id, selected: id === prefs.get('engine') }, e.name)));

  const clearBtn = h('button.btn', { type: 'button', onclick: () => { history.clear(); clearBtn.textContent = 'Cleared'; } }, 'Clear search history');

  return h('div.section',
    field('Name', brand, 'Shown above the search bar and in the tab title.'),
    field('Appearance', segmented([['auto', 'Match wallpaper'], ['light', 'Light'], ['dark', 'Dark']], prefs.get('theme'), (v) => prefs.set('theme', v), 'Appearance')),
    field('Search engine', engineSel, 'Bangs like !gh, !yt, !w and !mdn work with any engine.'),
    h('div.field.field-inline', h('span.field-label', 'Open links and searches in a new tab'),
      toggle(prefs.get('openLinksInNewTab'), (v) => prefs.set('openLinksInNewTab', v), 'Open links in a new tab')),
    field('Site icons', segmented([['duckduckgo', 'Load favicons'], ['none', 'Letters only']], prefs.get('iconService'), (v) => prefs.set('iconService', v), 'Site icons'),
      'Favicons are fetched by your browser from DuckDuckGo’s icon service. “Letters only” makes no requests.'),
    h('div.field.field-inline', h('span.field-label', 'Remember searches for suggestions'),
      toggle(store.get('historyEnabled', true), (v) => store.set('historyEnabled', v), 'Remember searches')),
    h('div.btn-row', clearBtn,
      h('button.btn.btn-danger', { type: 'button', onclick: async () => {
        if (!confirm('Reset everything? This removes your settings, links, notes, history and uploaded wallpaper from this browser.')) return;
        store.clearAll();
        await files.del('wallpaper');
        location.reload();
      } }, 'Reset everything')));
}

function widgetsSection(openEditor) {
  return h('div.section',
    h('p.lead', 'Widgets are glass cards on your home screen: clock, calendar, weather, notes and most-visited links.'),
    h('button.btn.btn-primary', { type: 'button', onclick: openEditor }, icon('grid', 16), 'Open widget editor'),
    h('p.field-hint', 'Tip: the grid button in the bottom-right corner opens the editor too.'));
}

export function openSettings({ openWidgetEditor, tab = 'general' }) {
  const nav = h('nav.tabs', { role: 'tablist', 'aria-label': 'Settings sections' });
  const content = h('div.tab-content', { role: 'tabpanel' });
  let cleanup = () => {};
  const show = (id) => {
    cleanup();
    cleanup = () => {};
    nav.replaceChildren(...TABS.map(([tid, label]) => h('button.tab', {
      type: 'button', role: 'tab', 'aria-selected': String(tid === id), onclick: () => show(tid),
    }, label)));
    let sec;
    if (id === 'general') sec = generalSection();
    else if (id === 'wallpaper') ({ el: sec, cleanup } = wallpaperSection());
    else if (id === 'links') sec = linksSection();
    else if (id === 'widgets') sec = widgetsSection(() => { modal.close(); openWidgetEditor(); });
    else sec = aboutSection();
    content.replaceChildren(sec);
    content.scrollTop = 0;
  };
  const modal = openModal({ title: 'Settings', side: true, className: 'settings', body: [nav, content], onClose: () => cleanup() });
  show(tab);
  return modal;
}

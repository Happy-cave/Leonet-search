// Settings side sheet: General, Search, Wallpaper, Quick links, Widgets, About.
import { config } from '../config.js';
import { h, icon } from '../core/dom.js';
import { store } from '../core/store.js';
import { prefs } from '../core/settings.js';
import { files } from '../core/idb.js';
import { history } from '../search/history.js';
import { openModal } from '../ui/modal.js';
import { toggle, segmented, field, range } from '../ui/fields.js';
import { searchSection } from './search-section.js';
import { exportSettings, importSettings } from './backup.js';
import { wallpaperSection } from './wallpaper-section.js';
import { linksSection } from './links-section.js';
import { aboutSection } from './about-section.js';

const TABS = [
  ['general', 'General'],
  ['search', 'Search'],
  ['wallpaper', 'Wallpaper'],
  ['links', 'Links'],
  ['widgets', 'Widgets'],
  ['about', 'About'],
];

function generalSection() {
  const brand = h('input.input', { type: 'text', value: prefs.get('brand'), maxLength: 40, placeholder: config.brand });
  brand.addEventListener('input', () => prefs.set('brand', brand.value.trim() || config.brand));

  const status = h('p.field-hint', { role: 'status' });
  const importInput = h('input', { type: 'file', accept: 'application/json,.json', hidden: true });
  importInput.addEventListener('change', async () => {
    const f = importInput.files[0];
    if (!f) return;
    try {
      const n = await importSettings(f);
      status.textContent = `Imported ${n} settings. Reloading…`;
      setTimeout(() => location.reload(), 600);
    } catch (e) { status.textContent = e.message; }
  });

  const clearBtn = h('button.btn', { type: 'button', onclick: () => { history.clear(); clearBtn.textContent = 'Cleared'; } }, 'Clear search history');

  return h('div.section',
    field('Name', brand, 'Shown above the search bar and in the tab title.'),
    field('Appearance', segmented([['auto', 'Match wallpaper'], ['light', 'Light'], ['dark', 'Dark']], prefs.get('theme'), (v) => prefs.set('theme', v), 'Appearance')),
    field('Frost', range({ min: 10, max: 100, value: prefs.get('frost'), label: 'Glass strength',
      format: (v) => (v < 35 ? 'Clear' : v < 65 ? 'Light' : 'Frosted'), onInput: (v) => prefs.set('frost', v) }),
      'How milky the glass looks.'),
    h('div.field.field-inline', h('span.field-label', 'Open links and searches in a new tab'),
      toggle(prefs.get('openLinksInNewTab'), (v) => prefs.set('openLinksInNewTab', v), 'Open links in a new tab')),
    field('Site icons', segmented([['duckduckgo', 'Load favicons'], ['none', 'Letters only']], prefs.get('iconService'), (v) => prefs.set('iconService', v), 'Site icons'),
      'Favicons are fetched by your browser from DuckDuckGo’s icon service. “Letters only” makes no requests.'),
    h('div.field.field-inline', h('span.field-label', 'Remember searches for suggestions'),
      toggle(store.get('historyEnabled', true), (v) => store.set('historyEnabled', v), 'Remember searches')),
    h('h3.sec-title', 'Home page'),
    h('div.btn-row', h('button.btn', { type: 'button', onclick: async () => { (await import('../ui/homepage.js')).openHomepageHelp(); } }, icon('link', 15), 'Make it your home page')),
    h('p.field-hint', 'Leonet is a web page, so your browser’s Home button is the one-click way back here from any site.'),
    h('h3.sec-title', 'Backup'),
    h('div.btn-row',
      h('button.btn', { type: 'button', onclick: exportSettings }, icon('download', 15), 'Export settings'),
      h('button.btn', { type: 'button', onclick: () => importInput.click() }, icon('upload', 15), 'Import settings'), importInput),
    h('p.field-hint', 'Saves your settings, links, widgets, notes and history to a .json file you can load in another browser. Uploaded wallpapers aren’t included.'),
    status,
    h('h3.sec-title', 'Data'),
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
    h('p.lead', 'Widgets are glass cards on your home screen: clock, world clock, calendar, countdown, weather, focus timer, notes and most-visited links.'),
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
    else if (id === 'search') sec = searchSection();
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

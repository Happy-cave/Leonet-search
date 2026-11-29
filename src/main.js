// Leonet Search — entry point. Wires the independent modules together.
import { config } from './config.js';
import { h, icon, $ } from './core/dom.js';
import { migrateLegacyKeys, store } from './core/store.js';
import { prefs } from './core/settings.js';
import { initWallpaper, onWallpaper, currentInfo } from './wallpapers/wallpaper.js';
import { initTheme } from './ui/theme.js';
import { mountSearch } from './search/searchbar.js';
import { mountQuickLinks } from './ui/quicklinks.js';
import { mountWidgets } from './widgets/host.js';

migrateLegacyKeys();

// Wallpaper first so the theme knows whether it sits on a light or dark image.
initWallpaper();
initTheme();

// Brand
const brandEl = $('#brand');
const renderBrand = () => {
  const name = prefs.get('brand') || config.brand;
  brandEl.textContent = name;
  document.title = name;
};
renderBrand();
prefs.on('brand', renderBrand);

// Clicking the name is "home": clear the search, close menus, back to the top.
brandEl.addEventListener('click', (e) => {
  if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return; // let new-tab clicks through
  e.preventDefault();
  const input = $('.search-input');
  input.value = '';
  input.dispatchEvent(new Event('input'));
  input.blur();
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  scrollTo({ top: 0, behavior: 'smooth' });
  history.replaceState(null, '', location.pathname);
});

mountSearch($('#search'));
mountQuickLinks($('#links'));
const widgets = mountWidgets($('#widgets'));

// Footer: wallpaper credit + maker + disclaimer
const credit = $('#wp-credit');
const renderCredit = ({ credit: c }) => {
  credit.replaceChildren(c ? h('a', { href: c.source, target: '_blank', rel: 'noopener noreferrer' }, `Photo: ${c.author} · ${c.license}`) : '');
};
renderCredit(currentInfo());
onWallpaper(renderCredit);
$('#made-by').replaceChildren('Made by ', h('a', { href: config.madeByUrl, target: '_blank', rel: 'noopener' }, config.madeBy));
$('#disclaimer').textContent = config.disclaimer;

// Corner buttons. Settings and the widget editor load on first use so they
// don't slow down the first paint.
const editor = async () => {
  const { openWidgetEditor } = await import('./widgets/editor.js');
  openWidgetEditor({ onEditLayout: () => widgets.setEditing(true), isMobile: widgets.isMobile });
};
const settings = async (opts = {}) => {
  const { openSettings } = await import('./settings/panel.js');
  openSettings({ openWidgetEditor: editor, ...opts });
};
$('#corner').append(
  h('button.round-btn.glass', { type: 'button', 'aria-label': 'Edit widgets', title: 'Widgets', onclick: editor }, icon('grid', 19)),
  h('button.round-btn.glass', { type: 'button', 'aria-label': 'Settings', title: 'Settings', onclick: () => settings() }, icon('cog', 19)),
);
// One-time tip: the way back here from anywhere is the browser's Home button.
const homeHelp = async () => (await import('./ui/homepage.js')).openHomepageHelp();
if (!store.get('homeTipDismissed', false)) {
  const dismiss = () => { store.set('homeTipDismissed', true); tip.remove(); };
  const tip = h('div.home-tip.glass', { role: 'note' },
    h('span', 'Make this your home page to get back here in one click.'),
    h('button.tip-btn', { type: 'button', onclick: () => { dismiss(); homeHelp(); } }, 'Show me'),
    h('button.tip-close', { type: 'button', 'aria-label': 'Dismiss tip', onclick: dismiss }, icon('close', 14)));
  document.body.append(tip);
}

// "?" shows the keyboard shortcuts.
document.addEventListener('keydown', async (e) => {
  if (e.key !== '?' || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
  if (document.body.classList.contains('modal-open') || document.body.classList.contains('layout-edit')) return;
  e.preventDefault();
  (await import('./ui/shortcuts.js')).openShortcuts();
});

// Warm the lazy modules once the page is idle.
// A failed warm-up is harmless: the buttons simply load them again when clicked.
(window.requestIdleCallback || setTimeout)(() => {
  import('./settings/panel.js').catch(() => {});
  import('./widgets/editor.js').catch(() => {});
}, { timeout: 4000 });

document.documentElement.classList.add('ready');
performance.mark('leonet:ready'); // search box is usable — see README → Performance

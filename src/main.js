// Leonet Search — entry point. Wires the independent modules together.
import { config } from './config.js';
import { h, icon, $ } from './core/dom.js';
import { migrateLegacyKeys } from './core/store.js';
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

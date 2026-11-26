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
import { openWidgetEditor } from './widgets/editor.js';
import { openSettings } from './settings/panel.js';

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

// Corner buttons
const editor = () => openWidgetEditor({ onEditLayout: () => widgets.setEditing(true), isMobile: widgets.isMobile });
$('#corner').append(
  h('button.round-btn.glass', { type: 'button', 'aria-label': 'Edit widgets', title: 'Widgets', onclick: editor }, icon('grid', 19)),
  h('button.round-btn.glass', { type: 'button', 'aria-label': 'Settings', title: 'Settings', onclick: () => openSettings({ openWidgetEditor: editor }) }, icon('cog', 19)),
);

document.documentElement.classList.add('ready');

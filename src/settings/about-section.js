import { config } from '../config.js';
import { h } from '../core/dom.js';
import { store } from '../core/store.js';
import { prefs } from '../core/settings.js';
import { photos, videos } from '../wallpapers/presets.js';

const a = (href, text) => h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, text);

export function aboutSection() {
  const credits = [...photos, ...videos].map((p) => h('li',
    h('span', p.name), ' — ', a(p.source, p.author), ' · ', a(p.license.url, p.license.name)));

  return h('div.section.about',
    h('h3.sec-title', prefs.get('brand')),
    h('p', 'Made by ', a(config.madeByUrl, config.madeBy), '. Open source under the ', a(config.repoUrl + '/blob/main/LICENSE', 'MIT licence'), '.'),
    h('p.field-hint', config.disclaimer, ' Third-party names and logos belong to their owners.'),

    h('h3.sec-title', 'Wallpaper credits'),
    h('ul.credits', credits),
    h('p.field-hint', 'All bundled photos and video are CC0 (public domain) via Wikimedia Commons. Animated scenes are original. Credit is given as thanks, not because it is required.'),

    h('h3.sec-title', 'Services'),
    h('ul.credits',
      h('li', 'Weather data by ', a('https://open-meteo.com/', 'Open-Meteo.com'), ', licensed ', a('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0'), '. Only used when the weather widget is on.'),
      h('li', 'Site icons from ', a('https://duckduckgo.com/', 'DuckDuckGo'), '’s icon service, loaded by your browser. Turn off under General → Site icons.')),

    h('h3.sec-title', 'Privacy'),
    h('p', 'No analytics, no tracking, no accounts. Everything is saved in this browser only:'),
    h('ul.credits.mono', store.keys().sort().map((k) => h('li', k))),
    h('p.field-hint', 'Uploaded wallpapers are kept in this browser’s IndexedDB. Your location is only requested when the weather widget uses “my location”; it is rounded to about 1 km and sent only to Open-Meteo.'),
    h('p', a(config.repoUrl, 'Source code on GitHub')));
}

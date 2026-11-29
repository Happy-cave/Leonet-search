# Leonet Search

**A calm, open-source start page with see-through glass, real-photo wallpapers and Apple-style widgets.**
No build step, no dependencies, no tracking — just open `index.html`.

[![MIT licence](https://img.shields.io/badge/licence-MIT-1c1c1e)](LICENSE)
[![No dependencies](https://img.shields.io/badge/dependencies-0-1c1c1e)](#)
[![Vanilla JS](https://img.shields.io/badge/vanilla-ES%20modules-1c1c1e)](src/)
[![Deploy](https://github.com/Happy-cave/Leonet-search/actions/workflows/pages.yml/badge.svg)](https://github.com/Happy-cave/Leonet-search/actions/workflows/pages.yml)
[![Stars](https://img.shields.io/github/stars/Happy-cave/Leonet-search?style=flat&color=1c1c1e)](https://github.com/Happy-cave/Leonet-search/stargazers)

**[Live demo →](https://happy-cave.github.io/Leonet-search/)** <!-- TODO: confirm once GitHub Pages is enabled -->

![Leonet Search on a bright lake wallpaper](docs/screenshot.jpg)

<table>
  <tr>
    <td><img src="docs/screenshot-dark.jpg" alt="Leonet Search on a night wallpaper"></td>
    <td><img src="docs/widget-editor.jpg" alt="The widget editor"></td>
  </tr>
  <tr>
    <td><img src="docs/widgets.jpg" alt="World clock, countdown and focus timer widgets"></td>
    <td><img src="docs/search.jpg" alt="Quick maths in the search suggestions"></td>
  </tr>
  <tr>
    <td><img src="docs/settings.jpg" alt="Wallpaper picker in Settings"></td>
    <td align="center"><img src="docs/mobile.jpg" alt="Leonet Search on a phone" width="220"></td>
  </tr>
</table>

## Features

- **Glass, done quietly.** Light blur, white tint, a thin white edge and a soft grey outline. Text switches between dark and light to suit the wallpaper.
- **Search that gets out of the way.** Switch between Google, DuckDuckGo, Bing, Brave, Startpage and Ecosia, or **add your own engine**. Use bangs like `!gh`, `!yt`, `!w`, `!mdn`, `!npm` and `!so` at either end of the query, or **make your own** (`!r` → Reddit). Type a URL to go straight there. Press `/` from anywhere to focus the box.
- **Smart suggestions.** As you type you see:
  - **Quick maths:** `12*4+sqrt(16)` shows `= 52`. Enter copies it, Tab puts it in the box.
  - **Your quick links:** typing `wik` offers Wikipedia.
  - **Bang previews**, such as "Search GitHub for “react hooks”".
  - **Recent searches**, kept on this device only. Remove one with ✕ or <kbd>Shift</kbd>+<kbd>Delete</kbd>, or turn history off.
- **Keyboard first.**
  - <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>Enter</kbd> searches in a new tab.
  - <kbd>Alt</kbd>+<kbd>1</kbd>–<kbd>9</kbd> opens a quick link.
  - <kbd>?</kbd> lists every shortcut.
- **Fast.**
  - Modules load in parallel, and Settings and the widget editor load only when opened.
  - Widgets load only when they're switched on.
  - The connection to your search engine opens while you type (you can turn this off). See [Performance](#performance).
- **Quick links** in one glass box. Site icons load in your browser and fall back to a letter tile.
  - **Pin a site** with the **+** tile, by typing its address in the search box and choosing *Pin*, or by dropping a link from another tab or your bookmarks bar onto the box.
  - **Right-click** a link (long-press on phones) to open it in a new tab, edit it, move it or unpin it. Unpinning can be undone.
  - **Drag** links to reorder them. Settings → Links shows the full list.
- **Getting back home.** Click the name to reset the page. Because Leonet is a web page, the one-click way back from any site is your browser's Home button: the page offers once to show you how to set that up, with steps for your browser, and the option is also in Settings → General.
- **Wallpapers:**
  - 10 CC0 photos, each credited in the UI.
  - A looping video.
  - 3 canvas scenes: drifting clouds, soft rain and a night sky.
  - Your own photo or video (upload or paste a link).
  - Optional rotation, either daily or on every new tab.
  - Animations pause when the tab is hidden and stay still if you prefer reduced motion.
- **Widgets:** clock, world clock, calendar, countdown, weather, focus timer (Pomodoro, with a soft chime), notes/to-do and most visited. They come in small, medium and large sizes.
- **Widget editor** (the grid button, bottom right):
  - Turn each widget on or off, open its settings (cog) and see a live preview.
  - In layout mode, drag widgets into place with snap-to-grid, move them with the arrow keys, or reset everything.
- **Your name on it.** Rename the page in Settings. Choose light, dark or "match wallpaper" appearance, a **Frost** slider for the glass and a **Dim** slider for the wallpaper.
- **Backup.** Export all your settings, links, widgets and notes to a `.json` file, and import them in another browser.
- **Works on phones.** Widgets stack under the search box.

## Run it

It's static files, served over HTTP so ES modules can load:

```bash
git clone https://github.com/Happy-cave/Leonet-search.git
cd Leonet-search
python3 -m http.server 8000
# open http://localhost:8000
```

Any static server works (`npx serve`, nginx, GitHub Pages, Netlify…).

**Windows:** double-click `Start Leonet Search.bat`. It serves the page on <http://localhost:8780> and opens it. `Stop Leonet Search.bat` shuts the server down cleanly.

### Use it as your new-tab page
Leonet Search is a web page, not an extension. Deploy it (or run it locally), then set its URL as your browser's home page / start page. To use it as the *new-tab* page, use a small "custom new tab URL" extension of your choice.

### Deploy to GitHub Pages
The workflow in [.github/workflows/pages.yml](.github/workflows/pages.yml) runs the tests and publishes the site on every push to `main`. One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Customise

| What | Where |
|---|---|
| Name, footer credit, repo link, disclaimer | [`src/config.js`](src/config.js) (`brand`, `madeBy`, `madeByUrl`, `disclaimer`) |
| Default engine, engines, bangs | `src/config.js` (`engine`, `engines`, `bangs`) — `%s` is replaced by the query. Visitors can add their own in Settings → Search |
| Connection warm-up default | `src/config.js` (`warmConnections`) |
| Default quick links | `src/config.js` (`links`) |
| Favicon service | `src/config.js` (`iconService: 'duckduckgo' \| 'none'`) |
| Default wallpaper / rotation | `src/config.js` (`wallpaper`, `wallpaperRotation`) |
| Colours, glass strength, widget size | [`src/styles/tokens.css`](src/styles/tokens.css) (`--blur`, `--glass-bg`, `--u`…) |
| Add a wallpaper | drop a file in `assets/wallpapers/`, add it to [`src/wallpapers/presets.js`](src/wallpapers/presets.js) and to [CREDITS.md](CREDITS.md) |

Visitors' own changes (from Settings) are saved in their browser and override these defaults.

### Write a widget

A widget is one file. Create `src/widgets/hello.js`:

```js
import { h } from '../core/dom.js';

export default {
  id: 'hello',
  name: 'Hello',
  description: 'Says hello.',
  sizes: ['s', 'm'],
  defaults: { enabled: true, size: 's', options: { who: 'world' }, pos: { ax: 'left', ay: 'top', x: 32, y: 32 } },
  options: [{ key: 'who', label: 'Greet', type: 'text' }],
  mount(el, ctx) {
    el.append(h('div.w-title', `Hello, ${ctx.options.who}!`));
    return { destroy() {} }; // clear timers here
  },
};
```

Then add one line to `LOADERS` in [`src/widgets/registry.js`](src/widgets/registry.js) (and its id to `DEFAULT_ON` if it should be on for new visitors). It only loads when switched on. It shows up in the widget editor, gets a settings cog built from `options`, and can be dragged around. `ctx.preview` is `true` inside the editor, so show sample data there and don't make network requests. `ctx.data.get/set` give you per-widget storage.

### Project layout

```
index.html
src/
  config.js            defaults you'll want to change
  main.js              wires the modules together
  core/                storage, DOM helpers, IndexedDB, prefs
  search/              search bar, bangs + URL parsing, history
  wallpapers/          presets, renderer, motion rules, animated/ scenes
  widgets/             registry, state, host (layout), editor, one file per widget
  settings/            settings panel sections
  ui/                  modal, form fields, quick links, favicons, theme
  styles/              tokens, glass, search, widgets, overlays
assets/                wallpapers, video, icon
tools/                 fetch_wallpapers.py, screenshots.py (Playwright)
tests/                 node --test
```

## Performance

Measured in headless Chromium with network throttling (via the Chrome DevTools Protocol) against a local server. Each figure is the median of 5 cold loads, comparing the first release with this one:

| Network | Search box ready, before → after | Wallpaper loaded, before → after |
|---|---|---|
| 150 ms latency | 1560 → **1181 ms** | 336 → 510 ms |
| 1.6 Mbps, 100 ms latency | 1707 → **1366 ms** | 3071 → 3174 ms |

What changed:
- The startup modules are preloaded in parallel. `node tools/preload.mjs` keeps the list in `index.html` up to date, and a test fails if it drifts.
- Settings, the widget editor and any widget that is switched off are loaded on demand.
- Your own saved wallpaper (not always the default one) is fetched first, at high priority.
- Optionally, the page opens the connection to your search engine or a quick link early. That skips the DNS, TCP and TLS setup when you press Enter.

The app sets a `leonet:ready` performance mark when the search box is usable, so you can measure your own deployment in DevTools → Performance.

## Privacy

- **No analytics, no tracking, no cookies, no accounts.** Leonet Search has no server of its own.
- **Saved in your browser only:**
  - In `localStorage`, under keys prefixed `leonet-search:`:
    - settings (name, theme, engine, links, icon mode)
    - wallpaper choice and rotation
    - search history (can be turned off)
    - link click counts for "Most visited"
    - widget layout and options
    - notes and to-dos
    - the cached forecast and the city you picked
    - the focus timer's state, plus your custom engines and bangs
  - In IndexedDB: an uploaded wallpaper. **Settings → General → Reset everything** wipes all of it.
- **Network requests the page makes:**
  - **Site icons:** your browser asks `icons.duckduckgo.com` for the icon of each quick-link domain, sent without a referrer. Choose *Letters only* to turn this off.
  - **Weather** (only when you turn the widget on): your browser asks for location permission. Coordinates are rounded to about 1 km and sent only to Open-Meteo, together with the city you type if you pick one. Nothing is requested while the widget is off.
  - **Searches** go straight to the engine or site you chose, the same as typing them there.
  - **Connection warm-up** (Settings → Search → *Load results faster*, on by default): when you click the search box, your browser opens a connection to your chosen engine; when you point at a quick link, to that site. No data is sent over it until you search or click, but the site can see that a connection was opened. Turn it off to avoid this.
  - **Export settings** creates a file on your own device. Nothing is uploaded.
  - **Wallpaper links** you paste are loaded from that address.
  - **The host:** whoever serves the page (for example GitHub Pages) may keep standard server logs.

## Notice

Leonet Search is an **independent project**. It is **not affiliated with, sponsored by or endorsed by Google** or any other company whose services it links to. Google, YouTube, GitHub, DuckDuckGo, Bing, Brave, Startpage, Ecosia, Reddit, Wikipedia, MDN, Hacker News, Stack Overflow and all other third-party names and logos are trademarks of their respective owners. They are used only to identify those services. Site icons are fetched from the sites' own favicons through DuckDuckGo's icon service and are not part of this project. See [NOTICE](NOTICE), [CREDITS.md](CREDITS.md) and [LEGAL_CHECK.md](LEGAL_CHECK.md).

Weather data by [Open-Meteo.com](https://open-meteo.com/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Open-Meteo's free API is for **non-commercial use**. If you run a commercial deployment (ads, subscriptions), get an Open-Meteo API plan and set `weather.forecastApi` in `src/config.js`.

## Roadmap

- [x] Import/export settings as a JSON file
- [x] World clock, countdown and focus timer widgets
- [x] Custom engines and bangs in Settings
- [x] Quick maths and quick-link matches in suggestions
- [x] Glass strength (Frost) and wallpaper dimming
- [ ] Optional search suggestions from the chosen engine (opt-in; needs a privacy and terms review)
- [ ] More widgets: RSS headlines (needs a CORS-friendly, terms-checked source), habit tracker
- [ ] Drag to reorder quick links
- [ ] Per-widget glass strength

### Good first issues

1. **Add a bang.** Add `!r` (Reddit) and `!maps` (OpenStreetMap) to `config.bangs`, with a unit test in `tests/query.test.mjs`.
2. **Unit conversion in quick maths.** Teach `src/search/calc.js` simple conversions like `5 km in miles` or `20 c in f`, with tests in `tests/calc.test.mjs`.
3. **Countdown repeats yearly.** Add a "Repeat every year" option to `src/widgets/countdown.js` for birthdays.
4. **Translate the UI.** Pull the strings out of `src/settings/*.js` into one `src/i18n/en.js` file as a first step.
5. **"Copy wallpaper credit" button** in Settings → About.

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). In short:

1. Fork, then run `python3 -m http.server` and open the page.
2. Keep it dependency-free and keep modules small. A new widget is one file plus one line in the registry.
3. Run `node --test` and, if you have Playwright, `python tools/screenshots.py` to check bright and dark wallpapers, mobile width and the console.
4. Any new image, video, font or icon must have a licence that allows redistribution. Add it to `CREDITS.md`.
5. Open a PR with a screenshot.

## Licence

[MIT](LICENSE) © 2026 Imbellish. Bundled photos and video are CC0 (public domain); see [CREDITS.md](CREDITS.md).

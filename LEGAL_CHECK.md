# Legal check

**Date:** 26 November 2026, updated 27 November 2026 · **Scope:** everything in this repository as of this commit.

> **I am not a lawyer, and this is not legal advice.** This is a careful checklist written
> while building the project. It records what was checked, the source each conclusion rests
> on, and the points that a human (ideally someone qualified) should confirm. Licence pages
> and service terms change, so re-check them before relying on them.

Legend: **PASS** = checked, no problem found · **NEEDS ATTENTION** = probably fine, but a
person should confirm or decide · **FAIL** = a problem (every FAIL found has been fixed;
see "Fixed during the audit").

---

## 1. Photos, video and animations

CC0 1.0 (<https://creativecommons.org/publicdomain/zero/1.0/legalcode>): the affirmer waives
"all of his or her Copyright and Related Rights" in the work "to the fullest extent
permitted" by law. Redistribution and modification are allowed, commercially and otherwise.
**No attribution is required**; we credit anyway (CREDITS.md, Settings → Wallpaper,
Settings → About, and the photo credit in the footer). CC0 does **not** cover trademark,
patent or personality/privacy rights.

| Item | Result | Source and basis |
|---|---|---|
| `lake-clouds.jpg`, Ales Krivec | **PASS** (see note A) | [Commons](https://commons.wikimedia.org/wiki/File:Clouds_mirrored_in_a_mountain_lake_(Unsplash).jpg): `{{Unsplash}}` tag (CC0). The page links a Wayback copy of the Unsplash page from **2016-04-15**, before Unsplash replaced CC0 in 2017. It is not in Commons' "Images from Unsplash (review needed)" category. |
| `kawaguchi-lake.jpg`, DimiTalen | **PASS** | [Commons](https://commons.wikimedia.org/wiki/File:Kawaguchiko_rowing_center_jetties_on_Lake_Kawaguchi,_with_Mount_Setto_in_the_background,_Fujikawaguchiko,_2016.jpg): own work, `{{self\|cc-zero}}`, Quality Image |
| `alpine-peaks.jpg`, Jörg Braukmann | **PASS** | [Commons](https://commons.wikimedia.org/wiki/File:Wetterspitzen_(Stubaier_Alpen).jpg): own work, `{{self\|cc-zero}}`, Quality Image |
| `griheza-beach.jpg`, Jebulon | **PASS** | [Commons](https://commons.wikimedia.org/wiki/File:Beach_Griheza,_Giannitsi,_Euboea,_Greece.jpg): own work, `{{self\|cc-zero}}`, Quality Image |
| `gobi-dunes.jpg`, Bernard Gagnon | **PASS** | [Commons](https://commons.wikimedia.org/wiki/File:Khongoryn_Els_03.jpg): own work, `{{self\|cc-zero}}`, Quality Image |
| `snow-valley.jpg`, DimiTalen | **PASS** | [Commons](https://commons.wikimedia.org/wiki/File:Vernette_valley_and_Col_du_Glandon,_Saint-Colomban-des-Villards,_2023.jpg): own work, `{{self\|cc-zero}}`, Quality Image |
| `snowy-ridge.jpg`, Dhx1 | **PASS** | [Commons](https://commons.wikimedia.org/wiki/File:Main_Range_Track,_Kosciuszko_National_Park_35.jpg): own work, `{{self\|cc-zero}}`, Quality Image |
| `baltic-sunset.jpg`, W.carter | **PASS** | [Commons](https://commons.wikimedia.org/wiki/File:Sunset_over_Trommekilen_from_Norrkila_6.jpg): own work, `{{self\|cc-zero}}` |
| `moonlit-lake.jpg`, Wilfredor | **PASS** | [Commons](https://commons.wikimedia.org/wiki/File:Lac_Delage_at_night,_Quebec,_Canada.jpg): own work, `{{self\|cc-zero}}`, Quality Image |
| `fjord-stars.jpg`, W.carter | **PASS** | [Commons](https://commons.wikimedia.org/wiki/File:Stars_and_Milky_Way_over_Åbyfjorden_1.jpg): own work, `{{self\|cc-zero}}` |
| `ocean-waves.mp4/.webm/-poster.jpg/-thumb.webp`, Mostafameraji | **PASS** | [Commons](https://commons.wikimedia.org/wiki/File:Ocean_surface_waves_06.ogv): own work, `{{self\|cc-zero}}`. Our files are re-encodes and stills of it, which CC0 allows. |
| Canvas scenes (clouds, rain, stars) | **PASS** | Original code in `src/wallpapers/animated/`, MIT. "Soft rain" draws over `snowy-ridge.jpg` (CC0, above). |
| People, brands and property in the photos | **NEEDS ATTENTION** (low) | I saw no identifiable people or prominent logos in the 10 photos and the video at screenshot size. `baltic-sunset` shows an industrial skyline and `kawaguchi-lake` shows rowing jetties; neither shows a trademark that I could see. Worth a glance at full size. |

**Note A:** `lake-clouds` is the only photo not uploaded by its own photographer. Its CC0
status rests on Commons' record and the 2016 archive. If you want zero ambiguity, swap it for
another own-work image and change `wallpaper.id` in `src/config.js`.

**Removed (unclear licence):** seven Unsplash-sourced photos I first downloaded ("Snow covered
mountains with reflection", "Evergreen forest wreathed in fog", "Ocean and waves", "Desert
Dunes", "Lake Garda at Night", "A mountain under the stars", "Stars Great Smoky Mountains").
Six are in Commons' *"Images from Unsplash (review needed)"* category. The seventh was only
archived after Unsplash's licence change. They were deleted, and git history was rewritten
before any push, so they are not in any commit.

## 2. Fonts, icons and code

| Item | Result | Source and basis |
|---|---|---|
| Fonts | **PASS** | None bundled. CSS asks for system fonts (`-apple-system`, `Segoe UI`, `Roboto`…) already installed on the visitor's device. Nothing is downloaded or redistributed. |
| UI icons (`src/core/dom.js`), weather glyphs (`src/widgets/weather.js`), `assets/icon.svg` | **PASS** | Drawn for this project as simple SVG paths. Not copied from an icon set. MIT. |
| Focus-timer chime | **PASS** | Generated live with the Web Audio API (two sine tones, `src/widgets/timer.js`). No audio file is bundled. |
| Site favicons next to quick links | **PASS** (see §3) | Not in the repo. Loaded at runtime by the visitor's browser. |
| Copied or adapted code | **PASS** | None. All code was written for this project. No runtime or build dependencies (no `package.json`). |
| Dev-only tools | **PASS** | `tools/*.py` use Pillow (MIT-CMU/HPND) and Playwright (Apache-2.0). They are installed by the developer, not shipped. The GitHub Actions used in CI (`actions/*`, MIT) are not distributed. |
| README badges | **PASS** | shields.io images are displayed on GitHub only, not by the site. |

## 3. Third-party services

| Item | Result | Source and basis |
|---|---|---|
| Open-Meteo: licence and attribution | **PASS** | <https://open-meteo.com/en/licence>: data is CC BY 4.0, and you "must include a link next to any location Open-Meteo data are displayed". The example text is "Weather data by Open-Meteo.com". The weather widget shows that link (medium size: the full phrase; small size: "Open-Meteo.com"), and it is also in Settings → About, README, NOTICE and CREDITS. |
| Open-Meteo: free tier is non-commercial | **NEEDS ATTENTION** | <https://open-meteo.com/en/terms>: "You may only use the free API services for non-commercial purposes", with limits of 10,000 calls/day, 5,000/hour and 600/minute, applied "by IP addresses and application". Commercial examples given: sites with "subscriptions or display advertisements". This project has neither. Requests come from each visitor's browser, and forecasts are cached for 30 minutes. **Keep the project free of ads and subscriptions.** Anyone who deploys it commercially must buy an API plan and set `weather.forecastApi`. The README says this. |
| Open-Meteo: upstream data sources | **NEEDS ATTENTION** (low) | The licence page lists national weather services, some under their own terms (for example, UK Met Office CC BY-SA). Open-Meteo asks API users only for the link above. I treated that as sufficient, but did not verify each upstream licence. |
| DuckDuckGo icon service (`icons.duckduckgo.com/ip3/<domain>.ico`) | **NEEDS ATTENTION** | Neither <https://duckduckgo.com/terms> nor the Acceptable Use Policy (<https://duckduckgo.com/acceptable-use>) mentions the icon service. The AUP forbids users to "frame, inline link, or similarly display any portion of the services within another service". Arguably, loading favicons from it could fall under that clause, and nothing published explicitly permits it. **Mitigations already in place:** visitors can pick *Letters only* (Settings → General), and forks can set `iconService: 'none'` in `src/config.js`. **Decide:** keep it, switch the default to letters only, or load each site's own `/favicon.ico` instead. |
| Search engines and linked sites | **PASS** | The page only builds normal links/GET URLs to each engine's public search page (`config.engines`, `config.bangs`), exactly as a bookmark would. No scraping, no API, no framing. |
| GitHub Pages hosting | **PASS** | A static, non-commercial project page, which is the intended use of Pages. GitHub may keep server logs (stated in README → Privacy). |

## 4. Brand names and logos

| Item | Result | Source and basis |
|---|---|---|
| No Google logo, wordmark or look-alike | **PASS** | `grep -ri google index.html src assets` finds only the engine entry `{ name: 'Google', url: … }` (plain text) and the disclaimer. There are no Google images, multicolour lettering, Google fonts or Google-style layout. The page has its own name, icon and glass design. |
| Nothing implies endorsement | **PASS** | The footer on every page shows "Made by Imbellish · Independent project. Not affiliated with or endorsed by Google or any other third-party brand." The same text is in Settings → About, README → Notice and NOTICE. The old README line ("…features to googles search engine") was replaced. |
| Does not look like an official Google page | **PASS** | Title, `<meta description>`, favicon and heading all say "Leonet Search". The engine switcher shows names as plain text, without logos. The placeholder is neutral ("Search or type a URL"). |
| Third-party names (YouTube, GitHub, Reddit…) | **PASS** | Used only to label links (nominative use). NOTICE and README state that they belong to their owners. |
| Third-party favicons shown on quick links | **NEEDS ATTENTION** (low) | These are site logos, shown at icon size as link targets, the way every browser shows them. They are not used as our branding and are not stored in the repo. See also the DuckDuckGo item in §3. |
| The name "Leonet Search" | **NEEDS ATTENTION** | **Not checked.** I did not search trademark registers. Before promoting the project, search the names "Leonet" and "Leonet Search" in [WIPO Global Brand Database](https://branddb.wipo.int/), [EUIPO](https://euipo.europa.eu/eSearch/), [UKIPO](https://trademarks.ipo.gov.uk/) and [USPTO](https://tmsearch.uspto.gov/) for software or search services. |

## 5. Privacy

| Item | Result | Source and basis |
|---|---|---|
| No analytics or tracking | **PASS** | `grep` for analytics, gtag, tag manager, beacon, cookies and similar finds nothing. No cookies are set. There are no third-party scripts, and no `<script>` loads from another origin. |
| What is stored locally | **PASS** | `localStorage`, all keys prefixed `leonet-search:`: `pref.*` (brand, theme, engine, openLinksInNewTab, iconService, links), `wallpaper`, `wallpaperRotation`, `lastRotated`, `history`, `historyEnabled`, `visits`, `widgets`, `layoutSnap`, `w.notes.todos`, `w.notes.note`, `w.weather.cache` (forecast plus rounded coordinates), `w.weather.city`, `w.timer.state`, `homeTipDismissed`. New prefs: `pref.warmConnections`, `pref.customEngines`, `pref.customBangs`, `pref.frost`, `pref.wallpaperDim`. IndexedDB `leonet-search` → `files/wallpaper` (uploaded file). The live key list is shown in Settings → About, and Settings → General → *Reset everything* clears all of it. |
| Geolocation only when the weather widget is on | **PASS** | `navigator.geolocation` is called in one place (`src/widgets/weather.js`), only when the widget is mounted on the home screen (not in editor previews) with "Use my location". The widget is **off by default**. Tested: a default page load makes no geolocation request. |
| Location sent only to Open-Meteo | **PASS** | Coordinates are rounded to 2 decimals (about 1 km) and sent only to `api.open-meteo.com`. A typed city name goes only to `geocoding-api.open-meteo.com`. Requests use `referrerPolicy: 'no-referrer'` and `credentials: 'omit'`. |
| Other requests disclosed | **PASS** | README → Privacy lists the favicon requests to DuckDuckGo (domains of your quick links, no referrer), search destinations, pasted wallpaper URLs and host logs. |
| Connection warm-up (preconnect) | **PASS** (disclosed, opt-out) | On by default. When the search box is focused, the browser opens a connection to the chosen engine; when a quick link is hovered or focused, to that site (`src/core/preconnect.js`). No query or page data is sent, but the site sees the visitor's IP and that a connection was opened. Never done for addresses being typed. Disclosed in README → Privacy and next to the toggle in Settings → Search. **Optional:** default it to off if you prefer zero contact before a search. |
| Settings export / import | **PASS** | Export builds a `.json` file in the browser and downloads it locally; nothing is uploaded. Import accepts only a file with `"app": "leonet-search"`, drops keys with unexpected characters, and only writes this app's own `leonet-search:` keys (`src/settings/backup.js`, tests in `tests/backup.test.mjs`). |
| Custom engines and bangs | **PASS** | Only `http(s)` URLs containing `%s` are accepted (no `javascript:` URLs). They're stored locally. |
| README has a Privacy section | **PASS** | See README → Privacy. |

## 6. Licence files

| Item | Result | Basis |
|---|---|---|
| `LICENSE` | **PASS** | Standard MIT text, "Copyright (c) 2026 Imbellish". It previously said "Embellish", which is fixed. |
| `NOTICE` | **PASS** | Copyright line, independence/no-endorsement statement, trademarks belong to owners, CC0 media note, Open-Meteo CC BY 4.0 attribution. |
| `CREDITS.md` | **PASS** | Every bundled photo and video, with photographer, source link and licence. States that the icons are original, no fonts are bundled, the services used, and that there is no third-party code. |
| Consistency | **PASS** | The name "Imbellish" matches in LICENSE, NOTICE, README, `src/config.js` (`madeBy`) and the footer. Credits match across CREDITS.md, `src/wallpapers/presets.js` (Settings UI) and `tools/fetch_wallpapers.py`. The GitHub Pages workflow ships LICENSE, NOTICE and CREDITS.md with the site. |

---

## Fixed during the audit

1. **FAIL → fixed:** 7 photos with unconfirmed CC0 status were removed and purged from git history (§1).
2. **FAIL → fixed:** LICENSE holder was "Embellish". It is now "Imbellish".
3. **FAIL → fixed:** the old README implied the project was built on Google's search engine. It was rewritten.
4. Improved: the small weather card's credit now reads "Open-Meteo.com", not "Open-Meteo".
5. Improved: weather requests no longer send a referrer or credentials.

## Left for you to confirm

1. **DuckDuckGo favicons:** keep, switch the default to *Letters only*, or change the icon source (§3).
2. **Trademark search** for "Leonet" / "Leonet Search" (§4).
3. **Stay non-commercial** while using Open-Meteo's free API, or buy a plan (§3).
4. Optional: swap `lake-clouds.jpg` for an own-work photo if you want every image to have first-hand provenance (§1, note A).
5. Optional: look over the photos at full size for people, logos or private property (§1).
6. Optional: decide whether connection warm-up should default to off (§5).

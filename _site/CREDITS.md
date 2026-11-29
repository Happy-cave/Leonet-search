# Credits

Everything bundled in this repository is either original work released under the
project's [MIT licence](LICENSE), or public-domain (CC0) media listed below.
Credit for CC0 works is given as thanks; CC0 does not require it.

## Photos — `assets/wallpapers/`

All from Wikimedia Commons, licensed **CC0 1.0 Universal Public Domain Dedication**
(<https://creativecommons.org/publicdomain/zero/1.0/>). Files were resized to 1920 px
wide (JPG) with 480 px WebP thumbnails by [`tools/fetch_wallpapers.py`](tools/fetch_wallpapers.py).

| File | Title on Commons | Photographer | Provenance | Source |
|---|---|---|---|---|
| `lake-clouds.jpg` | Clouds mirrored in a mountain lake (Unsplash) | Ales Krivec | Unsplash upload, archived 2016 (CC0 era) | [Commons](https://commons.wikimedia.org/wiki/File:Clouds_mirrored_in_a_mountain_lake_(Unsplash).jpg) |
| `kawaguchi-lake.jpg` | Kawaguchiko rowing center jetties on Lake Kawaguchi… (2016) | DimiTalen | own work | [Commons](https://commons.wikimedia.org/wiki/File:Kawaguchiko_rowing_center_jetties_on_Lake_Kawaguchi,_with_Mount_Setto_in_the_background,_Fujikawaguchiko,_2016.jpg) |
| `alpine-peaks.jpg` | Wetterspitzen (Stubaier Alpen) | Jörg Braukmann | own work | [Commons](https://commons.wikimedia.org/wiki/File:Wetterspitzen_(Stubaier_Alpen).jpg) |
| `griheza-beach.jpg` | Beach Griheza, Giannitsi, Euboea, Greece | Jebulon | own work | [Commons](https://commons.wikimedia.org/wiki/File:Beach_Griheza,_Giannitsi,_Euboea,_Greece.jpg) |
| `gobi-dunes.jpg` | Khongoryn Els 03 | Bernard Gagnon | own work | [Commons](https://commons.wikimedia.org/wiki/File:Khongoryn_Els_03.jpg) |
| `snow-valley.jpg` | Vernette valley and Col du Glandon… 2023 | DimiTalen | own work | [Commons](https://commons.wikimedia.org/wiki/File:Vernette_valley_and_Col_du_Glandon,_Saint-Colomban-des-Villards,_2023.jpg) |
| `snowy-ridge.jpg` | Main Range Track, Kosciuszko National Park 35 | Dhx1 | own work | [Commons](https://commons.wikimedia.org/wiki/File:Main_Range_Track,_Kosciuszko_National_Park_35.jpg) |
| `baltic-sunset.jpg` | Sunset over Trommekilen from Norrkila 6 | W.carter | own work | [Commons](https://commons.wikimedia.org/wiki/File:Sunset_over_Trommekilen_from_Norrkila_6.jpg) |
| `moonlit-lake.jpg` | Lac Delage at night, Quebec, Canada | Wilfredor | own work | [Commons](https://commons.wikimedia.org/wiki/File:Lac_Delage_at_night,_Quebec,_Canada.jpg) |
| `fjord-stars.jpg` | Stars and Milky Way over Åbyfjorden 1 | W.carter | own work | [Commons](https://commons.wikimedia.org/wiki/File:Stars_and_Milky_Way_over_Åbyfjorden_1.jpg) |

Nine of the ten are the photographers' own uploads, released with `{{self|cc-zero}}`.
`lake-clouds.jpg` was uploaded to Commons from Unsplash; its Commons page links an
archived copy of the Unsplash page from April 2016, when Unsplash published under CC0
(Unsplash replaced CC0 with its own licence in mid-2017).

## Video — `assets/videos/`

| File | Source | Author | Licence |
|---|---|---|---|
| `ocean-waves.mp4`, `ocean-waves.webm`, `-poster.jpg`, `-thumb.webp` | [Ocean surface waves 06.ogv](https://commons.wikimedia.org/wiki/File:Ocean_surface_waves_06.ogv) | Mostafameraji | CC0 1.0 |

Re-encoded to 1280×720 with a one-second crossfade so it loops seamlessly; audio removed.

## Animated scenes

`src/wallpapers/animated/` (clouds, rain, stars): original code for this project, MIT.
The "Soft rain" scene draws over `fog-forest.jpg` above.

## Icons and fonts

- UI icons (`src/core/dom.js`, weather glyphs in `src/widgets/weather.js`) and `assets/icon.svg`:
  drawn for this project, MIT.
- No web fonts are bundled. The page uses each visitor's system font
  (San Francisco, Segoe UI, Roboto, …), which is installed on their own device.

## Services (not bundled)

- **Weather data by [Open-Meteo.com](https://open-meteo.com/)** — data licensed
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); attribution is shown in
  the weather widget and in Settings → About. Free API for non-commercial use.
- **Site icons** are fetched in the visitor's browser from DuckDuckGo's favicon service
  (`icons.duckduckgo.com`). The icons belong to their respective sites and are not
  distributed with this project.

## Code

No third-party code is included or adapted. There are no runtime or build dependencies.
`tools/` scripts use Pillow (HPND licence) and Playwright (Apache-2.0) at development time
only; they are not shipped with the site.

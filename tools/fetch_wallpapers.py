"""Download and compress the bundled wallpapers.

Every photo here is CC0 (public domain dedication) on Wikimedia Commons.
All but one are the uploader's own work ({{self|cc-zero}}); lake-clouds is an
Unsplash photo archived on Commons while Unsplash still used CC0 (2016).
Re-run this only if you want to rebuild assets/wallpapers/ from source:

    python tools/fetch_wallpapers.py

Needs Pillow (pip install pillow). Credits live in CREDITS.md and
src/wallpapers/presets.js; keep all three in sync when adding a photo.
"""
from __future__ import annotations

import io
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "wallpapers"
UA = "LeonetSearchBuild/1.0 (open-source start page; github.com/Happy-cave/Leonet-search)"

# slug -> Commons file title
PHOTOS = {
    "lake-clouds": "Clouds mirrored in a mountain lake (Unsplash).jpg",
    "kawaguchi-lake": "Kawaguchiko rowing center jetties on Lake Kawaguchi, with Mount Setto in the background, Fujikawaguchiko, 2016.jpg",
    "alpine-peaks": "Wetterspitzen (Stubaier Alpen).jpg",
    "griheza-beach": "Beach Griheza, Giannitsi, Euboea, Greece.jpg",
    "gobi-dunes": "Khongoryn Els 03.jpg",
    "snow-valley": "Vernette valley and Col du Glandon, Saint-Colomban-des-Villards, 2023.jpg",
    "snowy-ridge": "Main Range Track, Kosciuszko National Park 35.jpg",
    "baltic-sunset": "Sunset over Trommekilen from Norrkila 6.jpg",
    "moonlit-lake": "Lac Delage at night, Quebec, Canada.jpg",
    "fjord-stars": "Stars and Milky Way over Åbyfjorden 1.jpg",
}


def fetch(url: str, tries: int = 8) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    for attempt in range(tries):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code != 429 or attempt == tries - 1:
                raise
            wait = int(e.headers.get("Retry-After") or 0) or 15 * (attempt + 1)
            print(f"  rate limited, waiting {wait}s")
            time.sleep(wait)
    raise RuntimeError("unreachable")


def scaled_url(title: str, width: int = 2560) -> str:
    q = urllib.parse.urlencode({
        "action": "query", "format": "json", "prop": "imageinfo",
        "iiprop": "url", "iiurlwidth": str(width), "titles": "File:" + title,
    })
    import json
    data = json.loads(fetch("https://commons.wikimedia.org/w/api.php?" + q))
    page = next(iter(data["query"]["pages"].values()))
    return page["imageinfo"][0]["thumburl"]


def save(slug: str, raw: bytes) -> None:
    img = Image.open(io.BytesIO(raw)).convert("RGB")
    full = img.copy()
    full.thumbnail((1920, 1920 * 2), Image.LANCZOS)
    if full.width > 1920:
        full = full.resize((1920, round(full.height * 1920 / full.width)), Image.LANCZOS)
    full.save(OUT / f"{slug}.jpg", "JPEG", quality=80, optimize=True, progressive=True)
    thumb = img.copy()
    thumb.thumbnail((480, 480), Image.LANCZOS)
    thumb.save(OUT / "thumbs" / f"{slug}.webp", "WEBP", quality=72, method=6)


def main() -> int:
    (OUT / "thumbs").mkdir(parents=True, exist_ok=True)
    only = set(sys.argv[1:])
    for slug, title in PHOTOS.items():
        if only and slug not in only:
            continue
        print(f"{slug:16} <- {title}")
        save(slug, fetch(scaled_url(title)))
        time.sleep(4)  # be polite to Wikimedia
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

"""Render Leonet Search in headless Chromium and save screenshots.

    pip install playwright && python -m playwright install chromium
    python tools/screenshots.py [out_dir] [only]

Serves the repo on a local port, captures a set of scenes (bright and dark
wallpapers, mobile, settings, widget editor, layout mode) and prints any
console errors. Exit code 1 if there were errors.
"""
from __future__ import annotations

import functools
import http.server
import json
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PREFIX = "leonet-search:"


def serve() -> int:
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass

    handler = functools.partial(Quiet, directory=str(ROOT))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd.server_address[1]


def seed(state: dict) -> str:
    items = {PREFIX + k: json.dumps(v) for k, v in state.items()}
    return f"""
      if (!sessionStorage.getItem('seeded')) {{
        localStorage.clear();
        for (const [k, v] of Object.entries({json.dumps(items)})) localStorage.setItem(k, v);
        sessionStorage.setItem('seeded', '1');
      }}"""


TODOS = {"w.notes.todos": [
    {"id": 1, "text": "Finish the README", "done": True},
    {"id": 2, "text": "Pick a wallpaper", "done": False},
    {"id": 3, "text": "Call Mum", "done": False},
]}

SCENES = [
    # name, viewport, state, action
    ("desktop-bright", (1440, 900), {**TODOS}, None),
    ("desktop-dark", (1440, 900), {**TODOS, "wallpaper": {"type": "preset", "id": "garda-night"}}, None),
    ("desktop-fog", (1440, 900), {**TODOS, "wallpaper": {"type": "preset", "id": "fog-forest"}}, None),
    ("desktop-dunes", (1440, 900), {**TODOS, "wallpaper": {"type": "preset", "id": "desert-dunes"}}, None),
    ("suggestions", (1440, 900), {"history": ["github leonet", "glass ui css", "gnome weather"]}, "suggest"),
    ("widget-editor", (1440, 900), {**TODOS}, "editor"),
    ("widget-editor-cog", (1440, 900), {**TODOS}, "editor-cog"),
    ("layout-edit", (1440, 900), {**TODOS, "wallpaper": {"type": "preset", "id": "snow-reflection"}}, "layout"),
    ("settings-wallpaper", (1440, 900), {**TODOS}, "settings-wallpaper"),
    ("settings-links", (1440, 900), {**TODOS, "wallpaper": {"type": "preset", "id": "smoky-stars"}}, "settings-links"),
    ("settings-about", (1440, 900), {**TODOS}, "settings-about"),
    ("anim-stars", (1440, 900), {**TODOS, "wallpaper": {"type": "preset", "id": "anim-stars"}}, "wait"),
    ("anim-rain", (1440, 900), {**TODOS, "wallpaper": {"type": "preset", "id": "anim-rain"}}, "wait"),
    ("anim-clouds", (1440, 900), {**TODOS, "wallpaper": {"type": "preset", "id": "anim-clouds"}}, "wait"),
    ("video-ocean", (1440, 900), {**TODOS, "wallpaper": {"type": "preset", "id": "video-ocean"}}, "wait"),
    ("all-widgets", (1440, 900), {**TODOS, "widgets": {"topsites": {"enabled": True}, "calendar": {"size": "m"}}}, None),
    ("weather-city", (1440, 900), {**TODOS, "widgets": {"weather": {"enabled": True, "size": "m", "options": {"source": "city", "city": "London"}}}}, "wait"),
    ("weather-geo", (1440, 900), {**TODOS, "widgets": {"weather": {"enabled": True}}}, "wait"),
    ("laptop-1280", (1280, 720), {**TODOS}, None),
    ("mobile-bright", (390, 844), {**TODOS}, None),
    ("mobile-bright-scrolled", (390, 844), {**TODOS}, "scroll"),
    ("mobile-dark", (390, 844), {**TODOS, "wallpaper": {"type": "preset", "id": "mountain-stars"}}, None),
    ("mobile-editor", (390, 844), {**TODOS}, "editor"),
    ("mobile-settings", (390, 844), {**TODOS}, "settings-wallpaper"),
]


def act(page, action):
    if action == "suggest":
        page.click(".search-input")
        page.keyboard.type("g")
    elif action and action.startswith("editor"):
        page.click("button[aria-label='Edit widgets']")
        page.wait_for_timeout(400)
        if action == "editor-cog":
            page.click("button[aria-label='Weather settings']")
    elif action == "layout":
        page.click("button[aria-label='Edit widgets']")
        page.click("text=Edit layout")
    elif action and action.startswith("settings"):
        page.click("button[aria-label='Settings']")
        tab = {"settings-wallpaper": "Wallpaper", "settings-links": "Quick links", "settings-about": "About"}[action]
        page.click(f".tab:has-text('{tab}')")
    elif action == "scroll":
        page.mouse.wheel(0, 2000)
    elif action == "wait":
        page.wait_for_timeout(1500)
    page.wait_for_timeout(700)


def main() -> int:
    out = Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / "docs" / "shots")
    only = sys.argv[2] if len(sys.argv) > 2 else None
    out.mkdir(parents=True, exist_ok=True)
    port = serve()
    errors, notes = [], []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for name, (w, hgt), state, action in SCENES:
            if only and only not in name:
                continue
            geo = {"geolocation": {"latitude": 48.8566, "longitude": 2.3522}, "permissions": ["geolocation"]}                 if name == "weather-geo" else {}
            ctx = browser.new_context(viewport={"width": w, "height": hgt}, device_scale_factor=1,
                                      is_mobile=w < 600, has_touch=w < 600, **geo)
            ctx.add_init_script(seed(state))
            page = ctx.new_page()
            # Resource 404s are judged by URL below: the favicon service answers
            # unknown sites with a placeholder + 404, which is expected.
            page.on("console", lambda m, n=name: m.type == "error" and "Failed to load resource" not in m.text
                    and errors.append(f"{n}: {m.text}"))
            page.on("response", lambda r, n=name: r.status >= 400 and (
                notes.append(f"{n}: {r.status} {r.url}") if "icons.duckduckgo.com" in r.url
                else errors.append(f"{n}: {r.status} {r.url}")))
            page.on("pageerror", lambda e, n=name: errors.append(f"{n}: {e}"))
            pending = {}
            page.on("request", lambda r: pending.__setitem__(r.url, 1))
            page.on("requestfinished", lambda r: pending.pop(r.url, None))
            page.on("requestfailed", lambda r: pending.pop(r.url, None))
            try:
                page.goto(f"http://127.0.0.1:{port}/index.html")
                page.wait_for_selector("#corner button", timeout=15000)
                page.wait_for_load_state("networkidle", timeout=10000)
                page.wait_for_timeout(600)
                act(page, action)
                page.screenshot(path=str(out / f"{name}.png"), full_page=action == "fullpage")
                print("shot", name)
            except Exception as e:  # keep going so one flaky scene doesn't hide the rest
                still = [u for u in pending if "duckduckgo" not in u]
                errors.append(f"{name}: {type(e).__name__}: {str(e).splitlines()[0]} pending={still}")
            ctx.close()
        browser.close()
    for n in sorted(set(notes)):
        print("note ", n)
    for e in errors:
        print("ERROR", e)
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())

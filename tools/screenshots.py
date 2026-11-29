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
    class Server(http.server.ThreadingHTTPServer):
        daemon_threads = True

        def handle_error(self, request, client_address):
            pass  # browsers closing connections mid-response is normal here

    httpd = Server(("127.0.0.1", 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd.server_address[1]


def seed(state: dict) -> str:
    state = {"homeTipDismissed": True, **state}  # most scenes shouldn't show the one-time tip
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
    ("desktop-dark", (1440, 900), {**TODOS, "wallpaper": {"type": "preset", "id": "moonlit-lake"}}, None),
    ("desktop-ridge", (1440, 900), {**TODOS, "wallpaper": {"type": "preset", "id": "snowy-ridge"}}, None),
    ("desktop-gobi", (1440, 900), {**TODOS, "wallpaper": {"type": "preset", "id": "gobi-dunes"}}, None),
    ("suggestions", (1440, 900), {"history": ["github leonet", "glass ui css", "gnome weather"]}, "suggest"),
    ("widget-editor", (1440, 900), {**TODOS}, "editor"),
    ("widget-editor-cog", (1440, 900), {**TODOS}, "editor-cog"),
    ("layout-edit", (1440, 900), {**TODOS, "wallpaper": {"type": "preset", "id": "alpine-peaks"}}, "layout"),
    ("settings-wallpaper", (1440, 900), {**TODOS}, "settings-wallpaper"),
    ("settings-links", (1440, 900), {**TODOS, "wallpaper": {"type": "preset", "id": "fjord-stars"}}, "settings-links"),
    ("settings-about", (1440, 900), {**TODOS}, "settings-about"),
    ("anim-stars", (1440, 900), {**TODOS, "wallpaper": {"type": "preset", "id": "anim-stars"}}, "wait"),
    ("anim-rain", (1440, 900), {**TODOS, "wallpaper": {"type": "preset", "id": "anim-rain"}}, "wait"),
    ("anim-clouds", (1440, 900), {**TODOS, "wallpaper": {"type": "preset", "id": "anim-clouds"}}, "wait"),
    ("video-ocean", (1440, 900), {**TODOS, "wallpaper": {"type": "preset", "id": "video-ocean"}}, "wait"),
    ("all-widgets", (1440, 900), {**TODOS, "widgets": {"topsites": {"enabled": True}, "calendar": {"size": "m"}}}, None),
    ("weather-city", (1440, 900), {**TODOS, "widgets": {"weather": {"enabled": True, "size": "m", "options": {"source": "city", "city": "London"}}}}, "wait"),
    ("weather-geo", (1440, 900), {**TODOS, "widgets": {"weather": {"enabled": True}}}, "wait"),
    ("new-widgets", (1440, 900), {**TODOS, "widgets": {"worldclock": {"enabled": True}, "countdown": {"enabled": True, "options": {"title": "Holiday", "date": "2026-12-24"}},
                                   "timer": {"enabled": True}}}, None),
    ("new-widgets-m", (1440, 900), {**TODOS, "wallpaper": {"type": "preset", "id": "moonlit-lake"}, "widgets": {
        "worldclock": {"enabled": True}, "countdown": {"enabled": True, "size": "m", "options": {"title": "Holiday", "date": "2026-12-24"}},
        "timer": {"enabled": True, "size": "m"}, "notes": {"enabled": False}}}, None),
    ("search-calc", (1440, 900), {"history": ["12 * 4 apples"]}, "type:12*4+sqrt(16)"),
    ("search-bang", (1440, 900), {}, "type:react hooks !gh"),
    ("search-link", (1440, 900), {}, "type:wi"),
    ("settings-search", (1440, 900), {"pref.customEngines": {"c-kagi": {"name": "Kagi", "url": "https://kagi.com/search?q=%s"}},
                                      "pref.customBangs": {"r": {"name": "Reddit", "url": "https://www.reddit.com/search/?q=%s"}}}, "settings-search"),
    ("settings-general", (1440, 900), {}, "settings-general"),
    ("shortcuts", (1440, 900), {}, "shortcuts"),
    ("frost-dim", (1440, 900), {**TODOS, "pref.frost": 90, "pref.wallpaperDim": 35}, None),
    ("home-tip", (1440, 900), {**TODOS, "homeTipDismissed": False}, None),
    ("homepage-help", (1440, 900), {**TODOS, "homeTipDismissed": False}, "homepage-help"),
    ("pin-form", (1440, 900), {**TODOS}, "pin-form"),
    ("pin-menu", (1440, 900), {**TODOS}, "pin-menu"),
    ("pin-suggest", (1440, 900), {}, "type:example.org"),
    ("mobile-home-tip", (390, 844), {**TODOS, "homeTipDismissed": False}, None),
    ("laptop-1280", (1280, 720), {**TODOS}, None),
    ("mobile-bright", (390, 844), {**TODOS}, None),
    ("mobile-bright-scrolled", (390, 844), {**TODOS}, "scroll"),
    ("mobile-dark", (390, 844), {**TODOS, "wallpaper": {"type": "preset", "id": "fjord-stars"}}, None),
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
        tab = {"settings-wallpaper": "Wallpaper", "settings-links": "Links", "settings-about": "About",
               "settings-search": "Search", "settings-general": "General"}[action]
        page.click(f".tab:text-is('{tab}')")
    elif action and action.startswith("type:"):
        page.click(".search-input")
        page.keyboard.type(action[5:])
    elif action == "shortcuts":
        page.keyboard.press("Shift+Slash")
    elif action == "homepage-help":
        page.click("text=Show me")
    elif action == "pin-form":
        page.click(".ql-add")
        page.keyboard.type("example.org")
    elif action == "pin-menu":
        page.click(".quicklinks .ql >> nth=2", button="right")
    elif action == "scroll":
        page.mouse.wheel(0, 2000)
    elif action == "wait":
        page.wait_for_timeout(1500)
    page.wait_for_timeout(700)


def shoot(browser, port, scene, out):
    """Render one scene. Returns (errors, notes, timed_out)."""
    name, (w, hgt), state, action = scene
    errors, notes = [], []
    geo = ({"geolocation": {"latitude": 48.8566, "longitude": 2.3522}, "permissions": ["geolocation"]}
           if name == "weather-geo" else {})
    ctx = browser.new_context(viewport={"width": w, "height": hgt}, device_scale_factor=1,
                              is_mobile=w < 600, has_touch=w < 600, **geo)
    ctx.add_init_script(seed(state))
    page = ctx.new_page()
    # Resource 404s are judged by URL below: the favicon service answers
    # unknown sites with a placeholder + 404, which is expected.
    page.on("console", lambda m: m.type == "error" and "Failed to load resource" not in m.text
            and errors.append(f"{name}: {m.text}"))
    page.on("response", lambda r: r.status >= 400 and (
        notes.append(f"{name}: {r.status} {r.url}") if "icons.duckduckgo.com" in r.url
        else errors.append(f"{name}: {r.status} {r.url}")))
    page.on("pageerror", lambda e: errors.append(f"{name}: {e}"))
    timed_out = False
    try:
        page.goto(f"http://127.0.0.1:{port}/index.html")
        try:
            page.wait_for_selector("#corner button", timeout=15000)
        except Exception:
            timed_out = True  # usually the single-threaded dev server stalling, not the page
            raise
        page.wait_for_load_state("networkidle", timeout=10000)
        page.wait_for_timeout(600)
        act(page, action)
        page.screenshot(path=str(out / f"{name}.png"), full_page=action == "fullpage")
    except Exception as e:  # keep going so one failing scene doesn't hide the rest
        errors.append(f"{name}: {type(e).__name__}: {str(e).splitlines()[0]}")
    finally:
        ctx.close()
    return errors, notes, timed_out


def main() -> int:
    out = Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / "docs" / "shots")
    only = sys.argv[2] if len(sys.argv) > 2 else None
    out.mkdir(parents=True, exist_ok=True)
    port = serve()
    errors, notes = [], []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for scene in SCENES:
            if only and only not in scene[0]:
                continue
            errs, nts, timed_out = shoot(browser, port, scene, out)
            if timed_out and len(errs) == 1:  # boot timeout with no page errors: try once more
                print("retry", scene[0])
                errs, nts, _ = shoot(browser, port, scene, out)
            errors += errs
            notes += nts
            if not errs:
                print("shot", scene[0])
        browser.close()
    for n in sorted(set(notes)):
        print("note ", n)
    for e in errors:
        print("ERROR", e)
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())

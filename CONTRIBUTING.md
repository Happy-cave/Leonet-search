# Contributing to Leonet Search

Thanks for helping! A few ground rules keep the project small and pleasant.

## Setup

```bash
python3 -m http.server 8000      # then open http://localhost:8000
node --test                      # unit tests (Node 18+)
node tools/preload.mjs           # after adding/removing a startup import (a test checks this)
pip install playwright pillow && python -m playwright install chromium
python tools/screenshots.py      # renders every scene into docs/shots/, fails on console errors
```

## Principles

- **No dependencies, no build step.** Vanilla ES modules only. If a library really earns its place, open an issue first.
- **Small, independent modules.** A widget is one file in `src/widgets/` plus one line in `registry.js`.
- **Calm design.** White-tinted glass, no blue accents, no neon, no gradient blobs. Check your change on a bright *and* a dark wallpaper, and at 390 px wide.
- **Privacy first.** No analytics, no new third-party requests unless a feature the user turns on needs them. Say what is sent, and to whom, in the README "Privacy" section.
- **Accessible.** Keyboard reachable, visible focus, labels on icon buttons, respect `prefers-reduced-motion`.

## Adding media

Only add images, video, fonts or icons whose licence allows redistribution in a public repo and on a website. CC0 or public domain is preferred. Add every file to `CREDITS.md`, with its source link, author and licence, and to the credits in `src/wallpapers/presets.js` if it is a wallpaper. If you're unsure, ask in the PR.

## Pull requests

- One focused change per PR, with a screenshot for anything visual.
- Commit messages: short imperative subject ("Add countdown widget"), with details in the body if needed.
- By contributing, you agree that your work is released under the MIT licence.

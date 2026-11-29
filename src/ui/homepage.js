// "Make Leonet your home page" help. Leonet Search is a web page, so the
// one-click way back to it from anywhere is the browser's own Home button /
// start page. Browsers don't let a page set itself as home, so we explain how.
import { h, icon } from '../core/dom.js';
import { openModal } from './modal.js';

function browserName() {
  const ua = navigator.userAgent;
  if (/Edg\//.test(ua)) return 'edge';
  if (/Firefox\//.test(ua)) return 'firefox';
  if (/OPR\//.test(ua)) return 'opera';
  if (/Chrome\//.test(ua)) return 'chrome';
  if (/Safari\//.test(ua)) return 'safari';
  return 'other';
}

const STEPS = {
  chrome: ['Open Settings (⋮ menu → Settings).', 'Appearance → turn on "Show home button" and choose this page’s address.', 'On start-up → "Open a specific page" → Add a new page → paste the address.'],
  edge: ['Open Settings (… menu → Settings).', 'Start, home, and new tabs → "Open these pages" → Add a new page → paste the address.', 'Turn on "Show home button" and set it to the same address.'],
  firefox: ['Open Settings (☰ menu → Settings) → Home.', 'Homepage and new windows → Custom URLs → paste the address.'],
  safari: ['Safari → Settings → General.', 'Homepage → paste the address, and set "New windows open with" to Homepage.'],
  opera: ['Open Settings → On start-up → "Open a specific page" → paste the address.'],
  other: ['Open your browser’s settings and look for Home page or Start-up.', 'Paste this page’s address there.'],
};

const NAMES = { chrome: 'Chrome', edge: 'Edge', firefox: 'Firefox', safari: 'Safari', opera: 'Opera', other: 'your browser' };

export function openHomepageHelp() {
  const b = browserName();
  const url = location.href.split('#')[0];
  const copyBtn = h('button.btn.btn-primary', { type: 'button', onclick: async () => {
    try { await navigator.clipboard.writeText(url); copyBtn.replaceChildren(icon('check', 15), 'Copied'); }
    catch { addr.select(); }
  } }, icon('link', 15), 'Copy address');
  const addr = h('input.input', { value: url, readOnly: true, 'aria-label': 'This page’s address', onfocus: (e) => e.target.select() });
  return openModal({
    title: 'Make it your home page',
    subtitle: `Then the Home button takes you straight back here. Steps for ${NAMES[b]}:`,
    className: 'homepage-help',
    body: h('div.section',
      h('div.input-row', addr, copyBtn),
      h('ol.steps', STEPS[b].map((s) => h('li', s))),
      h('p.field-hint', 'Tips: Alt+Home (⌘+Shift+H on Mac) jumps to your home page in most browsers. Bookmark this page and drag it to your bookmarks bar for one-click access. To keep this page open while you browse, turn on “Open links and searches in a new tab” in Settings → General.'),
      h('p.field-hint', 'Want it on every new tab too? Browsers only allow that through an extension; any “custom new tab URL” extension can point at this address.')),
  });
}

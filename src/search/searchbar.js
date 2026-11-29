// Search bar: engine switcher, bangs, calculator, quick-link matches,
// history suggestions, "/" to focus, Ctrl/⌘+Enter for a new tab.
import { h, icon } from '../core/dom.js';
import { prefs, engine, allEngines, allBangs, linkTarget } from '../core/settings.js';
import { preconnect } from '../core/preconnect.js';
import { recordVisit, pinSite, isPinned } from '../ui/quicklinks.js';
import { normaliseUrl, nameFromUrl } from '../core/url.js';
import { hostOf } from '../ui/favicon.js';
import { history } from './history.js';
import { resolve, parseBang, asUrl } from './query.js';
import { calc } from './calc.js';

const ICON = { history: 'history', bang: 'arrow', go: 'arrow', link: 'link', calc: 'equals', pin: 'pin' };

/** Quick links whose name or domain starts with what you typed. */
function linkMatches(q) {
  const s = q.trim().toLowerCase();
  if (s.length < 2 || /\s/.test(s)) return [];
  return prefs.get('links')
    .filter((l) => l.name.toLowerCase().startsWith(s) || hostOf(l.url).startsWith(s))
    .slice(0, 2);
}

export function mountSearch(root) {
  const input = h('input.search-input', {
    type: 'search', name: 'q', autocomplete: 'off', spellcheck: false,
    placeholder: 'Search or type a URL', 'aria-label': 'Search',
    role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': 'suggest',
  });
  const engineBtn = h('button.engine-btn', { type: 'button', 'aria-haspopup': 'listbox', title: 'Search engine' });
  const engineMenu = h('ul.menu.glass.glass-strong', { role: 'listbox', hidden: true });
  const list = h('ul.suggest.glass.glass-strong', { id: 'suggest', role: 'listbox', hidden: true });
  const go = h('button.go.glass', { type: 'submit', 'aria-label': 'Search' }, icon('arrow', 20));
  const form = h('form.search', { role: 'search', autocomplete: 'off' },
    h('div.search-bar.glass', icon('search', 19), input, engineBtn),
    go, engineMenu, list,
  );
  root.append(form);

  // --- engine switcher -------------------------------------------------
  const renderEngine = () => {
    engineBtn.replaceChildren(h('span', engine().name), icon('down', 14));
  };
  const openEngineMenu = (open) => {
    engineMenu.hidden = !open;
    engineBtn.setAttribute('aria-expanded', String(open));
    if (!open) return;
    engineMenu.replaceChildren(...Object.entries(allEngines()).map(([id, e]) =>
      h('li', { role: 'option', 'aria-selected': String(id === prefs.get('engine')), tabIndex: 0,
        onclick: () => { prefs.set('engine', id); openEngineMenu(false); input.focus(); },
        onkeydown: (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.currentTarget.click(); } },
      }, e.name, id === prefs.get('engine') ? icon('check', 15) : null)));
    engineMenu.querySelector('li')?.focus();
  };
  engineBtn.onclick = () => openEngineMenu(engineMenu.hidden);
  prefs.on('engine', renderEngine);
  prefs.on('customEngines', renderEngine);
  renderEngine();

  // --- suggestions -----------------------------------------------------
  let items = [], active = -1;

  const build = (q) => {
    const out = [];
    const bangs = allBangs();
    const t = q.trim();
    const math = calc(t);
    if (math) out.push({ kind: 'calc', value: math.text, label: `= ${math.text}`, hint: 'Enter to copy · Tab to insert' });
    if (/^!\w*$/.test(t)) {
      const b = t.slice(1).toLowerCase();
      out.push(...Object.entries(bangs).filter(([k]) => k.startsWith(b)).slice(0, 8)
        .map(([k, v]) => ({ kind: 'bang', value: `!${k} `, label: `!${k}`, hint: v.name })));
      return out;
    }
    const bang = parseBang(t, bangs);
    if (bang) {
      const name = bangs[bang.bang].name || bang.bang;
      out.push({ kind: 'go', value: t, label: bang.terms ? `Search ${name} for “${bang.terms}”` : `Open ${name}`, hint: `!${bang.bang}` });
      preconnect(bangs[bang.bang].url);
    }
    out.push(...linkMatches(t).map((l) => ({ kind: 'link', value: l.url, label: l.name, hint: hostOf(l.url), link: l })));
    const typed = asUrl(t) && normaliseUrl(asUrl(t));
    if (typed && !isPinned(typed)) out.push({ kind: 'pin', value: typed, label: `Pin ${hostOf(typed) || typed} to quick links` });
    out.push(...history.match(t, math ? 4 : 6).map((x) => ({ kind: 'history', value: x, label: x })));
    return out;
  };

  const render = () => {
    items = build(input.value);
    active = -1;
    list.replaceChildren(...items.map((it, i) =>
      h('li.sg-' + it.kind, { role: 'option', id: 'sg-' + i,
        onmousedown: (e) => { e.preventDefault(); pick(i, e.ctrlKey || e.metaKey || e.button === 1); } },
        icon(ICON[it.kind], 15),
        h('span.sg-label', it.label),
        it.hint ? h('span.sg-hint', it.hint) : null,
        it.kind === 'history' ? h('button.sg-del', { type: 'button', 'aria-label': `Remove ${it.label} from history`, tabIndex: -1,
          onmousedown: (e) => { e.preventDefault(); e.stopPropagation(); history.remove(it.value); render(); } }, icon('close', 13)) : null,
      )));
    const show = items.length > 0 && document.activeElement === input;
    list.hidden = !show;
    input.setAttribute('aria-expanded', String(show));
    form.classList.toggle('open', show);
  };
  const highlight = (i) => {
    active = i;
    [...list.children].forEach((li, j) => li.classList.toggle('active', j === i));
    input.setAttribute('aria-activedescendant', i >= 0 ? 'sg-' + i : '');
    if (items[i]?.kind === 'link') preconnect(items[i].value);
  };
  const pick = (i, newTab = false) => {
    const it = items[i];
    if (!it) return;
    if (it.kind === 'calc') {
      const raw = it.value.replace(/,/g, '');
      const hint = list.children[i]?.querySelector('.sg-hint');
      const done = () => { if (hint) hint.textContent = 'Copied'; };
      if (navigator.clipboard) navigator.clipboard.writeText(raw).then(done, () => { if (hint) hint.textContent = 'Tab to insert'; });
      return;
    }
    if (it.kind === 'link') { recordVisit(it.link.url); open(it.link.url, newTab); return; }
    if (it.kind === 'pin') {
      const hint = list.children[i]?.querySelector('.sg-hint');
      if (pinSite(it.value)) { input.value = ''; render(); input.placeholder = `Pinned ${nameFromUrl(it.value)}`; setTimeout(() => { input.placeholder = 'Search or type a URL'; }, 2500); }
      else if (hint) hint.textContent = 'Already pinned';
      return;
    }
    input.value = it.value;
    if (it.kind === 'bang') { input.focus(); render(); return; }
    submit(newTab);
  };

  input.addEventListener('input', render);
  input.addEventListener('focus', () => { render(); preconnect(engine().url); });
  input.addEventListener('blur', () => setTimeout(() => { list.hidden = true; form.classList.remove('open'); }, 80));
  input.addEventListener('keydown', (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (e.key === 'ArrowDown' && items.length) { e.preventDefault(); highlight((active + 1) % items.length); }
    else if (e.key === 'ArrowUp' && items.length) { e.preventDefault(); highlight(active <= 0 ? items.length - 1 : active - 1); }
    else if (e.key === 'Escape') { list.hidden = true; form.classList.remove('open'); if (!input.value) input.blur(); }
    else if (e.key === 'Delete' && e.shiftKey && items[active]?.kind === 'history') { e.preventDefault(); history.remove(items[active].value); render(); }
    else if (e.key === 'Tab' && !e.shiftKey && active >= 0 && items[active] && items[active].kind !== 'link') {
      e.preventDefault(); input.value = items[active].kind === 'calc' ? items[active].value.replace(/,/g, '') : items[active].value; render();
    }
    else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); pick(active, mod); }
    else if (e.key === 'Enter' && mod) { e.preventDefault(); submit(true); }
  });

  function open(url, newTab) {
    if (newTab || linkTarget() === '_blank') {
      window.open(url, '_blank', 'noopener');
      input.value = '';
      render();
    } else location.href = url;
  }

  function submit(newTab = false) {
    const q = input.value.trim();
    if (!q) return;
    history.add(q);
    open(resolve(q, { engine: engine(), bangs: allBangs() }), newTab);
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); submit(); });

  // --- global keys --------------------------------------------------------
  document.addEventListener('keydown', (e) => {
    const typing = e.target.closest?.('input, textarea, select, [contenteditable="true"]');
    const blocked = document.body.classList.contains('modal-open') || document.body.classList.contains('layout-edit');
    if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !blocked) {
      e.preventDefault();
      input.focus();
    }
    // Alt+1…9 opens quick link 1…9
    if (e.altKey && !e.ctrlKey && !e.metaKey && /^Digit[1-9]$/.test(e.code) && !blocked) {
      const link = prefs.get('links')[Number(e.code.slice(5)) - 1];
      if (link) { e.preventDefault(); recordVisit(link.url); open(link.url, e.shiftKey); }
    }
    if (e.key === 'Escape' && !engineMenu.hidden) openEngineMenu(false);
  });
  document.addEventListener('click', (e) => {
    if (!engineMenu.hidden && !engineMenu.contains(e.target) && !engineBtn.contains(e.target)) openEngineMenu(false);
  });

  return { focus: () => input.focus() };
}

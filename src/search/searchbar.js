// Search bar: engine switcher, bangs, history suggestions, "/" to focus.
import { config } from '../config.js';
import { h, icon } from '../core/dom.js';
import { prefs, engine, linkTarget } from '../core/settings.js';
import { history } from './history.js';
import { resolve } from './query.js';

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
    engineMenu.replaceChildren(...Object.entries(config.engines).map(([id, e]) =>
      h('li', { role: 'option', 'aria-selected': String(id === prefs.get('engine')), tabIndex: 0,
        onclick: () => { prefs.set('engine', id); openEngineMenu(false); input.focus(); },
        onkeydown: (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.currentTarget.click(); } },
      }, e.name, id === prefs.get('engine') ? icon('check', 15) : null)));
    engineMenu.querySelector('li')?.focus();
  };
  engineBtn.onclick = () => openEngineMenu(engineMenu.hidden);
  prefs.on('engine', renderEngine);
  renderEngine();

  // --- suggestions -----------------------------------------------------
  let items = [], active = -1;
  const render = () => {
    const q = input.value;
    if (/^!\w*$/.test(q.trim())) {
      const b = q.trim().slice(1).toLowerCase();
      items = Object.entries(config.bangs)
        .filter(([k]) => k.startsWith(b))
        .map(([k, v]) => ({ kind: 'bang', value: `!${k} `, label: `!${k}`, hint: v.name }));
    } else {
      items = history.match(q).map((x) => ({ kind: 'history', value: x, label: x }));
    }
    active = -1;
    list.replaceChildren(...items.map((it, i) =>
      h('li', { role: 'option', id: 'sg-' + i, onmousedown: (e) => { e.preventDefault(); pick(i); } },
        icon(it.kind === 'bang' ? 'arrow' : 'history', 15),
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
  };
  const pick = (i) => {
    const it = items[i];
    if (!it) return;
    input.value = it.value;
    if (it.kind === 'bang') { input.focus(); render(); return; }
    submit();
  };

  input.addEventListener('input', render);
  input.addEventListener('focus', render);
  input.addEventListener('blur', () => setTimeout(() => { list.hidden = true; form.classList.remove('open'); }, 80));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && items.length) { e.preventDefault(); highlight((active + 1) % items.length); }
    else if (e.key === 'ArrowUp' && items.length) { e.preventDefault(); highlight(active <= 0 ? items.length - 1 : active - 1); }
    else if (e.key === 'Escape') { list.hidden = true; form.classList.remove('open'); if (!input.value) input.blur(); }
    else if (e.key === 'Delete' && e.shiftKey && items[active]?.kind === 'history') { e.preventDefault(); history.remove(items[active].value); render(); }
    else if (e.key === 'Tab' && active >= 0 && items[active]) { e.preventDefault(); input.value = items[active].value; render(); }
    else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); pick(active); }
  });

  const submit = () => {
    const q = input.value.trim();
    if (!q) return;
    history.add(q);
    const url = resolve(q, { engine: engine(), bangs: config.bangs });
    if (linkTarget() === '_blank') { window.open(url, '_blank', 'noopener'); input.value = ''; render(); }
    else location.href = url;
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); submit(); });

  // --- global keys --------------------------------------------------------
  document.addEventListener('keydown', (e) => {
    const t = e.target;
    const typing = t.closest?.('input, textarea, select, [contenteditable="true"]');
    if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !document.body.classList.contains('modal-open')) {
      e.preventDefault();
      input.focus();
    }
    if (e.key === 'Escape' && !engineMenu.hidden) openEngineMenu(false);
  });
  document.addEventListener('click', (e) => {
    if (!engineMenu.hidden && !engineMenu.contains(e.target) && !engineBtn.contains(e.target)) openEngineMenu(false);
  });

  return { focus: () => input.focus() };
}

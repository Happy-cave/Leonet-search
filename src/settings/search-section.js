// Settings → Search: default engine, your own engines and bangs, speed-ups.
import { config } from '../config.js';
import { h, icon } from '../core/dom.js';
import { prefs, allEngines } from '../core/settings.js';
import { toggle, field } from '../ui/fields.js';

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24);

/** A search URL must be http(s) and contain %s where the query goes. */
export function checkTemplate(url) {
  const u = url.trim();
  if (!/^https?:\/\//i.test(u)) return 'Start the address with https://';
  if (!u.includes('%s')) return 'Put %s where the search words should go, e.g. https://example.com/search?q=%s';
  try { new URL(u.replace('%s', 'test')); } catch { return 'That address doesn’t look right.'; }
  return null;
}

function customList({ key, items, describe, onRemove }) {
  const entries = Object.entries(items);
  if (!entries.length) return h('p.field-hint', `No custom ${key} yet.`);
  return h('ul.custom-list', entries.map(([id, v]) => h('li.custom-row',
    h('div.custom-text', h('strong', describe(id, v)), h('span.field-hint', v.url)),
    h('button.icon-btn', { type: 'button', 'aria-label': `Remove ${describe(id, v)}`, onclick: () => onRemove(id) }, icon('trash', 15)))));
}

export function searchSection() {
  const root = h('div.section');
  const render = () => {
    const engines = allEngines();
    const custom = prefs.get('customEngines');
    const bangs = prefs.get('customBangs');
    const msg = h('p.field-hint', { role: 'status' });

    const engineSel = h('select.input', { onchange: (e) => prefs.set('engine', e.target.value) },
      Object.entries(engines).map(([id, e]) => h('option', { value: id, selected: id === prefs.get('engine') }, e.name)));

    // add engine
    const eName = h('input.input', { placeholder: 'Name', 'aria-label': 'Engine name', maxLength: 30 });
    const eUrl = h('input.input', { placeholder: 'https://example.com/search?q=%s', 'aria-label': 'Engine search address' });
    const addEngine = () => {
      const err = checkTemplate(eUrl.value) || (!eName.value.trim() && 'Give it a name.');
      if (err) { msg.textContent = err; return; }
      const id = 'c-' + (slug(eName.value) || Date.now());
      prefs.set('customEngines', { ...custom, [id]: { name: eName.value.trim(), url: eUrl.value.trim() } });
      render();
    };

    // add bang
    const bKey = h('input.input', { placeholder: 'r', 'aria-label': 'Bang shortcut', maxLength: 12 });
    const bName = h('input.input', { placeholder: 'Reddit', 'aria-label': 'Bang site name', maxLength: 30 });
    const bUrl = h('input.input', { placeholder: 'https://www.reddit.com/search/?q=%s', 'aria-label': 'Bang search address' });
    const bangMsg = h('p.field-hint', { role: 'status' });
    const addBang = () => {
      const k = bKey.value.trim().replace(/^!/, '').toLowerCase();
      const err = (!/^\w{1,12}$/.test(k) && 'Use letters or numbers for the shortcut, like r or maps.') || checkTemplate(bUrl.value);
      if (err) { bangMsg.textContent = err; return; }
      prefs.set('customBangs', { ...bangs, [k]: { name: bName.value.trim() || k, url: bUrl.value.trim() } });
      render();
    };
    [eUrl, bUrl].forEach((el, i) => el.addEventListener('keydown', (e) => { if (e.key === 'Enter') (i ? addBang : addEngine)(); }));

    root.replaceChildren(
      field('Default search engine', engineSel),
      h('div.field.field-inline', h('span.field-label', 'Load results faster'),
        toggle(prefs.get('warmConnections'), (v) => prefs.set('warmConnections', v), 'Load results faster')),
      h('p.field-hint.after-inline', 'Opens the connection to your engine when you click the search box, and to a quick link when you point at it, so pages start loading sooner. The site sees that connection even if you don’t search.'),

      h('h3.sec-title', 'Your search engines'),
      customList({ key: 'engines', items: custom, describe: (_, v) => v.name, onRemove: (id) => {
        const next = { ...custom }; delete next[id];
        prefs.set('customEngines', next);
        if (prefs.get('engine') === id) prefs.set('engine', config.engine);
        render();
      } }),
      h('div.add-grid', eName, eUrl, h('button.btn', { type: 'button', onclick: addEngine }, icon('plus', 15), 'Add')),
      msg,

      h('h3.sec-title', 'Your bangs'),
      h('p.field-hint', 'Built in: ' + Object.keys(config.bangs).map((k) => '!' + k).join(' ') + '. Yours override a built-in one with the same shortcut.'),
      customList({ key: 'bangs', items: bangs, describe: (k, v) => `!${k} — ${v.name}`, onRemove: (k) => {
        const next = { ...bangs }; delete next[k];
        prefs.set('customBangs', next); render();
      } }),
      h('div.add-grid.bang-grid', bKey, bName, bUrl, h('button.btn', { type: 'button', onclick: addBang }, icon('plus', 15), 'Add')),
      bangMsg,
    );
  };
  render();
  return root;
}

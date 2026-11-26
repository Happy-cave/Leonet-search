import { config } from '../config.js';
import { h, icon } from '../core/dom.js';
import { prefs } from '../core/settings.js';
import { siteIcon } from '../ui/favicon.js';

export function normaliseUrl(v) {
  v = v.trim();
  if (!v) return '';
  if (!/^[a-z][\w+.-]*:/i.test(v)) v = 'https://' + v;
  try {
    const u = new URL(v);
    return /^https?:$/.test(u.protocol) ? u.href.replace(/\/$/, '') : '';
  } catch { return ''; }
}

export function linksSection() {
  const list = h('ol.link-list');
  const msg = h('p.field-hint', { role: 'status' });
  let links = prefs.get('links');
  const save = () => prefs.set('links', links.filter((l) => l.url));

  const render = () => {
    list.replaceChildren(...links.map((l, i) => {
      const name = h('input.input', { value: l.name, placeholder: 'Name', 'aria-label': `Name of link ${i + 1}`, maxLength: 30 });
      const url = h('input.input', { value: l.url, placeholder: 'example.com', 'aria-label': `Address of link ${i + 1}` });
      name.addEventListener('change', () => { l.name = name.value.trim() || l.name; save(); });
      url.addEventListener('change', () => {
        const n = normaliseUrl(url.value);
        if (!n) { msg.textContent = 'That address doesn’t look right — use something like example.com.'; return; }
        msg.textContent = '';
        l.url = n; url.value = n;
        if (!name.value.trim()) l.name = name.value = new URL(n).hostname.replace(/^www\./, '');
        save(); render();
      });
      const move = (d) => { const j = i + d; if (j < 0 || j >= links.length) return; [links[i], links[j]] = [links[j], links[i]]; save(); render(); };
      return h('li.link-row', siteIcon(l, 26), h('div.link-inputs', name, url),
        h('div.link-btns',
          h('button.icon-btn', { type: 'button', 'aria-label': `Move ${l.name} up`, disabled: i === 0, onclick: () => move(-1) }, icon('up', 15)),
          h('button.icon-btn', { type: 'button', 'aria-label': `Move ${l.name} down`, disabled: i === links.length - 1, onclick: () => move(1) }, icon('down', 15)),
          h('button.icon-btn', { type: 'button', 'aria-label': `Remove ${l.name}`, onclick: () => { links.splice(i, 1); save(); render(); } }, icon('trash', 15))));
    }));
  };
  render();

  const newName = h('input.input', { placeholder: 'Name', 'aria-label': 'New link name', maxLength: 30 });
  const newUrl = h('input.input', { placeholder: 'example.com', 'aria-label': 'New link address' });
  const add = () => {
    const url = normaliseUrl(newUrl.value);
    if (!url) { msg.textContent = 'Enter an address like example.com.'; newUrl.focus(); return; }
    links.push({ name: newName.value.trim() || new URL(url).hostname.replace(/^www\./, ''), url });
    newName.value = newUrl.value = ''; msg.textContent = '';
    save(); render(); newName.focus();
  };
  newUrl.addEventListener('keydown', (e) => { if (e.key === 'Enter') add(); });

  return h('div.section',
    list,
    h('div.link-add', newName, newUrl, h('button.btn', { type: 'button', onclick: add }, icon('plus', 15), 'Add')),
    msg,
    h('div.btn-row', h('button.btn', { type: 'button', onclick: () => {
      links = structuredClone(config.links); prefs.reset('links'); render();
    } }, icon('reset', 15), 'Restore default links')));
}

// The single merged glass box of quick links under the search bar.
// Pin a site with the "+" tile, by dropping a link onto the box, or from the
// search box. Right-click (long-press on phones) a link to edit or unpin it;
// drag links to reorder them.
import { h, icon } from '../core/dom.js';
import { store } from '../core/store.js';
import { prefs, linkTarget } from '../core/settings.js';
import { normaliseUrl, nameFromUrl } from '../core/url.js';
import { siteIcon } from './favicon.js';
import { preconnect } from '../core/preconnect.js';

const MAX_LINKS = 24;

/** Counts clicks per URL so the "Most visited" widget has something to rank. */
export function recordVisit(url) {
  const v = store.get('visits', {});
  v[url] = (v[url] || 0) + 1;
  store.set('visits', v);
}

export const isPinned = (url) => prefs.get('links').some((l) => l.url === url);

/** Adds a site to the quick links. Returns false if it was already there or the list is full. */
export function pinSite(url, name) {
  const clean = normaliseUrl(url);
  const links = prefs.get('links');
  if (!clean || links.some((l) => l.url === clean) || links.length >= MAX_LINKS) return false;
  prefs.set('links', [...links, { name: (name || '').trim() || nameFromUrl(clean), url: clean }]);
  return true;
}

export function linkEl(link, cls = 'ql') {
  return h('a.' + cls, {
    href: link.url, target: linkTarget(), rel: 'noopener noreferrer', title: link.name,
    onclick: () => recordVisit(link.url),
    onpointerenter: () => preconnect(link.url),
    onfocus: () => preconnect(link.url),
  }, siteIcon(link, 30), h('span.ql-name', link.name));
}

export function mountQuickLinks(root) {
  const box = h('nav.quicklinks.glass', { 'aria-label': 'Quick links' });
  const wrap = h('div.ql-wrap', box);
  let menu = null, form = null, toast = null, dragFrom = -1;

  const closeFloating = () => { menu?.remove(); menu = null; form?.remove(); form = null; };
  const save = (links) => prefs.set('links', links);

  const showToast = (text, undo) => {
    toast?.remove();
    toast = h('div.ql-toast.glass.glass-strong', { role: 'status' }, text,
      undo ? h('button.btn', { type: 'button', onclick: () => { undo(); toast?.remove(); } }, 'Undo') : null);
    wrap.append(toast);
    const t = toast;
    setTimeout(() => t.remove(), 5000);
  };

  // --- add / edit form ---------------------------------------------------
  const openForm = (anchor, existing, index) => {
    closeFloating();
    const name = h('input.input', { placeholder: 'Name (optional)', 'aria-label': 'Site name', maxLength: 30, value: existing?.name || '' });
    const url = h('input.input', { placeholder: 'example.com', 'aria-label': 'Site address', value: existing?.url || '' });
    const msg = h('p.field-hint', { role: 'status' });
    const submit = (e) => {
      e.preventDefault();
      const clean = normaliseUrl(url.value);
      if (!clean) { msg.textContent = 'Enter an address like example.com'; url.focus(); return; }
      const links = prefs.get('links');
      if (existing) {
        links[index] = { name: name.value.trim() || nameFromUrl(clean), url: clean };
        save(links);
      } else if (!pinSite(clean, name.value)) {
        msg.textContent = isPinned(clean) ? 'That site is already pinned.' : `You can pin up to ${MAX_LINKS} sites.`;
        return;
      }
      closeFloating();
    };
    form = h('form.ql-form.glass.glass-strong', { onsubmit: submit, 'aria-label': existing ? 'Edit pinned site' : 'Pin a site' },
      h('div.ql-form-title', existing ? 'Edit pinned site' : 'Pin a site'),
      url, name, msg,
      h('div.btn-row',
        h('button.btn', { type: 'button', onclick: closeFloating }, 'Cancel'),
        h('button.btn.btn-primary', { type: 'submit' }, existing ? 'Save' : 'Pin')));
    form.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); closeFloating(); anchor?.focus(); } });
    wrap.append(form);
    (existing ? name : url).focus();
  };

  // --- right-click / long-press menu --------------------------------------
  const openMenu = (link, index, x, y) => {
    closeFloating();
    const item = (label, ic, fn) => h('li', { role: 'menuitem', tabIndex: 0,
      onclick: () => { closeFloating(); fn(); },
      onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } },
    }, icon(ic, 15), label);
    const links = prefs.get('links');
    menu = h('ul.menu.ql-menu.glass.glass-strong', { role: 'menu', 'aria-label': link.name },
      item('Open in new tab', 'arrow', () => { recordVisit(link.url); window.open(link.url, '_blank', 'noopener'); }),
      item('Edit', 'cog', () => openForm(box.children[index], link, index)),
      index > 0 ? item('Move left', 'up', () => { const l = prefs.get('links'); [l[index - 1], l[index]] = [l[index], l[index - 1]]; save(l); }) : null,
      index < links.length - 1 ? item('Move right', 'down', () => { const l = prefs.get('links'); [l[index + 1], l[index]] = [l[index], l[index + 1]]; save(l); }) : null,
      item('Unpin', 'trash', () => {
        const before = prefs.get('links');
        save(before.filter((_, i) => i !== index));
        showToast(`Unpinned ${link.name}`, () => save(before));
      }));
    const r = wrap.getBoundingClientRect();
    menu.style.left = Math.max(0, Math.min(x - r.left, r.width - 190)) + 'px';
    menu.style.top = (y - r.top + 6) + 'px';
    wrap.append(menu);
    menu.querySelector('li')?.focus();
    menu.addEventListener('keydown', (e) => {
      const items = [...menu.querySelectorAll('li')];
      const i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      if (e.key === 'Escape') { e.stopPropagation(); closeFloating(); box.children[index]?.focus(); }
    });
  };

  // --- render -------------------------------------------------------------
  const render = () => {
    const links = prefs.get('links');
    box.replaceChildren(...links.map((l, i) => {
      const a = linkEl(l);
      a.draggable = true;
      a.dataset.index = i;
      a.addEventListener('contextmenu', (e) => { e.preventDefault(); openMenu(l, i, e.clientX, e.clientY); });
      a.addEventListener('keydown', (e) => {
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          e.preventDefault();
          const r = a.getBoundingClientRect();
          openMenu(l, i, r.left + 10, r.bottom);
        }
      });
      // long-press on touch screens
      let timer = 0;
      a.addEventListener('touchstart', (e) => {
        const t = e.touches[0];
        timer = setTimeout(() => { timer = -1; openMenu(l, i, t.clientX, t.clientY); }, 550);
      }, { passive: true });
      const cancel = () => { if (timer > 0) clearTimeout(timer); };
      a.addEventListener('touchmove', cancel, { passive: true });
      a.addEventListener('touchend', (e) => { if (timer === -1) e.preventDefault(); cancel(); timer = 0; });
      a.addEventListener('dragstart', (e) => {
        dragFrom = i;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/uri-list', l.url);
        a.classList.add('dragging');
      });
      a.addEventListener('dragend', () => { dragFrom = -1; a.classList.remove('dragging'); });
      return a;
    }), h('button.ql.ql-add', { type: 'button', title: 'Pin a site', 'aria-label': 'Pin a site',
      onclick: (e) => openForm(e.currentTarget) },
    h('span.tile.tile-add', icon('plus', 20)), h('span.ql-name', 'Pin site')));
  };

  // reorder by dragging, or pin a link dropped from elsewhere
  box.addEventListener('dragover', (e) => {
    const external = dragFrom < 0 && [...e.dataTransfer.types].some((t) => t === 'text/uri-list' || t === 'text/plain');
    if (dragFrom < 0 && !external) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = dragFrom >= 0 ? 'move' : 'copy';
    box.classList.toggle('drop-target', external);
  });
  box.addEventListener('dragleave', (e) => { if (!box.contains(e.relatedTarget)) box.classList.remove('drop-target'); });
  box.addEventListener('drop', (e) => {
    e.preventDefault();
    box.classList.remove('drop-target');
    const target = e.target.closest('.ql:not(.ql-add)');
    if (dragFrom >= 0) {
      const to = target ? Number(target.dataset.index) : prefs.get('links').length - 1;
      if (to === dragFrom) return;
      const links = prefs.get('links');
      const [moved] = links.splice(dragFrom, 1);
      links.splice(to, 0, moved);
      save(links);
      return;
    }
    const dropped = (e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain')).split('\n').find((s) => s && !s.startsWith('#'));
    if (dropped && pinSite(dropped)) showToast(`Pinned ${nameFromUrl(normaliseUrl(dropped))}`);
  });

  document.addEventListener('pointerdown', (e) => {
    if ((menu && !menu.contains(e.target)) || (form && !form.contains(e.target) && !e.target.closest('.ql-add'))) closeFloating();
  });

  render();
  prefs.on('links', render);
  prefs.on('iconService', render);
  prefs.on('openLinksInNewTab', render);
  root.append(wrap);
  return { pin: (url, name) => { const ok = pinSite(url, name); if (ok) showToast(`Pinned ${nameFromUrl(normaliseUrl(url))}`); return ok; } };
}

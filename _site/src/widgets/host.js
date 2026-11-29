// Renders enabled widgets on the home screen and handles layout editing
// (drag-and-drop, snap-to-grid, arrow keys). Positions are stored relative to
// the nearest screen edge so corner widgets stay in corners on any screen.
import { h, icon } from '../core/dom.js';
import { store } from '../core/store.js';
import { widgetIds, loadWidget } from './registry.js';
import { widgetState, isEnabled, updateWidget, onWidgetChange, resetLayout, widgetData } from './state.js';

export const GRID = 16;
const MARGIN = 8;
const mobile = matchMedia('(max-width: 760px)');

export function makeCard(def, state, { preview = false } = {}) {
  const body = h('div.widget-body');
  const card = h('section.widget.glass.size-' + state.size, { dataset: { id: def.id }, 'aria-label': def.name }, body);
  const ctx = {
    size: state.size, options: state.options, preview,
    data: widgetData(def.id),
    setOptions: (patch) => updateWidget(def.id, { options: patch }),
  };
  let inst = {};
  try { inst = def.mount(body, ctx) || {}; } catch (e) { console.error(`[widget ${def.id}]`, e); body.textContent = 'Widget failed to load.'; }
  return { card, destroy: () => inst.destroy?.() };
}

export function mountWidgets(layer) {
  const live = new Map();

  const place = (card, pos) => {
    if (mobile.matches) { card.removeAttribute('style'); return; }
    const vw = innerWidth, vh = innerHeight;
    const w = card.offsetWidth, ht = card.offsetHeight;
    const x = Math.max(MARGIN, Math.min(pos.x, vw - w - MARGIN));
    const y = Math.max(MARGIN, Math.min(pos.y, vh - ht - MARGIN));
    card.style.left = pos.ax === 'left' ? x + 'px' : '';
    card.style.right = pos.ax === 'right' ? x + 'px' : '';
    card.style.top = pos.ay === 'top' ? y + 'px' : '';
    card.style.bottom = pos.ay === 'bottom' ? y + 'px' : '';
  };

  const defs = new Map();
  const version = new Map(); // ignore stale async renders
  const renderOne = async (id) => {
    const v = (version.get(id) || 0) + 1;
    version.set(id, v);
    live.get(id)?.destroy();
    live.get(id)?.card.remove();
    live.delete(id);
    if (!isEnabled(id)) return;
    let def;
    try { def = await loadWidget(id); } catch (e) { console.error(`[widget ${id}] failed to load`, e); return; }
    if (version.get(id) !== v) return;
    defs.set(id, def);
    const st = widgetState(def);
    const w = makeCard(def, st);
    w.card.tabIndex = -1;
    if (document.body.classList.contains('layout-edit')) w.card.tabIndex = 0;
    // keep registry order in the DOM (matters for the mobile flow layout)
    const order = widgetIds;
    const after = [...layer.children].find((c) => order.indexOf(c.dataset.id) > order.indexOf(id));
    layer.insertBefore(w.card, after || null);
    live.set(id, w);
    place(w.card, st.pos);
    enableDrag(w.card, id);
  };

  const renderAll = () => widgetIds.forEach((id) => renderOne(id));
  const replaceAll = () => live.forEach((w, id) => place(w.card, widgetState(defs.get(id)).pos));

  onWidgetChange((id) => (id ? renderOne(id) : renderAll()));
  addEventListener('resize', replaceAll);
  mobile.addEventListener?.('change', replaceAll);
  renderAll();

  // --- layout editing ----------------------------------------------------
  const snapOn = () => store.get('layoutSnap', true);
  const snap = (n) => (snapOn() ? Math.round(n / GRID) * GRID : Math.round(n));

  function commit(card, id) {
    const r = card.getBoundingClientRect();
    const vw = innerWidth, vh = innerHeight;
    const ax = r.left + r.width / 2 < vw / 2 ? 'left' : 'right';
    const ay = r.top + r.height / 2 < vh / 2 ? 'top' : 'bottom';
    const pos = {
      ax, ay,
      x: Math.round(ax === 'left' ? r.left : vw - r.right),
      y: Math.round(ay === 'top' ? r.top : vh - r.bottom),
    };
    updateWidget(id, { pos });
  }

  function moveTo(card, left, top) {
    const vw = innerWidth, vh = innerHeight;
    left = Math.max(MARGIN, Math.min(snap(left), vw - card.offsetWidth - MARGIN));
    top = Math.max(MARGIN, Math.min(snap(top), vh - card.offsetHeight - MARGIN));
    Object.assign(card.style, { left: left + 'px', top: top + 'px', right: '', bottom: '' });
  }

  function enableDrag(card, id) {
    card.addEventListener('pointerdown', (e) => {
      if (!document.body.classList.contains('layout-edit') || mobile.matches || e.button !== 0) return;
      e.preventDefault();
      card.setPointerCapture(e.pointerId);
      const r = card.getBoundingClientRect();
      const ox = e.clientX - r.left, oy = e.clientY - r.top;
      card.classList.add('dragging');
      const move = (ev) => moveTo(card, ev.clientX - ox, ev.clientY - oy);
      const up = () => {
        card.classList.remove('dragging');
        card.removeEventListener('pointermove', move);
        card.removeEventListener('pointerup', up);
        card.removeEventListener('pointercancel', up);
        commit(card, id);
      };
      card.addEventListener('pointermove', move);
      card.addEventListener('pointerup', up);
      card.addEventListener('pointercancel', up);
    });
    card.addEventListener('keydown', (e) => {
      if (!document.body.classList.contains('layout-edit')) return;
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d) return;
      e.preventDefault();
      const r = card.getBoundingClientRect();
      const step = e.shiftKey ? GRID * 4 : GRID;
      moveTo(card, r.left + d[0] * step, r.top + d[1] * step);
      commit(card, id);
    });
  }

  const snapToggle = h('input', { type: 'checkbox', checked: snapOn(), onchange: (e) => store.set('layoutSnap', e.target.checked) });
  const toolbar = h('div.layout-bar.glass.glass-strong', { role: 'toolbar', 'aria-label': 'Layout editing', hidden: true },
    icon('move', 16),
    h('span.layout-hint', 'Drag widgets to move them'),
    h('label.switch-row', snapToggle, h('span.switch', { 'aria-hidden': 'true' }), 'Snap to grid'),
    h('button.btn', { type: 'button', onclick: () => resetLayout() }, icon('reset', 15), 'Reset layout'),
    h('button.btn.btn-primary', { type: 'button', onclick: () => setEditing(false) }, 'Done'));
  document.body.append(toolbar);

  function setEditing(on) {
    document.body.classList.toggle('layout-edit', on);
    toolbar.hidden = !on;
    live.forEach((w) => { w.card.tabIndex = on ? 0 : -1; });
    if (on) live.values().next().value?.card.focus();
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('layout-edit')) setEditing(false);
  });

  return { setEditing, isMobile: () => mobile.matches };
}

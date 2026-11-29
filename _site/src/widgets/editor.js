// The widget editor: a glass overlay listing every widget with an on/off
// switch, a settings cog (size + options) and a live preview.
import { h, icon } from '../core/dom.js';
import { loadAllWidgets } from './registry.js';
import { widgetState, updateWidget, onWidgetChange, resetAllWidgets } from './state.js';
import { makeCard } from './host.js';
import { toggle, segmented, optionControl } from '../ui/fields.js';
import { openModal } from '../ui/modal.js';

const SIZE_PX = { s: [158, 158], m: [338, 158], l: [338, 338] };
const SIZE_LABEL = { s: 'Small', m: 'Medium', l: 'Large' };

function preview(def, st) {
  const stage = h('div.wpreview', { 'aria-hidden': 'true', inert: true });
  const { card, destroy } = makeCard(def, st, { preview: true });
  const [w, ht] = SIZE_PX[st.size];
  const k = Math.min(230 / w, 150 / ht, 1);
  card.style.transform = `scale(${k})`;
  stage.append(h('div.wpreview-fit', { style: { width: w * k + 'px', height: ht * k + 'px' } }, card));
  return { stage, destroy };
}

function widgetTile(def, onDestroy) {
  const tile = h('article.wtile', { dataset: { id: def.id } });
  let showSettings = false;
  let cleanup = () => {};

  const render = () => {
    const focusables = () => [...tile.querySelectorAll('button, input, select, textarea')];
    const focusedAt = tile.contains(document.activeElement) ? focusables().indexOf(document.activeElement) : -1;
    cleanup();
    const st = widgetState(def);
    tile.classList.toggle('off', !st.enabled);
    tile.classList.toggle('flipped', showSettings);
    const cog = h('button.icon-btn', {
      type: 'button', 'aria-label': `${def.name} settings`, 'aria-expanded': String(showSettings),
      onclick: () => { showSettings = !showSettings; render(); },
    }, icon(showSettings ? 'close' : 'cog', 17));
    const head = h('header.wtile-head',
      h('div', h('h3', def.name), h('p.w-sub', def.description)),
      h('div.wtile-actions', cog, toggle(st.enabled, (on) => updateWidget(def.id, { enabled: on }), `Show ${def.name}`)));

    if (showSettings) {
      const sizes = def.sizes.length > 1
        ? optionRow('Size', segmented(def.sizes.map((s) => [s, SIZE_LABEL[s]]), st.size, (size) => updateWidget(def.id, { size }), 'Size'))
        : null;
      const opts = def.options
        .filter((o) => !o.showIf || o.showIf(st.options))
        .map((o) => optionControl(o, st.options[o.key], (v) => updateWidget(def.id, { options: { [o.key]: v } })));
      tile.replaceChildren(head, h('div.wtile-settings', sizes, opts,
        !sizes && !opts.length ? h('p.w-sub', 'No settings for this widget.') : null));
      cleanup = () => {};
    } else {
      const p = preview(def, st);
      tile.replaceChildren(p.stage, head);
      cleanup = p.destroy;
    }
    if (focusedAt >= 0) (focusables()[focusedAt] || tile.querySelector('button'))?.focus();
  };
  render();
  onDestroy(() => cleanup());
  return { tile, render };
}

const optionRow = (label, control) => h('div.field', h('span.field-label', label), control);

export async function openWidgetEditor({ onEditLayout, isMobile }) {
  const widgets = await loadAllWidgets();
  const destroyers = [];
  const tiles = widgets.map((def) => widgetTile(def, (fn) => destroyers.push(fn)));
  const byId = new Map(widgets.map((w, i) => [w.id, tiles[i]]));

  const layoutBtn = h('button.btn', { type: 'button', disabled: isMobile(),
    title: isMobile() ? 'Layout editing needs a wider screen' : null,
    onclick: () => { modal.close(); onEditLayout(); } }, icon('move', 15), 'Edit layout');
  const resetBtn = h('button.btn', { type: 'button', onclick: () => {
    if (confirm('Reset all widgets to their default settings and positions? Notes are kept.')) resetAllWidgets();
  } }, icon('reset', 15), 'Reset to default');

  const modal = openModal({
    title: 'Widgets',
    subtitle: 'Turn widgets on or off, change their size, or move them around the home screen.',
    className: 'widget-editor',
    actions: [layoutBtn, resetBtn],
    body: h('div.wtile-grid', tiles.map((t) => t.tile)),
    onClose: () => { off(); destroyers.forEach((fn) => fn()); },
  });

  const off = onWidgetChange((id) => {
    if (id) byId.get(id)?.render(); else tiles.forEach((t) => t.render());
  });
}

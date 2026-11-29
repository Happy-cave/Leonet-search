// Glass overlay used by Settings and the widget editor. Esc / backdrop closes,
// focus is kept inside and restored afterwards.
import { h, icon } from '../core/dom.js';

const stack = [];

export function openModal({ title, subtitle, body, actions = [], className = '', side = false, onClose }) {
  const before = document.activeElement;
  let open = true;
  const closeBtn = h('button.icon-btn', { type: 'button', 'aria-label': 'Close', onclick: () => close() }, icon('close', 18));
  const titleId = 'mt' + Date.now();
  const panel = h('div.modal-panel.glass.glass-strong', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
    h('header.modal-head',
      h('div', h('h2', { id: titleId }, title), subtitle ? h('p.w-sub', subtitle) : null),
      h('div.modal-actions', actions, closeBtn)),
    h('div.modal-body', body));
  const root = h('div.modal' + (side ? '.modal-side' : '') + (className ? '.' + className : ''),
    { onmousedown: (e) => { if (e.target === root) close(); } }, panel);

  const onKey = (e) => {
    if (stack.at(-1) !== root) return; // only the top-most modal reacts
    if (e.key === 'Escape' && !document.body.classList.contains('layout-edit')) { e.stopPropagation(); close(); return; }
    if (e.key !== 'Tab') return;
    if (!panel.contains(document.activeElement)) { e.preventDefault(); closeBtn.focus(); return; }
    const f = [...panel.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
      .filter((el) => !el.disabled && el.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
  };
  document.addEventListener('keydown', onKey, true);
  document.body.append(root);
  stack.push(root);
  document.body.classList.add('modal-open');
  requestAnimationFrame(() => { root.classList.add('in'); closeBtn.focus(); });

  function close() {
    if (!open) return;
    open = false;
    onClose?.();
    root.remove();
    document.removeEventListener('keydown', onKey, true);
    stack.splice(stack.indexOf(root), 1);
    if (!stack.length) document.body.classList.remove('modal-open');
    before?.focus?.();
  }
  return { close, isOpen: () => open, root };
}

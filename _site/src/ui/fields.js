// Form controls shared by Settings and the widget editor.
import { h } from '../core/dom.js';

let uid = 0;

export function toggle(checked, onChange, label) {
  const input = h('input', { type: 'checkbox', checked, role: 'switch', 'aria-label': label,
    onchange: (e) => onChange(e.target.checked) });
  return h('label.switch-wrap', input, h('span.switch', { 'aria-hidden': 'true' }));
}

export function segmented(choices, value, onChange, label) {
  const name = 'seg' + uid++;
  return h('div.segmented', { role: 'radiogroup', 'aria-label': label },
    choices.map(([v, text]) => h('label',
      h('input', { type: 'radio', name, value: v, checked: v === value, onchange: () => onChange(v) }),
      h('span', text))));
}

export function field(label, control, hint) {
  const id = 'f' + uid++;
  const ctl = control.matches?.('input, select, textarea') ? control : control.querySelector?.('input, select, textarea');
  if (ctl && !ctl.id && control.tagName !== 'DIV') ctl.id = id;
  return h('div.field',
    h('label.field-label', { htmlFor: ctl?.id || null }, label),
    control,
    hint ? h('p.field-hint', hint) : null);
}

/** Slider with a live value label. format(v) -> text. */
export function range({ min, max, step = 1, value, onInput, label, format = String }) {
  const out = h('output.range-value', format(value));
  const input = h('input.range', { type: 'range', min, max, step, value, 'aria-label': label });
  input.addEventListener('input', () => { out.textContent = format(Number(input.value)); onInput(Number(input.value)); });
  return h('div.range-row', input, out);
}

/** Widget option -> control. */
export function optionControl(opt, value, onChange) {
  if (opt.type === 'toggle') return h('div.field.field-inline', h('span.field-label', opt.label), toggle(!!value, onChange, opt.label));
  if (opt.type === 'select') {
    if (opt.choices.length <= 3) return field(opt.label, segmented(opt.choices, String(value), onChange, opt.label));
    return field(opt.label, h('select.input', { onchange: (e) => onChange(e.target.value) },
      opt.choices.map(([v, t]) => h('option', { value: v, selected: String(v) === String(value) }, t))));
  }
  if (opt.type === 'number') {
    const input = h('input.input', { type: 'number', min: opt.min, max: opt.max, step: opt.step || 1, value: value ?? '' });
    input.addEventListener('change', () => { const n = Number(input.value); if (Number.isFinite(n)) onChange(Math.min(opt.max ?? n, Math.max(opt.min ?? n, n))); });
    return field(opt.label, input, opt.hint);
  }
  const input = h('input.input', { type: opt.type === 'date' ? 'date' : 'text', value: value ?? '', placeholder: opt.placeholder || '' });
  input.addEventListener('change', () => onChange(input.value.trim()));
  return field(opt.label, input, opt.hint);
}

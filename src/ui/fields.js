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

/** Widget option -> control. */
export function optionControl(opt, value, onChange) {
  if (opt.type === 'toggle') return h('div.field.field-inline', h('span.field-label', opt.label), toggle(!!value, onChange, opt.label));
  if (opt.type === 'select') {
    if (opt.choices.length <= 3) return field(opt.label, segmented(opt.choices, String(value), onChange, opt.label));
    return field(opt.label, h('select.input', { onchange: (e) => onChange(e.target.value) },
      opt.choices.map(([v, t]) => h('option', { value: v, selected: String(v) === String(value) }, t))));
  }
  const input = h('input.input', { type: 'text', value: value ?? '', placeholder: opt.placeholder || '' });
  input.addEventListener('change', () => onChange(input.value.trim()));
  return field(opt.label, input);
}

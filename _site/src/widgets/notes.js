// To-do list or a free-form note. Saved in this browser only.
import { h, icon } from '../core/dom.js';

const SAMPLE = [
  { id: 1, text: 'Reply to Sam', done: true },
  { id: 2, text: 'Book train tickets', done: false },
  { id: 3, text: 'Water the plants', done: false },
];

export default {
  id: 'notes',
  name: 'Notes',
  description: 'A to-do list or a quick note, kept in this browser.',
  sizes: ['s', 'm', 'l'],
  defaults: {
    enabled: true, size: 'm',
    options: { mode: 'todo', title: 'To do' },
    pos: { ax: 'right', ay: 'bottom', x: 32, y: 96 },
  },
  options: [
    { key: 'mode', label: 'Type', type: 'select', choices: [['todo', 'To-do list'], ['note', 'Note']] },
    { key: 'title', label: 'Title', type: 'text', placeholder: 'To do' },
  ],
  mount(el, ctx) {
    const { options: o, data } = ctx;
    const title = h('div.w-title', o.title || (o.mode === 'note' ? 'Note' : 'To do'));

    if (o.mode === 'note') {
      const ta = h('textarea.note-text', {
        placeholder: 'Write something…', value: ctx.preview ? 'Ideas for the weekend…' : data.get('note', ''),
        readOnly: ctx.preview, 'aria-label': 'Note',
      });
      let t;
      ta.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => data.set('note', ta.value), 250); });
      el.replaceChildren(h('div.notes.size-' + ctx.size, title, ta));
      return {};
    }

    let items = ctx.preview ? SAMPLE : data.get('todos', []);
    const save = () => { if (!ctx.preview) data.set('todos', items); };
    const listEl = h('ul.todo-list');
    const input = h('input.todo-input', { placeholder: 'Add a task', 'aria-label': 'Add a task', maxLength: 140, disabled: ctx.preview });
    const count = h('span.w-sub.todo-count');

    const render = () => {
      listEl.replaceChildren(...items.map((it) => h('li.todo' + (it.done ? '.done' : ''),
        h('label',
          h('input', { type: 'checkbox', checked: it.done, disabled: ctx.preview,
            onchange: () => { it.done = !it.done; save(); render(); } }),
          h('span.check', icon('check', 12)),
          h('span.todo-text', it.text)),
        h('button.todo-del', { type: 'button', 'aria-label': `Delete “${it.text}”`,
          onclick: () => { items = items.filter((x) => x !== it); save(); render(); } }, icon('close', 13)))));
      const left = items.filter((x) => !x.done).length;
      count.textContent = items.length ? `${left} left` : '';
      if (!items.length) listEl.append(h('li.todo-empty.w-sub', 'Nothing to do.'));
    };
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || !input.value.trim()) return;
      items.push({ id: Date.now(), text: input.value.trim(), done: false });
      input.value = '';
      save(); render();
      listEl.lastElementChild?.scrollIntoView({ block: 'nearest' });
    });
    render();
    el.replaceChildren(h('div.notes.size-' + ctx.size, h('div.w-row', title, count), listEl, input));
    return {};
  },
};

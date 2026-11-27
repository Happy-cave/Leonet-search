// "?" opens a small list of keyboard shortcuts.
import { h } from '../core/dom.js';
import { openModal } from './modal.js';

const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const MOD = mac ? '⌘' : 'Ctrl';
const ALT = mac ? '⌥' : 'Alt';

const ROWS = [
  [['/'], 'Focus the search box'],
  [['↑', '↓'], 'Move through suggestions'],
  [['Tab'], 'Put the highlighted suggestion in the box'],
  [[MOD, 'Enter'], 'Search in a new tab'],
  [['Shift', 'Delete'], 'Remove the highlighted search from history'],
  [[ALT, '1–9'], 'Open quick link 1 to 9 (add Shift for a new tab)'],
  [['!gh', '!yt', '!w'], 'Bangs: search a site directly (at the start or end)'],
  [['12*4'], 'Quick maths: Enter copies the result'],
  [['?'], 'Show this list'],
  [['Esc'], 'Close menus and panels'],
];

export function openShortcuts() {
  return openModal({
    title: 'Keyboard shortcuts',
    className: 'shortcuts',
    body: h('dl.kbd-list', ROWS.map(([keys, what]) => [
      h('dt', keys.map((k) => h('kbd', k))),
      h('dd', what),
    ])),
  });
}

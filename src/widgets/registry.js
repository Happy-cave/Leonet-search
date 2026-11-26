// Widget registry. To add a widget: create src/widgets/<name>.js that default-
// exports a definition (see clock.js for the smallest example) and add it here.
//
// Definition shape:
// {
//   id, name, description,
//   sizes: ['s', 'm', 'l'],               // allowed Apple-style sizes
//   defaults: { enabled, size, options, pos: { ax: 'left'|'right', ay: 'top'|'bottom', x, y } },
//   options: [{ key, label, type: 'toggle'|'select'|'text', choices?: [[value, label]] }],
//   mount(el, ctx) -> { update?(ctx), destroy?() }
// }
// ctx = { size, options, preview, data: { get(key, fallback), set(key, value) }, setOptions(patch) }

import clock from './clock.js';
import calendar from './calendar.js';
import weather from './weather.js';
import notes from './notes.js';
import topsites from './topsites.js';

export const widgets = [clock, calendar, weather, notes, topsites];
export const getWidget = (id) => widgets.find((w) => w.id === id);

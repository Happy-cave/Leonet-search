// Widget registry. To add a widget:
//   1. create src/widgets/<name>.js that default-exports a definition
//      (see clock.js for the smallest example),
//   2. add one line to LOADERS below (the order is the order on phones and in the editor),
//   3. if it should be on for new visitors, add its id to DEFAULT_ON too.
// Widgets load only when they're switched on, so extra widgets cost nothing at startup.
//
// Definition shape:
// {
//   id, name, description,
//   sizes: ['s', 'm', 'l'],               // allowed Apple-style sizes
//   defaults: { enabled, size, options, pos: { ax: 'left'|'right', ay: 'top'|'bottom', x, y } },
//   options: [{ key, label, type: 'toggle'|'select'|'text'|'number'|'date', choices?: [[value, label]] }],
//   mount(el, ctx) -> { update?(ctx), destroy?() }
// }
// ctx = { size, options, preview, data: { get(key, fallback), set(key, value) }, setOptions(patch) }

const LOADERS = {
  clock: () => import('./clock.js'),
  worldclock: () => import('./worldclock.js'),
  calendar: () => import('./calendar.js'),
  countdown: () => import('./countdown.js'),
  weather: () => import('./weather.js'),
  timer: () => import('./timer.js'),
  notes: () => import('./notes.js'),
  topsites: () => import('./topsites.js'),
};

/** Must match each widget's defaults.enabled (checked by tests/widgets.test.mjs). */
export const DEFAULT_ON = new Set(['clock', 'calendar', 'notes']);

export const widgetIds = Object.keys(LOADERS);

const loaded = new Map();

/** Loads one widget definition (cached). */
export async function loadWidget(id) {
  if (!loaded.has(id)) loaded.set(id, LOADERS[id]().then((m) => m.default));
  return loaded.get(id);
}

/** Loads every widget (the editor needs them all). */
export const loadAllWidgets = () => Promise.all(widgetIds.map(loadWidget));

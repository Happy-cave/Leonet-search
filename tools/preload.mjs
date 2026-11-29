// Keeps the modulepreload list in index.html's inline script in sync with the
// modules src/main.js loads at startup, so the browser fetches them in
// parallel instead of discovering them one import at a time.
//
//   node tools/preload.mjs          rewrite index.html
//   node tools/preload.mjs --check  exit 1 if index.html is out of date
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const START = '// modulepreload:start';
const END = '// modulepreload:end';

/** Static imports reachable from main.js (dynamic import() is skipped on purpose). */
export function startupModules(entry = join(ROOT, 'src/main.js')) {
  const seen = new Set();
  const walk = (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    const src = readFileSync(file, 'utf8');
    for (const m of src.matchAll(/^\s*import\s[^'"]*?from\s+['"](\.[^'"]+)['"]/gm)) walk(resolve(dirname(file), m[1]));
    for (const m of src.matchAll(/^\s*import\s+['"](\.[^'"]+)['"]/gm)) walk(resolve(dirname(file), m[1]));
  };
  walk(entry);
  // Widgets that are on for new visitors load right away too (they're dynamic
  // imports in registry.js, so the walk above doesn't see them).
  const registry = join(ROOT, 'src/widgets/registry.js');
  const on = readFileSync(registry, 'utf8').match(/DEFAULT_ON = new Set\(\[([^\]]*)\]\)/);
  for (const id of on ? on[1].match(/[\w-]+/g) || [] : []) walk(join(ROOT, 'src/widgets', id + '.js'));
  return [...seen].map((f) => relative(ROOT, f).split('\\').join('/')).sort();
}

export function preloadBlock() {
  const mods = startupModules().filter((f) => f !== 'src/main.js');
  const list = mods.map((f) => `'${f}',`).join('\n        ');
  return `${START}\n      var mods = [\n        ${list}\n      ];\n      ${END}`;
}

export function currentBlock(html) {
  const a = html.indexOf(START), b = html.indexOf(END);
  return a < 0 || b < 0 ? null : html.slice(a, b + END.length);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = join(ROOT, 'index.html');
  const html = readFileSync(file, 'utf8');
  const block = currentBlock(html);
  if (!block) { console.error(`index.html needs ${START} … ${END} markers`); process.exit(1); }
  if (process.argv.includes('--check')) {
    if (block !== preloadBlock()) { console.error('modulepreload list is out of date: run node tools/preload.mjs'); process.exit(1); }
    console.log('modulepreload list is up to date');
  } else {
    writeFileSync(file, html.replace(block, preloadBlock()));
    console.log(`wrote ${startupModules().length - 1} modulepreload links`);
  }
}

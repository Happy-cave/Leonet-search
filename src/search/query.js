// Turns what the user typed into a destination URL. Pure functions — easy to test.

/** "!gh react" or "react !gh" -> { bang: 'gh', terms: 'react' } */
export function parseBang(input, bangs) {
  const m = input.match(/(?:^|\s)!(\w+)(?=\s|$)/);
  if (!m || !bangs[m[1].toLowerCase()]) return null;
  const terms = (input.slice(0, m.index) + ' ' + input.slice(m.index + m[0].length)).trim();
  return { bang: m[1].toLowerCase(), terms };
}

/** Looks like a URL or a bare domain (no spaces, has a dot / localhost / port). */
export function asUrl(input) {
  const s = input.trim();
  if (!s || /\s/.test(s)) return null;
  if (/^[a-z][\w+.-]*:\/\//i.test(s)) return s;
  if (/^(localhost|\d{1,3}(\.\d{1,3}){3})(:\d+)?(\/.*)?$/i.test(s)) return 'http://' + s;
  if (/^[\w-]+(\.[\w-]+)*\.[a-z]{2,}(:\d+)?([/?#].*)?$/i.test(s)) return 'https://' + s;
  return null;
}

export function fill(template, terms) {
  if (!terms) return new URL(template.replace('%s', '')).origin;
  return template.replace('%s', encodeURIComponent(terms));
}

export function resolve(input, { engine, bangs }) {
  const bang = parseBang(input, bangs);
  if (bang) return fill(bangs[bang.bang].url, bang.terms);
  const url = asUrl(input);
  if (url) return url;
  return fill(engine.url, input.trim());
}

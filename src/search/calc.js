// Tiny, safe calculator for the search box (no eval).
// Supports + - * / ^, ×, ÷, parentheses, "15%" (= 0.15), pi, e and
// sqrt abs round floor ceil sin cos tan log (base 10) ln.

const FUNCS = {
  sqrt: Math.sqrt, abs: Math.abs, round: Math.round, floor: Math.floor, ceil: Math.ceil,
  sin: Math.sin, cos: Math.cos, tan: Math.tan, log: Math.log10, ln: Math.log,
};
const CONSTS = { pi: Math.PI, e: Math.E };

function tokenize(s) {
  const out = [];
  const re = /\s*(?:(\d+(?:\.\d*)?|\.\d+)|([a-z]+)|(\*\*|[-+*/^%()×÷x]))/giy;
  let m;
  while (re.lastIndex < s.length) {
    const at = re.lastIndex;
    m = re.exec(s);
    if (!m || m.index !== at) { if (/^\s*$/.test(s.slice(at))) break; return null; }
    if (m[1]) out.push({ t: 'num', v: parseFloat(m[1]) });
    else if (m[2]) {
      const w = m[2].toLowerCase();
      if (w === 'x') out.push({ t: 'op', v: '*' });
      else out.push({ t: 'id', v: w });
    } else {
      const op = { '×': '*', 'x': '*', 'X': '*', '÷': '/', '**': '^' }[m[3]] || m[3];
      out.push({ t: 'op', v: op });
    }
  }
  return out;
}

export function evaluate(input) {
  const toks = tokenize(input);
  if (!toks || !toks.length) return null;
  let i = 0;
  const peek = () => toks[i];
  const isOp = (v) => peek()?.t === 'op' && peek().v === v;

  const expr = () => {
    let v = term();
    while (isOp('+') || isOp('-')) v = toks[i++].v === '+' ? v + term() : v - term();
    return v;
  };
  const term = () => {
    let v = unary();
    while (isOp('*') || isOp('/')) v = toks[i++].v === '*' ? v * unary() : v / unary();
    return v;
  };
  const unary = () => {
    if (isOp('-')) { i++; return -unary(); }
    if (isOp('+')) { i++; return unary(); }
    return power();
  };
  const power = () => {
    const base = postfix();
    if (isOp('^')) { i++; return base ** unary(); }
    return base;
  };
  const postfix = () => {
    let v = primary();
    while (isOp('%')) { i++; v /= 100; }
    return v;
  };
  const primary = () => {
    const tk = toks[i++];
    if (!tk) throw 0;
    if (tk.t === 'num') return tk.v;
    if (tk.t === 'op' && tk.v === '(') { const v = expr(); if (!isOp(')')) throw 0; i++; return v; }
    if (tk.t === 'id' && tk.v in CONSTS) return CONSTS[tk.v];
    if (tk.t === 'id' && tk.v in FUNCS) {
      if (!isOp('(')) throw 0;
      i++; const v = expr(); if (!isOp(')')) throw 0; i++;
      return FUNCS[tk.v](v);
    }
    throw 0;
  };

  try {
    const v = expr();
    return i === toks.length && Number.isFinite(v) ? v : null;
  } catch { return null; }
}

/** Only treat input as maths when it clearly is: has an operator or function and a digit. */
export function calc(input) {
  const s = input.trim().replace(/^=/, '').trim();
  if (!s || !/\d/.test(s)) return null;
  if (!/[-+*/^%()×÷]|\d\s*x\s*\d|\b(sqrt|abs|round|floor|ceil|sin|cos|tan|log|ln)\b/i.test(s)) return null;
  if (/^[\d.]+$/.test(s)) return null;
  const v = evaluate(s);
  if (v == null) return null;
  return { value: v, text: format(v) };
}

export function format(v) {
  const r = Number(v.toPrecision(12));
  if (Math.abs(r) >= 1e15 || (r !== 0 && Math.abs(r) < 1e-9)) return r.toExponential(6).replace(/\.?0+e/, 'e');
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 10 }).format(r);
}

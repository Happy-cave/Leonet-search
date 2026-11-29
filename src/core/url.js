// Turns what someone typed ("example.com", "https://x.y/") into a clean http(s) URL, or ''.
export function normaliseUrl(v) {
  v = String(v || '').trim();
  if (!v) return '';
  if (!/^[a-z][\w+.-]*:/i.test(v)) v = 'https://' + v;
  try {
    const u = new URL(v);
    if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.') && u.hostname !== 'localhost') return '';
    return u.href.replace(/\/$/, '');
  } catch { return ''; }
}

/** A readable default name: "en.wikipedia.org" -> "Wikipedia", "github.com" -> "Github". */
export function nameFromUrl(url) {
  try {
    const parts = new URL(url).hostname.replace(/^www\./, '').split('.');
    const core = parts.length > 2 && parts[0].length <= 3 ? parts[1] : parts[0];
    return core.charAt(0).toUpperCase() + core.slice(1);
  } catch { return url; }
}

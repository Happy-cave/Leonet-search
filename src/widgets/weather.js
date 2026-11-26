// Weather from Open-Meteo (no API key). Location is only requested once this
// widget is enabled, and coordinates are rounded to ~1 km before being sent.
import { config } from '../config.js';
import { h } from '../core/dom.js';

const CODES = {
  0: ['Clear', 'sun'], 1: ['Mostly clear', 'sun'], 2: ['Partly cloudy', 'partly'], 3: ['Overcast', 'cloud'],
  45: ['Fog', 'fog'], 48: ['Fog', 'fog'], 51: ['Light drizzle', 'rain'], 53: ['Drizzle', 'rain'], 55: ['Drizzle', 'rain'],
  56: ['Freezing drizzle', 'rain'], 57: ['Freezing drizzle', 'rain'], 61: ['Light rain', 'rain'], 63: ['Rain', 'rain'],
  65: ['Heavy rain', 'rain'], 66: ['Freezing rain', 'rain'], 67: ['Freezing rain', 'rain'], 71: ['Light snow', 'snow'],
  73: ['Snow', 'snow'], 75: ['Heavy snow', 'snow'], 77: ['Snow grains', 'snow'], 80: ['Showers', 'rain'],
  81: ['Showers', 'rain'], 82: ['Heavy showers', 'rain'], 85: ['Snow showers', 'snow'], 86: ['Snow showers', 'snow'],
  95: ['Thunderstorm', 'storm'], 96: ['Thunderstorm', 'storm'], 99: ['Thunderstorm', 'storm'],
};

const GLYPHS = {
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
  cloud: '<path d="M7 18h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7 9.5 4.25 4.25 0 0 0 7 18z"/>',
  partly: '<path d="M8.5 4.5v1.3M3.6 9.4h1.3M5 6l.9.9M12 6l-.9.9"/><path d="M5.8 11.6A3.3 3.3 0 0 1 11.4 8"/><path d="M9 19h8a3.5 3.5 0 0 0 .5-6.96A4.8 4.8 0 0 0 9 11.5a3.75 3.75 0 0 0 0 7.5z"/>',
  rain: '<path d="M7 14h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7 5.5 4.25 4.25 0 0 0 7 14z"/><path d="M8 17l-1 2.5M12 17l-1 2.5M16 17l-1 2.5"/>',
  snow: '<path d="M7 14h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7 5.5 4.25 4.25 0 0 0 7 14z"/><path d="M8 18h.01M12 19.5h.01M16 18h.01M10 21h.01M14 21h.01"/>',
  storm: '<path d="M7 14h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7 5.5 4.25 4.25 0 0 0 7 14z"/><path d="M12.5 14.5l-2 3.5h3l-2 3.5"/>',
  fog: '<path d="M4 9h16M6 13h12M4 17h16"/>',
};

function glyph(kind, night, size = 22) {
  const k = night && kind === 'sun' ? 'moon' : kind;
  const s = h('span.icon.wx-icon');
  s.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GLYPHS[k] || GLYPHS.cloud}</svg>`;
  return s;
}

const SAMPLE = {
  place: 'Lisbon',
  current: { temperature_2m: 19, weather_code: 2, is_day: 1, apparent_temperature: 18, wind_speed_10m: 12 },
  daily: { time: ['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04', '2026-01-05'], weather_code: [2, 61, 3, 0, 1], temperature_2m_max: [21, 18, 19, 22, 23], temperature_2m_min: [14, 12, 13, 14, 15] },
};

const round = (n) => Math.round(n * 100) / 100;

function getPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Geolocation is not available'));
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: round(p.coords.latitude), lon: round(p.coords.longitude) }),
      (e) => reject(e), { maximumAge: 60 * 60 * 1000, timeout: 15000 });
  });
}

async function geocode(name) {
  const u = new URL(config.weather.geocodingApi);
  u.search = new URLSearchParams({ name, count: '1', format: 'json' });
  const r = await fetch(u, { referrerPolicy: 'no-referrer', credentials: 'omit' });
  if (!r.ok) throw new Error('City lookup failed');
  const j = await r.json();
  const hit = j.results?.[0];
  if (!hit) throw new Error(`No place called “${name}”`);
  return { lat: round(hit.latitude), lon: round(hit.longitude), place: hit.name };
}

async function forecast({ lat, lon }, units) {
  const u = new URL(config.weather.forecastApi);
  u.search = new URLSearchParams({
    latitude: lat, longitude: lon, timezone: 'auto', forecast_days: '5',
    current: 'temperature_2m,weather_code,is_day,apparent_temperature,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    ...(units === 'f' ? { temperature_unit: 'fahrenheit', wind_speed_unit: 'mph' } : {}),
  });
  const r = await fetch(u, { referrerPolicy: 'no-referrer', credentials: 'omit' });
  if (!r.ok) throw new Error('Weather service unavailable');
  return r.json();
}

export default {
  id: 'weather',
  name: 'Weather',
  description: 'Current conditions and forecast from Open-Meteo. Asks for your location only when turned on.',
  sizes: ['s', 'm'],
  defaults: {
    enabled: false, size: 's',
    options: { source: 'auto', city: '', units: 'c' },
    pos: { ax: 'left', ay: 'bottom', x: 32, y: 64 },
  },
  options: [
    { key: 'source', label: 'Location', type: 'select', choices: [['auto', 'Use my location'], ['city', 'A city I choose']] },
    { key: 'city', label: 'City', type: 'text', placeholder: 'e.g. London', showIf: (o) => o.source === 'city' },
    { key: 'units', label: 'Units', type: 'select', choices: [['c', '°C'], ['f', '°F']] },
  ],
  mount(el, ctx) {
    const { options: o, data, size } = ctx;
    let alive = true;
    const credit = h('a.w-credit', { href: 'https://open-meteo.com/', target: '_blank', rel: 'noopener' },
      size === 's' ? 'Open-Meteo.com' : 'Weather data by Open-Meteo.com');

    const show = (w, place) => {
      const c = w.current, d = w.daily;
      const [label, kind] = CODES[c.weather_code] || ['—', 'cloud'];
      const night = !c.is_day;
      el.replaceChildren(h('div.weather.size-' + size,
        h('div.wx-top', h('div.wx-place', place), glyph(kind, night)),
        h('div.wx-temp', `${Math.round(c.temperature_2m)}°`),
        h('div.w-sub', label),
        h('div.w-sub', `H ${Math.round(d.temperature_2m_max[0])}°  L ${Math.round(d.temperature_2m_min[0])}°`),
        size === 'm' ? h('div.wx-days', d.time.slice(1, 5).map((t, i) => h('div.wx-day',
          h('span', new Date(t + 'T12:00').toLocaleDateString(undefined, { weekday: 'short' })),
          glyph((CODES[d.weather_code[i + 1]] || [])[1] || 'cloud', false, 18),
          h('span', `${Math.round(d.temperature_2m_max[i + 1])}°`)))) : null,
        credit));
    };
    const message = (text, action) => el.replaceChildren(h('div.weather.wx-msg',
      h('div.w-title', 'Weather'), h('p.w-sub', text), action, credit));

    if (ctx.preview) { show(SAMPLE, SAMPLE.place); return {}; }

    (async () => {
      try {
        message('Loading…');
        let loc;
        if (o.source === 'city') {
          if (!o.city.trim()) return message('Choose a city in this widget’s settings.');
          loc = data.get('city', null);
          if (!loc || loc.query !== o.city) {
            loc = { ...(await geocode(o.city)), query: o.city };
            data.set('city', loc);
          }
        } else {
          loc = await getPosition();
        }
        const key = `${loc.lat},${loc.lon},${o.units}`;
        const cache = data.get('cache', null);
        let w;
        if (cache && cache.key === key && Date.now() - cache.at < config.weather.cacheMinutes * 60_000) w = cache.data;
        else {
          w = await forecast(loc, o.units);
          data.set('cache', { key, at: Date.now(), data: w });
        }
        const place = loc.place || (w.timezone || '').split('/').pop().replace(/_/g, ' ') || 'Your location';
        if (alive) show(w, place);
      } catch (e) {
        if (!alive) return;
        const denied = e && e.code === 1;
        message(denied
          ? 'Location is blocked. Allow it in your browser, or pick a city in this widget’s settings.'
          : (e.message || 'Could not load the weather.'));
      }
    })();
    return { destroy: () => { alive = false; } };
  },
};

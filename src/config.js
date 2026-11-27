// Leonet Search — defaults.
// Everything here can be overridden per visitor in Settings (saved in localStorage).
// Fork-friendly: change these to ship your own defaults.

export const config = {
  brand: 'Leonet Search',
  madeBy: 'Imbellish',
  madeByUrl: 'https://github.com/Happy-cave/Leonet-search',
  repoUrl: 'https://github.com/Happy-cave/Leonet-search',
  disclaimer:
    'Independent project. Not affiliated with or endorsed by Google or any other third-party brand.',

  // Prefix for every localStorage key and the IndexedDB name.
  storagePrefix: 'leonet-search',

  theme: 'auto', // 'auto' (match wallpaper) | 'light' | 'dark'
  engine: 'google',
  openLinksInNewTab: false,

  engines: {
    google: { name: 'Google', url: 'https://www.google.com/search?q=%s' },
    duckduckgo: { name: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=%s' },
    bing: { name: 'Bing', url: 'https://www.bing.com/search?q=%s' },
    brave: { name: 'Brave', url: 'https://search.brave.com/search?q=%s' },
    startpage: { name: 'Startpage', url: 'https://www.startpage.com/do/search?q=%s' },
    ecosia: { name: 'Ecosia', url: 'https://www.ecosia.org/search?q=%s' },
  },

  // Type "!gh react" or "react !gh". Add your own here.
  bangs: {
    gh: { name: 'GitHub', url: 'https://github.com/search?q=%s' },
    yt: { name: 'YouTube', url: 'https://www.youtube.com/results?search_query=%s' },
    w: { name: 'Wikipedia', url: 'https://en.wikipedia.org/w/index.php?search=%s' },
    mdn: { name: 'MDN', url: 'https://developer.mozilla.org/en-US/search?q=%s' },
    npm: { name: 'npm', url: 'https://www.npmjs.com/search?q=%s' },
    so: { name: 'Stack Overflow', url: 'https://stackoverflow.com/search?q=%s' },
  },

  links: [
    { name: 'GitHub', url: 'https://github.com' },
    { name: 'YouTube', url: 'https://www.youtube.com' },
    { name: 'Wikipedia', url: 'https://en.wikipedia.org' },
    { name: 'Reddit', url: 'https://www.reddit.com' },
    { name: 'MDN', url: 'https://developer.mozilla.org' },
    { name: 'Hacker News', url: 'https://news.ycombinator.com' },
    { name: 'Stack Overflow', url: 'https://stackoverflow.com' },
  ],

  // Favicons are fetched by the visitor's browser. 'none' = letter tiles only.
  iconService: 'duckduckgo', // 'duckduckgo' | 'none'

  wallpaper: { type: 'preset', id: 'lake-clouds' },
  wallpaperRotation: 'off', // 'off' | 'tab' | 'daily'

  // Open-Meteo's free API is for non-commercial use. If you run a commercial
  // deployment, get a key at open-meteo.com and point this at the customer API.
  weather: {
    forecastApi: 'https://api.open-meteo.com/v1/forecast',
    geocodingApi: 'https://geocoding-api.open-meteo.com/v1/search',
    cacheMinutes: 30,
  },

  historyLimit: 60,

  // Pre-open the connection to your search engine when you focus the box, and
  // to a quick link when you point at it. Makes pages start loading sooner.
  warmConnections: true,
  customEngines: {},   // { id: { name, url } } — added in Settings → Search
  customBangs: {},     // { key: { name, url } }
  frost: 50,           // glass strength 0–100
  wallpaperDim: 0,     // darken the wallpaper 0–60 (%)
};

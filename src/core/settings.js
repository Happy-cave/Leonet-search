// Visitor preferences layered over config.js defaults.
import { config } from '../config.js';
import { store } from './store.js';

const PREF_KEYS = ['brand', 'theme', 'engine', 'openLinksInNewTab', 'iconService', 'links'];

export const prefs = {
  get(key) {
    return store.get('pref.' + key, config[key]);
  },
  set(key, value) {
    if (!PREF_KEYS.includes(key)) throw new Error('Unknown pref ' + key);
    store.set('pref.' + key, value);
  },
  reset(key) {
    store.remove('pref.' + key);
  },
  on(key, fn) {
    store.on('pref.' + key, () => fn(prefs.get(key)));
  },
};

export const engine = () => config.engines[prefs.get('engine')] || Object.values(config.engines)[0];
export const linkTarget = () => (prefs.get('openLinksInNewTab') ? '_blank' : '_self');

// Minimal IndexedDB key/value store for uploaded wallpapers (too big for localStorage).
import { config } from '../config.js';

let dbp;
function db() {
  dbp ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(config.storagePrefix, 1);
    req.onupgradeneeded = () => req.result.createObjectStore('files');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbp;
}

async function tx(mode, fn) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction('files', mode);
    const req = fn(t.objectStore('files'));
    t.oncomplete = () => resolve(req?.result);
    t.onerror = () => reject(t.error);
  });
}

export const files = {
  get: (key) => tx('readonly', (s) => s.get(key)).catch(() => undefined),
  put: (key, blob) => tx('readwrite', (s) => s.put(blob, key)),
  del: (key) => tx('readwrite', (s) => s.delete(key)).catch(() => {}),
};

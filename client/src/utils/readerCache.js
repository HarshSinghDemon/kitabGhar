const DB_NAME = 'kitabghar_reader_cache';
const STORE_NAME = 'binaries';
const DB_VERSION = 1;
const PROGRESS_PREFIX = 'kitabghar_progress_';
const PREFS_KEY = 'kitabghar_reader_prefs';

function openCacheDb() {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function getCachedBookBinary(ebookId, format) {
  const db = await openCacheDb();
  if (!db) return null;
  const key = `${ebookId}:${format}`;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result?.buffer || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function setCachedBookBinary(ebookId, format, buffer) {
  const db = await openCacheDb();
  if (!db || !buffer) return;
  const key = `${ebookId}:${format}`;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put({ buffer, cachedAt: Date.now() }, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export function getLocalProgress(ebookId) {
  try {
    const raw = localStorage.getItem(`${PROGRESS_PREFIX}${ebookId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveLocalProgress(ebookId, progress) {
  try {
    localStorage.setItem(
      `${PROGRESS_PREFIX}${ebookId}`,
      JSON.stringify({ ...progress, updatedAt: Date.now() })
    );
  } catch {
    // ignore storage quota errors
  }
}

export function getLocalReaderPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveLocalReaderPrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

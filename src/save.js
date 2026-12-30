/* =================================================================
   SAVES: the main copy, a rolling backup and safe storage access.
   Plain functions with no game state, so tests/save.test.js can run
   them in Node.
   ================================================================= */
/* storage that works when the browser blocks localStorage (some private modes); nothing then survives a reload */
function memoryStorage() {
  const m = new Map();
  return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); }, key: i => [...m.keys()][i] ?? null, get length() { return m.size; }, memory: true };
}
function safeStorage(get) {
  try { const s = get(); const probe = '__saltline_probe__'; s.setItem(probe, '1'); s.removeItem(probe); return s; } catch (e) { return memoryStorage(); }
}
/* numbers that JSON cannot hold (NaN, Infinity) are written as null; drop them so defaults apply on load */
function cleanSave(v) {
  if (Array.isArray(v)) return v.map(cleanSave);
  if (v && typeof v === 'object') { const o = {}; for (const [k, x] of Object.entries(v)) { if (typeof x === 'number' && !Number.isFinite(x)) continue; o[k] = cleanSave(x); } return o; }
  return v;
}
/* splits a save into progress and the settings named in keys, so each can be stored on its own */
function splitSave(obj, keys) {
  const progress = {}, settings = {};
  for (const [k, v] of Object.entries(obj || {})) (keys.includes(k) ? settings : progress)[k] = v;
  return { progress, settings };
}
function makeSaveStore(storage, key, now = () => Date.now()) {
  const BACKUP = key + '-backup';
  const read = k => { let t; try { t = storage.getItem(k); } catch (e) { return undefined; } if (!t) return null; try { return JSON.parse(t); } catch (e) { return undefined; } };
  const put = (k, v) => { try { storage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  return {
    key, backupKey: BACKUP, memory: !!storage.memory,
    /* from: 'main', 'backup' (main copy missing or damaged), 'none' (first run) */
    load() {
      const main = read(key);
      if (main && typeof main === 'object' && !Array.isArray(main)) return { data: main, from: 'main' };
      const bak = read(BACKUP);
      if (bak && bak.data && typeof bak.data === 'object') return { data: bak.data, from: 'backup', at: bak.at };
      return { data: null, from: main === undefined ? 'damaged' : 'none' };
    },
    write: obj => put(key, cleanSave(obj)),
    /* settings live under their own key, so a new game, a damaged save or an import leaves them alone */
    writeSettings: obj => put(key + '-settings', cleanSave(obj)),
    loadSettings: () => { const v = read(key + '-settings'); return v && typeof v === 'object' && !Array.isArray(v) ? v : null; },
    backup: obj => put(BACKUP, { at: now(), data: cleanSave(obj) }),
    readBackup: () => read(BACKUP),
  };
}

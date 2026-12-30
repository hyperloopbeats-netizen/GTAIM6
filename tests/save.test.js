const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./load');

const { makeSaveStore, memoryStorage, safeStorage, cleanSave, splitSave } = load('save.js', ['makeSaveStore', 'memoryStorage', 'safeStorage', 'cleanSave', 'splitSave']);
const plain = x => JSON.parse(JSON.stringify(x));

test('writes and loads the main copy', () => {
  const s = makeSaveStore(memoryStorage(), 'k');
  assert.equal(s.load().from, 'none');
  assert.equal(s.write({ money: 5 }), true);
  const r = s.load();
  assert.equal(r.from, 'main');
  assert.equal(r.data.money, 5);
});

test('NaN and Infinity are dropped instead of stored as null', () => {
  const st = memoryStorage(), s = makeSaveStore(st, 'k');
  s.write({ food: NaN, money: 3, ammo: [1, Infinity], home: { x: -Infinity, y: 2 } });
  const raw = JSON.parse(st.getItem('k'));
  assert.equal('food' in raw, false);
  assert.deepEqual(raw.home, { y: 2 });
  assert.deepEqual(raw.ammo, [1, null]);
  assert.deepEqual(JSON.parse(JSON.stringify(cleanSave({ a: { b: NaN, c: 1 } }))), { a: { c: 1 } });
});

test('falls back to the backup when the main copy is damaged', () => {
  const st = memoryStorage(), s = makeSaveStore(st, 'k', () => 1234);
  s.write({ money: 1 }); s.backup({ money: 900 });
  st.setItem('k', '{not json');
  const r = s.load();
  assert.equal(r.from, 'backup');
  assert.equal(r.data.money, 900);
  assert.equal(r.at, 1234);
});

test('reports a damaged save when there is no backup', () => {
  const st = memoryStorage(), s = makeSaveStore(st, 'k');
  st.setItem('k', '[[[');
  assert.deepEqual({ ...s.load() }, { data: null, from: 'damaged' });
});

test('a failed write returns false instead of throwing', () => {
  const full = { getItem: () => null, setItem: () => { throw new Error('QuotaExceededError'); }, removeItem() {} };
  const s = makeSaveStore(full, 'k');
  assert.equal(s.write({ money: 1 }), false);
  assert.equal(s.backup({ money: 1 }), false);
});

test('blocked storage falls back to memory', () => {
  const st = safeStorage(() => { throw new Error('SecurityError'); });
  assert.equal(st.memory, true);
  assert.equal(makeSaveStore(st, 'k').memory, true);
  const real = memoryStorage(); delete real.memory;
  assert.equal(safeStorage(() => real), real);
});

test('settings are kept apart from progress', () => {
  const st = memoryStorage(), s = makeSaveStore(st, 'k');
  const { progress, settings } = splitSave({ money: 9, gfx: 'low', noir: false }, ['gfx', 'noir']);
  assert.deepEqual(plain(progress), { money: 9 });
  assert.deepEqual(plain(settings), { gfx: 'low', noir: false });
  s.write(progress); s.writeSettings(settings);
  st.setItem('k', 'broken');                     // a damaged save...
  assert.deepEqual(plain(s.loadSettings()), { gfx: 'low', noir: false });   // ...leaves the settings alone
  assert.equal(makeSaveStore(memoryStorage(), 'k').loadSettings(), null);
});

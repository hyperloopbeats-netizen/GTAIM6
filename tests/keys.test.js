const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./load');

const { keyLabel, localKeys, localKeyList } = load('keys.js', ['keyLabel', 'localKeys', 'localKeyList']);

/* the letters that differ on a French AZERTY keyboard */
const azerty = new Map([['KeyQ', 'a'], ['KeyA', 'q'], ['KeyW', 'z'], ['KeyZ', 'w'], ['KeyM', ','], ['Semicolon', 'm'], ['KeyE', 'e']]);

test('labels follow the layout, then QWERTY names', () => {
  assert.equal(keyLabel('KeyQ', azerty), 'A');
  assert.equal(keyLabel('KeyE', azerty), 'E');
  assert.equal(keyLabel('KeyG', azerty), 'G');
  assert.equal(keyLabel('KeyG', null), 'G');
  assert.equal(keyLabel('Space', null), 'Space');
  assert.equal(keyLabel('ShiftLeft', azerty), 'Shift');
  assert.equal(keyLabel('Digit3', null), '3');
});

test('hints are renamed for AZERTY', () => {
  const name = code => keyLabel(code, azerty);
  assert.equal(localKeys('Get in the green sedan (E)', name), 'Get in the green sedan (E)');
  assert.equal(localKeys('Open the map (M)', name), 'Open the map (,)');
  assert.equal(localKeys('Q: next weapon', name), 'A: next weapon');
  assert.equal(localKeyList('WASD move / drive · Q next weapon · M map · Mouse look', name), 'ZQSD move / drive · A next weapon · , map · Mouse look');
});

test('ordinary words are left alone', () => {
  const name = code => keyLabel(code, azerty);
  const s = 'A banker left a yellow Vesper GT on the east side. Bring it here (fast).';
  assert.equal(localKeys(s, name), s);
});

test('a rebound key shows its new key', () => {
  const name = code => keyLabel(code === 'KeyE' ? 'KeyF' : code, null);
  assert.equal(localKeys('E: take the car', name), 'F: take the car');
});

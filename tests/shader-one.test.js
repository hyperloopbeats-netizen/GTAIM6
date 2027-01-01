const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./load');

const { SHADER_ONE_LEVELS: levels, validateShaderOneLevelConfig: check } = load('shader-one-config.js', ['SHADER_ONE_LEVELS', 'validateShaderOneLevelConfig']);

test('every level in the game passes the strict check', () => {
  for (const [name, level] of Object.entries(levels)) assert.doesNotThrow(() => check(level, { strict: true }), name);
});

test('strict mode rejects unknown fields and values out of range', () => {
  for (const level of [null, { arm: 3 }, { depth: 40 }, { speed: NaN }, { high: [1, 2, 0] }]) assert.throws(() => check(level, { strict: true }));
});

test('otherwise a bad field is reported and the default is kept', () => {
  const said = [];
  const out = check({ depth: 40, arms: 5 }, { warn: m => said.push(m) });
  assert.equal(out.depth, 5); assert.equal(out.arms, 5); assert.equal(said.length, 1);
});

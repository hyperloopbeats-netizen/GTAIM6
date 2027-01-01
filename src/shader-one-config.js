/* =================================================================
   SHADER ONE LEVELS: how the sun core looks in each part of the game,
   and the check that a level is well formed.
   Plain data and functions, tested in tests/shader-one.test.js.
   ================================================================= */
const SHADER_ONE_DEFAULT = {
  arms: 3, depth: 5, speed: 1,
  day: .4, night: .75,                       // strength of the core
  coverDay: .18, coverNight: .5,            // how much of the real sky it hides
  low: [.01, .1, .22], high: [.92, .52, .12], core: [1, .88, .55], shock: [.25, .65, 1],
};
const SHADER_ONE_LEVELS = {
  city: {},
  mission: { arms: 4, speed: 1.15 },
  portal: { arms: 6, speed: 1.6, day: .62, night: 1, high: [.2, .85, .9], core: [.75, 1, .95] },   // blended in near the objective beam
  boss1: { arms: 5, speed: 1.5, day: .7, night: .95, coverDay: .4, low: [.14, .02, .1], high: [.9, .2, .18] },
  boss2: { arms: 6, speed: 2, day: .8, night: 1, coverDay: .5, low: [.18, .01, .07], high: [1, .14, .12], core: [1, .6, .35] },
  boss3: { arms: 8, speed: 2.6, day: .9, night: 1, coverDay: .6, low: [.2, 0, .03], high: [1, .05, .05], core: [1, .45, .3], shock: [1, .35, .3] },
  interior: { day: 0, night: 0 },
};
const SHADER_ONE_RANGES = { arms: [2, 8], depth: [2, 10], speed: [0, 4], day: [0, 1], night: [0, 1], coverDay: [0, 1], coverNight: [0, 1] };
const SHADER_ONE_COLOURS = ['low', 'high', 'core', 'shock'];
/* returns a complete level. A bad or unknown field throws when strict (tests, #dev); otherwise it is reported
   through warn and the default is used, so a typo never stops the game */
function validateShaderOneLevelConfig(config, { strict = false, warn = () => {} } = {}) {
  const out = { ...SHADER_ONE_DEFAULT };
  const bad = text => { if (strict) throw new Error('Shader One level: ' + text); warn('Shader One level: ' + text); };
  if (!config || typeof config !== 'object' || Array.isArray(config)) { bad('the level is not an object'); return out; }
  for (const [key, value] of Object.entries(config)) {
    const range = SHADER_ONE_RANGES[key];
    if (range) {
      if (Number.isFinite(value) && value >= range[0] && value <= range[1]) out[key] = value;
      else bad(`${key} should be a number from ${range[0]} to ${range[1]}, not ${value}`);
    } else if (SHADER_ONE_COLOURS.includes(key)) {
      if (Array.isArray(value) && value.length === 3 && value.every(n => Number.isFinite(n) && n >= 0 && n <= 1)) out[key] = [...value];
      else bad(`${key} should be three numbers from 0 to 1`);
    } else bad(`unknown field ${key}`);
  }
  return out;
}

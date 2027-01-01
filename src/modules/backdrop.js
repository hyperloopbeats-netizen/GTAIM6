/* ================================================================================
   BACKDROP: puts the Shader One sun core in the sky and drives it from the game:
   music (bass), looking around (parallax), explosions (shockwaves), the objective
   beam (portal) and the boss fights (phases). It runs inside tick; no loop of its own
   ================================================================================ */
const hooksSun = {};
{
  const strict = location.hash === '#dev';
  const levels = {};
  const loadLevel = name => (levels[name] = validateShaderOneLevelConfig(SHADER_ONE_LEVELS[name], { strict, warn: m => console.warn(m) }));
  const loadLevels = () => { for (const name in SHADER_ONE_LEVELS) loadLevel(name); };
  loadLevels();

  const material = createShaderOneMaterial(), u = material.uniforms, quad = createShaderOneBackdrop(material);
  scene.add(quad); camera.layers.enable(1);
  /* phones and the Low setting run fewer fractal steps */
  const clampDepthMax = () => save.vfxQ === 'low' ? 4 : TOUCH ? 5 : 6;

  /* ---- level load: a new game and each mission check the levels again ---- */
  const _newGameSun = newGame; newGame = (...a) => { loadLevels(); return _newGameSun(...a); };
  const _startMissionSun = startMission; startMission = (...a) => { loadLevels(); return _startMissionSun(...a); };

  /* ---- bass: listen in on the game's own music and the music player ---- */
  const taps = new Map(), bins = new Uint8Array(32);
  const listen = (ac, node) => {
    if (!ac || !node || taps.has(node)) return;
    const an = ac.createAnalyser(); an.fftSize = 64; an.smoothingTimeConstant = .6; node.connect(an); taps.set(node, an);
  };
  function bassNow() {
    listen(Audio_.ctx, Audio_.musicOut); listen(music.ac, music.master);
    let best = 0;
    for (const an of taps.values()) { an.getByteFrequencyData(bins); best = Math.max(best, (bins[0] + bins[1] + bins[2]) / 765); }
    return best;
  }

  /* ---- shockwaves: from where the blast is on screen ---- */
  const at = new T.Vector3();
  let quiet = 0;
  function shockAt(x, y, z) {
    if (quiet > 0) return;
    quiet = .25;
    at.set(x, y, z).project(camera);
    const behind = at.z > 1, w = u.u_resolution.value.x, h = u.u_resolution.value.y;
    triggerShaderOneShockwave(material, behind ? w / 2 : (clamp(at.x, -1, 1) + 1) / 2 * w, behind ? h * .68 : (clamp(at.y, -1, 1) + 1) / 2 * h);
  }
  const _explodeSun = explode; explode = c => { _explodeSun(c); if (dist(c, P) < 140) shockAt(c.x, (c.y || 0) + 1, c.z); };
  const _downSun = down; down = (...a) => { shockAt(P.x, P.y + 1, P.z); return _downSun(...a); };

  /* ---- parallax: looking around leans the core, then it settles ---- */
  const lean = { x: 0, y: 0 };
  const _lookSun = look; look = (dx, dy) => { _lookSun(dx, dy); lean.x = clamp(lean.x + dx * .002, -.5, .5); lean.y = clamp(lean.y - dy * .002, -.5, .5); };

  /* ---- which level the moment calls for ---- */
  const startHp = new WeakMap();
  function bossPhase() {
    if (!M) return 0;
    for (const p of M.enemies) {
      if (!startHp.has(p)) startHp.set(p, p.hp);
      const full = startHp.get(p);
      if (full >= 200 && !p.dead) return p.hp > full * .66 ? 1 : p.hp > full * .33 ? 2 : 3;
    }
    return 0;
  }

  const now = { ...SHADER_ONE_DEFAULT, low: [...SHADER_ONE_DEFAULT.low], high: [...SHADER_ONE_DEFAULT.high], core: [...SHADER_ONE_DEFAULT.core], shock: [...SHADER_ONE_DEFAULT.shock] };
  let phase = 0, portal = 0, level = 'city', size = '', bass = 0;
  function updateBackdrop(dt) {
    quiet -= dt;
    const inside = INNER.on;
    const p = bossPhase();
    if (p > phase) shockAt(P.x, P.y + 6, P.z);
    phase = p;
    level = inside ? 'interior' : phase ? 'boss' + phase : M ? 'mission' : 'city';
    const goal = levels[level];
    portal = !inside && !phase && beam.visible ? clamp(1 - Math.hypot(beam.position.x - P.x, beam.position.z - P.z) / 70, 0, 1) : 0;

    const k = Math.min(1, dt * (inside ? 6 : 1.5));
    for (const key in SHADER_ONE_RANGES) now[key] = lerp(now[key], lerp(goal[key], inside ? goal[key] : levels.portal[key], portal), k);
    for (const key of SHADER_ONE_COLOURS) for (let i = 0; i < 3; i++) now[key][i] = lerp(now[key][i], lerp(goal[key][i], levels.portal[key][i], portal), k);

    const dark = clamp(darkness(), 0, 1), clear = 1 - weather.rain * .7;
    u.u_opacity.value = lerp(now.day, now.night, dark) * clear;
    u.u_cover.value = lerp(now.coverDay, now.coverNight, dark);
    u.u_arms.value = Math.round(now.arms);
    u.u_depth.value = clamp(Math.min(now.depth, clampDepthMax()), 2, 10);
    u.u_colLow.value.setRGB(...now.low); u.u_colHigh.value.setRGB(...now.high); u.u_colCore.value.setRGB(...now.core); u.u_shockColor.value.setRGB(...now.shock);
    quad.visible = u.u_opacity.value > .01;

    const dpr = renderer.getPixelRatio(), key = innerWidth + 'x' + innerHeight + '@' + dpr;
    if (key !== size) { size = key; resizeShaderOne(material, innerWidth, innerHeight, dpr); }
    lean.x *= Math.exp(-dt * 1.5); lean.y *= Math.exp(-dt * 1.5);
    const heard = bassNow();
    bass = lerp(bass, heard, Math.min(1, dt * (heard > bass ? 18 : 5)));
    const w = u.u_resolution.value.x, h = u.u_resolution.value.y;
    stepShaderOne(material, dt, { speed: now.speed, bass, mouse: { x: w * (.5 + lean.x), y: h * (.5 + lean.y) } });
  }
  const _tickSun = tick;
  tick = dt => { _tickSun(dt); updateBackdrop(dt); };

  Object.assign(hooksSun, { material, quad, levels, state: () => ({ level, phase, portal, bass }), shockAt });   // for automated checks
}

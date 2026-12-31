/* =================================================================
   ENGINE 15: one car model everywhere, puddles that dry out, people
   who run from a drawn gun, birds, street planting, pay phones, and
   using the things at home together
   ================================================================= */

/* ---------- the far and parked traffic is drawn from the same models you drive ---------- */
const FLEET15 = ['sedan', 'hatch', 'sport', 'muscle', 'coupe', 'suv', 'wagon', 'citybus', 'coach', 'shuttle', 'boxtruck', 'tanker', 'tipper'];
const paint15 = new T.MeshPhysicalMaterial({ color: 0xffffff, metalness: .45, roughness: .32, clearcoat: 1, clearcoatRoughness: .08 });
const solid15 = new T.MeshStandardMaterial({ vertexColors: true, metalness: .35, roughness: .5 });
const lit15 = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
gloss(paint15);
function template15(type) {
  const c = makeCar(type, 0, 0, 0, 0xffffff), root = c.mesh, bins = {};
  root.position.set(0, 0, 0); root.rotation.set(0, 0, 0); root.updateMatrixWorld(true);
  const driver = c.d14 && c.d14.driver;
  const visit_ = (o, inDriver) => {
    const isDriver = inDriver || o === driver;
    if (o === c.beam || o.isPoints || o.isLine || o.isSprite || (!o.visible && o !== driver)) return;
    if (o.isMesh) {
      const m = Array.isArray(o.material) ? o.material[0] : o.material;
      const glowing = m.isMeshBasicMaterial || (m.emissive && m.emissive.getHex() && m.emissiveIntensity > .2);
      const bin = isDriver ? 'driver' : m === c.body ? 'paint' : (m === chromeM || m === rimM) ? 'chrome' : m.transparent ? 'glass' : glowing ? 'lit' : 'solid';
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      g.applyMatrix4(o.matrixWorld);
      const col = m.emissive && m.emissive.getHex() && glowing ? m.emissive : m.color;
      (bins[bin] ||= []).push([g, col.getHex(), m.vertexColors]);
    }
    for (const k of o.children) visit_(k, isDriver);
  };
  visit_(root, false);
  removeCar(c);
  const parts = {};
  for (const [bin, list] of Object.entries(bins)) {
    const pos = [], nor = [], col = [], tint = new T.Color();
    for (const [g, hex, own] of list) {
      const n = g.attributes.position.count; tint.setHex(hex);
      pos.push(g.attributes.position.array); nor.push(g.attributes.normal.array);
      if (own && g.attributes.color) col.push(g.attributes.color.array);
      else { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([tint.r, tint.g, tint.b], i * 3); col.push(a); }
    }
    const join = arrs => { const out = new Float32Array(arrs.reduce((s, a) => s + a.length, 0)); let at = 0; for (const a of arrs) { out.set(a, at); at += a.length; } return out; };
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(join(pos), 3)); g.setAttribute('normal', new T.BufferAttribute(join(nor), 3)); g.setAttribute('color', new T.BufferAttribute(join(col), 3));
    g.computeBoundingSphere(); parts[bin] = g;
  }
  return parts;
}
const fleet15 = new Map();
for (const type of FLEET15) {
  const cap_ = flowCars.filter(q => q.type === type).length + lotSlots.filter(s => LOT_TYPES[s.i % 5] === type).length;
  if (!cap_) continue;
  const parts = template15(type), meshes = {};
  for (const [bin, geo] of Object.entries(parts)) {
    const m = bin === 'paint' ? paint15 : bin === 'chrome' ? chromeM : bin === 'glass' ? glassM : bin === 'lit' ? lit15 : solid15;
    const im = new T.InstancedMesh(geo, m, cap_); im.frustumCulled = false; im.count = 0; im.visible = false;
    im.castShadow = bin === 'paint'; if (bin === 'glass') im.renderOrder = 2;
    if (bin === 'paint') for (let i = 0; i < cap_; i++) im.setColorAt(i, new T.Color(0xffffff));
    scene.add(im); meshes[bin] = im;
  }
  fleet15.set(type, { meshes, n: 0, nd: 0, tris: Object.values(parts).reduce((s, g) => s + g.attributes.position.count / 3, 0) });
}
const fleetGlow = [glowPt(0xfff0c0, 1.6), glowPt(0xff2020, 1.2)].map(m => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array((flowCars.length + lotSlots.length) * 6), 3)); const p = new T.Points(g, m); p.frustumCulled = false; scene.add(p); return p; });
const o15 = new T.Object3D(), col15 = new T.Color(), fwd15 = new T.Vector3();
function drawFleet() {
  camera.getWorldDirection(fwd15);
  const fl = Math.hypot(fwd15.x, fwd15.z) || 1, fx = fwd15.x / fl, fz = fwd15.z / fl, cx = camera.position.x, cz = camera.position.z;
  for (const f of fleet15.values()) f.n = f.nd = 0;
  let lamps = 0; const dark = darkness() > .35, pa = fleetGlow[0].geometry.attributes.position, pb = fleetGlow[1].geometry.attributes.position;
  const put = (type, x, z, yaw, color, driven) => {
    if (Math.abs(x - P.x) > 190 || Math.abs(z - P.z) > 190) return;
    if ((x - cx) * fx + (z - cz) * fz < -14) return;                       /* behind the camera */
    const f = fleet15.get(type); if (!f) return;
    o15.position.set(x, 0, z); o15.rotation.set(0, yaw, 0); o15.updateMatrix();
    for (const [bin, im] of Object.entries(f.meshes)) if (bin !== 'driver') im.setMatrixAt(f.n, o15.matrix);
    if (f.meshes.paint) f.meshes.paint.setColorAt(f.n, col15.setHex(color));
    f.n++;
    if (!driven) return;
    if (f.meshes.driver) f.meshes.driver.setMatrixAt(f.nd++, o15.matrix);
    if (dark) {
      const d = TYPES[type], s = Math.sin(yaw), c = Math.cos(yaw), y = .45 + d.h * .65, L = d.l / 2 + .2, W = d.w * .33;
      [-W, W].forEach((w, j) => { pa.setXYZ(lamps * 2 + j, x + w * c + L * s, y, z - w * s + L * c); pb.setXYZ(lamps * 2 + j, x + w * c - L * s, y, z - w * s - L * c); });
      lamps++;
    }
  };
  for (const q of flowCars) if (!q.real) { const p = at_(q); put(q.type, p.x, p.z, p.yaw, q.color, true); }
  for (const s of lotSlots) if (s.shown) { const moving = s.lot.move && s.lot.move.s === s; put(LOT_TYPES[s.i % 5], s.px, s.pz, s.pyaw, s.color, moving); }
  for (const f of fleet15.values()) for (const [bin, im] of Object.entries(f.meshes)) {
    im.count = bin === 'driver' ? f.nd : f.n; im.visible = im.count > 0; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  }
  fleetGlow.forEach(p => { p.visible = dark; p.geometry.setDrawRange(0, lamps * 2); p.geometry.attributes.position.needsUpdate = true; });
}

/* ---------- puddles fill while it rains and dry once the sun is out ---------- */
function updatePuddles(dt) {
  if (weather.rain > .15) PUD.value = Math.min(1, PUD.value + dt * weather.rain / 18);
  else if (PUD.value > 0) PUD.value = Math.max(0, PUD.value - dt / (darkness() < .35 ? 80 : 170));
  const damp = Math.max(weather.rain, PUD.value * .45);
  for (const m of wetMats) { m.roughness = .9 - damp * .8; m.metalness = damp * .55; }
  /* raindrops ring on the water */
  if (weather.rain > .3 && PUD.value > .2 && !INNER.on) for (let k = 0; k < 2; k++) {
    const x = P.x + rand(-11, 11), z = P.z + rand(-11, 11);
    if (paved14(x, z) && wetNow(x, z) && Math.random() < .3) ripple(x, .17, z, .45);
  }
}

/* ---------- a gun out in the open clears the street ---------- */
let armedT = 0, wasArmed = false;
const gunOut = () => state === 'play' && P.weapon > 0 && !P.car && !P.ride && !onLot(P);
function updateGunFear(dt) {
  const out = gunOut();
  if (out && (!wasArmed || (armedT -= dt) <= 0)) {
    armedT = .5;
    let n = scare(P.x, P.z, 20);
    for (const p of peds) if (!p.dead && !p.cop && !p.target && p.foe !== 'me' && !(p.flee > 1) && Math.hypot(p.x - P.x, p.z - P.z) < 20) { p.flee = rand(5, 9); n++; }
    if (!wasArmed && n) { SFX.crowd(.4, Math.min(5, 2 + (n >> 2))); SFX.scream(.3, 0); banner('', 'Gun! People scatter', '#ff5a5a', 1.6); }
  }
  wasArmed = out;
}

/* ---------- birds ---------- */
const wing15 = (span, chord, hex, side) => mergeC([[new T.BoxGeometry(span, .025, chord).translate(side * span / 2, 0, 0), hex]]);
const BIRDS = {
  pigeon: { body: 0x8b90a0, head: 0x596478, beak: 0x3a3a40, wing: 0x6c7284, size: 1, n: 14 },
  gull: { body: 0xf4f6f8, head: 0xffffff, beak: 0xf2a134, wing: 0xb9c2cc, size: 1.5, n: 10 },
  cardinal: { body: 0xd6252f, head: 0xb3121c, beak: 0xf2a134, wing: 0x8c1420, size: .75, n: 10 },
};
const birdM = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8 });
const birds15 = [];
for (const [kind, b] of Object.entries(BIRDS)) {
  const body = mergeC([
    [new T.SphereGeometry(.13, 10, 8).scale(.8, .85, 1.35).translate(0, .17, 0), b.body],
    [new T.SphereGeometry(.075, 8, 6).translate(0, .31, .15), b.head],
    [new T.ConeGeometry(.028, .09, 5).rotateX(Math.PI / 2).translate(0, .3, .25), b.beak],
    [new T.BoxGeometry(.11, .025, .18).translate(0, .18, -.24), b.wing],
    [new T.BoxGeometry(.015, .09, .015).translate(-.04, .04, 0), b.beak], [new T.BoxGeometry(.015, .09, .015).translate(.04, .04, 0), b.beak],
    ...(kind === 'cardinal' ? [[new T.ConeGeometry(.035, .11, 5).translate(0, .41, .13), b.head]] : []),
  ]);
  const wl = wing15(.28, .17, b.wing, -1), wr = wing15(.28, .17, b.wing, 1);
  for (let i = 0; i < b.n; i++) {
    const g = new T.Group(), body_ = new T.Mesh(body, birdM), l = new T.Mesh(wl, birdM), r = new T.Mesh(wr, birdM);
    l.position.set(-.08, .2, 0); r.position.set(.08, .2, 0); g.add(body_, l, r); g.scale.setScalar(b.size); g.userData.dyn = true; scene.add(g);
    birds15.push({ kind, g, l, r, x: 1e7, y: 0, z: 1e7, yaw: 0, mode: 'ground', t: rand(3), phase: rand(7), vx: 0, vz: 0 });
  }
}
function placeBird(q) {
  const who = P.car || P;
  for (let k = 0; k < 8; k++) {
    const a = rand(6.3), d = rand(8, 36), x = who.x + Math.cos(a) * d, z = who.z + Math.sin(a) * d;
    if (Math.abs(x) > XW || Math.abs(z) > EDGE + 110 || !freeSpot(x, z, .3) || (q.kind !== 'gull' && onRoad(x, z))) continue;
    q.x = x; q.z = z; q.y = 0; q.mode = q.kind === 'gull' && Math.random() < .6 ? 'soar' : 'ground';
    if (q.mode === 'soar') { q.cx = x; q.cz = z; q.rad = rand(6, 16); q.y = rand(7, 15); q.t = rand(10, 30); }
    return;
  }
}
function updateBirds(dt) {
  const who = P.car || P;
  for (const q of birds15) {
    if (Math.abs(q.x - who.x) > 48 || Math.abs(q.z - who.z) > 48) { placeBird(q); if (q.x > 1e6) continue; }
    q.phase += dt;
    if (q.mode === 'ground') {
      const near = Math.hypot(q.x - who.x, q.z - who.z);
      if (near < (P.car ? 9 : 3.6) || (firing && near < 30)) { q.mode = 'fly'; q.t = 4; const a = Math.atan2(q.x - who.x, q.z - who.z) + rand(-.7, .7); q.yaw = a; q.vx = Math.sin(a) * rand(4, 7); q.vz = Math.cos(a) * rand(4, 7); if (near < 20 && Math.random() < .3) Audio_.noise(.16, .1, 1500); }
      else if ((q.t -= dt) <= 0) { q.t = rand(.5, 2.5); q.yaw += rand(-1.6, 1.6); q.hop = .35; if (Math.random() < .12 && near < 18) Audio_.tone(q.kind === 'cardinal' ? rand(2400, 3200) : q.kind === 'gull' ? rand(900, 1200) : rand(380, 460), .09, .05, 'sine'); }
      if (q.hop > 0) { q.hop -= dt; const nx = q.x + Math.sin(q.yaw) * dt * .7, nz = q.z + Math.cos(q.yaw) * dt * .7; if (freeSpot(nx, nz, .2)) { q.x = nx; q.z = nz; } q.y = q.kind === 'cardinal' ? Math.abs(Math.sin(q.hop * 20)) * .09 : 0; }
      q.l.rotation.z = 1.38; q.r.rotation.z = -1.38;
      q.g.rotation.set(q.hop > 0 ? 0 : Math.max(0, Math.sin(q.phase * 7)) * .5, q.yaw, 0);   /* pecking */
    } else {
      if (q.mode === 'soar') {
        const a = q.phase * .35; q.x = q.cx + Math.cos(a) * q.rad; q.z = q.cz + Math.sin(a) * q.rad; q.yaw = -a;
        if ((q.t -= dt) <= 0) { q.x = 1e7; continue; }
      } else {
        q.x += q.vx * dt; q.z += q.vz * dt; q.y += dt * 3.2;
        if ((q.t -= dt) <= 0) { q.x = 1e7; continue; }
      }
      const flap = Math.sin(q.phase * (q.mode === 'soar' ? 5 : 22)) * (q.mode === 'soar' ? .35 : .9);
      q.l.rotation.z = -flap; q.r.rotation.z = flap; q.g.rotation.set(0, q.yaw, 0);
    }
    q.g.position.set(q.x, q.y + .02, q.z);
  }
}

/* ---------- benches, bushes, flowers and pay phones along the pavements ---------- */
const benches15 = [], phones15 = [];
{ const bush = [], bed = [], bench = [], phone = [];
  const clearOf = (x, z, r) => freeSpot(x, z, r) && !onRoad(x, z) && !doors.some(d => Math.hypot(d.x - x, d.z - z) < 3.2) && !lots.some(l => x > l.x0 - 9 && x < l.x1 + 2 && z > l.z0 - 2 && z < l.z1 + 2) && !bays.some(b => Math.hypot(b.dx - x, b.dz - z) < 9) && !onLot({ x, z });
  const SLOTS = [['bush', -20], ['bench', -8], ['bed', 3], ['bush', 7.5], ['phone', 18], ['bed', 21]];
  let n = 0;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    n++;
    for (const [what, at] of SLOTS) {
      if (what === 'phone' && n % 3) continue;
      if (what === 'bench' && n % 2) continue;
      const x = blockC(i) + (nx ? nx * 27.4 : at), z = blockC(j) + (nz ? nz * 27.4 : at), yaw = Math.atan2(nx, nz);   /* faces the road */
      if (!clearOf(x, z, what === 'bench' ? 1.2 : .8)) continue;
      const item = [x, 0, z, yaw, 1, 1, 1];
      if (what === 'bush') { const s = .8 + (n * 7 + at) % 5 * .09; bush.push([x, 0, z, n, s, s, s]); }
      if (what === 'bed') bed.push(item);
      if (what === 'bench') { bench.push(item); benches15.push({ p: { id: 'bench', x, z, y: 0, r: yaw + Math.PI } }); addCollider(x - (nx ? .3 : 1), x + (nx ? .3 : 1), z - (nz ? .3 : 1), z + (nz ? .3 : 1), 1); }
      if (what === 'phone') { phone.push(item); phones15.push({ x, z, fx: nx, fz: nz }); addCollider(x - .3, x + .3, z - .3, z + .3, 2.4); }
    }
  }
  const vm = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8 });
  const B = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z);
  const leaf = (r, x, y, z) => new T.IcosahedronGeometry(r, 1).translate(x, y, z);
  const put = (parts, list, shadow) => { if (list.length) instanced(mergeC(parts), vm, list, shadow); };
  put([[leaf(.55, 0, .42, 0), 0x2f7d3a], [leaf(.4, .45, .32, .15), 0x3f9145], [leaf(.38, -.42, .3, -.1), 0x276b34], [leaf(.3, .1, .75, -.1), 0x4aa24e]], bush, true);
  const blooms = [];
  for (let k = 0; k < 26; k++) { const x = (k % 9 - 4) * .2 + Math.sin(k * 7.3) * .07, z = (k / 9 | 0) * .2 - .2, y = .3 + Math.sin(k * 3.1) * .05; blooms.push([B(.025, y - .1, .025, x, y / 2 + .05, z), 0x2f7d3a], [new T.IcosahedronGeometry(.075, 0).translate(x, y, z), [0xe85d75, 0xf2b134, 0x9b6bd1, 0xf4f1e8, 0xff5a3c, 0x4f9cff][(k * 5) % 6]]); }
  put([[B(2, .16, .7, 0, .08, 0), 0x3a2a1c], [leaf(.18, -.7, .2, 0), 0x3f8f45], [leaf(.18, .7, .2, 0), 0x3f8f45], ...blooms], bed, false);
  put([[B(2, .08, .55, 0, .52, 0), 0xa0622f], [B(2, .1, .08, 0, .82, -.28), 0xa0622f], [B(2, .1, .08, 0, 1.02, -.3), 0xa0622f], [B(.08, .52, .5, -.9, .26, 0), 0x1c2028], [B(.08, .52, .5, .9, .26, 0), 0x1c2028], [B(.07, .6, .07, -.9, .8, -.3), 0x1c2028], [B(.07, .6, .07, .9, .8, -.3), 0x1c2028]], bench, true);
  put([[B(.14, 1.2, .14, 0, .6, -.2), 0x2a3140], [B(.62, .9, .2, 0, 1.5, -.16), 0x1f6f8a], [B(.8, .1, .55, 0, 2.3, .02), 0x14213a], [B(.06, .9, .5, -.38, 1.85, .02), 0x14213a], [B(.06, .9, .5, .38, 1.85, .02), 0x14213a], [B(.22, .24, .04, .12, 1.45, -.04), 0xc4ccd4], [B(.1, .4, .08, -.17, 1.55, -.02), 0x0c0d12], [B(.5, .14, .05, 0, 2.1, -.05), 0xffd23f], [B(.07, .07, .05, .12, 1.72, -.04), 0x3fe0ff]], phone, true);
}
function callFromPhone() {
  Audio_.tone(440, .25, .12); Audio_.tone(480, .25, .12);
  if (!mate) hire('lucia');
  if (mate) { if (mate.ride) return banner('', 'She is already with you', '#3fe0c5', 1.4); mate.order = 'follow'; mate.x = P.x + rand(6, 10) * (Math.random() < .5 ? -1 : 1); mate.z = P.z + rand(-2, 2); collide(mate, .4); banner('Pay phone', 'Lucia is on her way', '#3fe0c5', 2); }
}
const _updateContext15 = updateContext;
updateContext = () => {
  _updateContext15();
  if (ctxNow || state !== 'play' || P.car) return;
  if (phones15.some(f => Math.hypot(f.x - P.x, f.z - P.z) < 2.1)) { ctxNow = { label: 'Call Lucia on the pay phone', run: callFromPhone }; ctxBtn.hidden = false; if (ctxBtn.textContent !== ctxNow.label) ctxBtn.textContent = ctxNow.label; }
};

/* ---------- using things at home, together ---------- */
/* pose, height of the seat, how far in front to stand, what it says */
const USE15 = {
  bed: ['Lie down', 'lie', .78, 1.9, 'Lying back'], lounger: ['Sunbathe', 'lie', .52, 1.6, 'Soaking it up'],
  sofa: ['Sit', 'sit', .56, 1.2, 'Feet up'], armchair: ['Sit', 'sit', .6, 1.2, 'Comfortable'], chair: ['Sit', 'sit', .6, .95, ''], stool: ['Sit', 'sit', .85, .8, ''], bench: ['Sit', 'sit', .57, .9, ''], bathtub: ['Soak in the tub', 'sit', .5, 1.3, 'Bubbles'],
  piano: ['Play the piano', 'play', 0, 1.1, 'A slow tune'], arcade: ['Play the arcade', 'play', 0, 1.05, 'High score hunting'], desk: ['Work at the desk', 'play', 0, .9, 'Catching up'],
  tv: ['Watch TV', 'stand', 0, 2.2, 'The evening news'], gym: ['Run on the treadmill', 'run', .25, 0, 'Working out'],
  kitchen: ['Cook something', 'play', 0, 1.15, 'Something smells good'], bbq: ['Fire up the grill', 'play', 0, 1, 'Burgers on'], fridge: ['Get a drink', 'reach', 0, 1.1, 'Ice cold'],
  wardrobe: ['Look through clothes', 'reach', 0, 1, 'So many choices'], dresser: ['Freshen up', 'play', 0, .95, 'Looking good'], basin: ['Wash up', 'play', 0, .95, 'Refreshed'], shelf: ['Pick out a book', 'reach', 0, .9, 'A good one'],
  aquarium: ['Feed the fish', 'reach', 0, 1, 'The fish are happy'], lamp: ['Switch the lamp', 'reach', 0, .8, 'Click'], plant: ['Water the plant', 'reach', 0, .9, 'Growing nicely'], planter: ['Water the planter', 'reach', 0, 1, 'Growing nicely'],
  workbench: ['Tinker at the bench', 'play', 0, 1.05, 'Tightening bolts'], toolchest: ['Grab a tool', 'reach', 0, .9, 'Got the spanner'], coatrack: ['Grab a jacket', 'reach', 0, .8, ''], art: ['Admire the art', 'stand', 0, 1.3, 'Nice piece'], picture: ['Look at the photo', 'stand', 0, 1.2, 'Good memories'],
};
const local15 = (p, lx, lz) => ({ x: p.x + lx * Math.cos(p.r) + lz * Math.sin(p.r), z: p.z - lx * Math.sin(p.r) + lz * Math.cos(p.r) });
let me15 = null, her15 = { mode: 'free', t: 3, use: null }, near15 = null;
const bar15 = document.createElement('div'); bar15.id = 'home15'; bar15.hidden = true;
bar15.innerHTML = '<button data-a="use"></button><button data-a="call">Call Lucia</button><button data-a="up">Get up</button>';
document.body.appendChild(bar15);
for (const b of bar15.children) b.onclick = e => { e.preventDefault(); act15(b.dataset.a); };
const standAt = (p, side = 0) => { const u = USE15[p.id], q = local15(p, side, -u[3]); q.y = p.y; collide(q, .3); return q; };
/* where each of the two goes on a piece: the bed and sofa have two places */
const slot15 = (p, her) => {
  if (p.id === 'bed') return local15(p, her ? .42 : -.42, -.95);
  if (p.id === 'sofa') return local15(p, her ? .65 : -.65, -.05);
  if (her && USE15[p.id][1] === 'lie') return local15(p, .95, -.95);
  if (her) return local15(p, .85, USE15[p.id][1] === 'sit' ? 0 : -USE15[p.id][3]);
  if (p.id === 'gym') return local15(p, 0, 0);
  return USE15[p.id][1] === 'sit' ? local15(p, 0, -.05) : standAt(p);
};
function act15(a) {
  if (a === 'up') return release15();
  if (a === 'use') {
    const p = near15; if (!p || state !== 'play') return;
    me15 = { p, t: 0, stand: { x: P.x, z: P.z }, roll: 0 };
    if (her15.use === p && !her15.called) her15 = { mode: 'free', t: 2, use: null };
    const u = USE15[p.id]; if (u[4]) banner('', u[4], '#3fe0c5', 1.4); sound15(p.id); return;
  }
  if (a === 'call') {
    if (!me15) return;
    if (!mate) hire('lucia');
    her15 = { mode: 'go', t: 0, use: me15.p, called: true, roll: 0, stuck: 0, side: true }; say('Lucia', me15.p.id === 'bed' ? 'Coming, make room.' : 'On my way.');
  }
}
function sound15(id) {
  if (id === 'piano') [262, 330, 392, 523, 392].forEach((f, i) => setTimeout(() => Audio_.tone(f, .35, .14, 'sine'), i * 230));
  else if (id === 'arcade') [520, 660, 880].forEach((f, i) => setTimeout(() => Audio_.tone(f, .1, .1, 'square'), i * 110));
  else if (id === 'bathtub' || id === 'basin') Audio_.noise(.6, .12, 1200);
  else Audio_.tone(420, .08, .1);
}
const rest15 = m => { m.rotation.order = 'XYZ'; m.rotation.set(0, m.userData.yaw15 || 0, 0); for (const l of m.legs) l.rotation.x = 0; for (const a of m.arms) a.rotation.set(0, 0, 0); };
function release15() {
  if (me15) { P.mesh.userData.yaw15 = P.yaw; rest15(P.mesh); me15 = null; }
  if (her15.called || (mate && her15.mode === 'use' && her15.use && her15.use.id === 'bed')) { if (mate) rest15(mate.mesh); her15 = { mode: 'free', t: 5, use: null }; }
}
const qy15 = new T.Quaternion(), qx15 = new T.Quaternion(), qr15 = new T.Quaternion(), UP15 = new T.Vector3(0, 1, 0), RT15 = new T.Vector3(1, 0, 0);
/* put a figure into the pose for a piece of furniture */
function pose15(m, p, her, t, roll) {
  const u = USE15[p.id], kind = u[1], base = p.y + .08, side = her && kind !== 'lie' && p.id !== 'sofa' && kind !== 'sit';
  const at = slot15(p, her), y = kind === 'lie' ? base + u[2] + .12 + Math.abs(roll) * .09 : kind === 'sit' ? base + u[2] - .86 : kind === 'run' ? base + .2 : p.y;
  const face = kind === 'sit' || kind === 'lie' || p.id === 'gym' ? p.r + Math.PI : p.r;
  const yaw = p.id === 'gym' ? p.r : face;
  m.visible = true; m.position.set(at.x, y, at.z);
  const [al, ar] = m.arms, [ll, lr] = m.legs;
  if (kind === 'lie') {
    qy15.setFromAxisAngle(UP15, yaw); qx15.setFromAxisAngle(RT15, -Math.PI / 2); qr15.setFromAxisAngle(UP15, roll);
    m.quaternion.copy(qy15).multiply(qx15).multiply(qr15);
    const hold = Math.min(1, Math.abs(roll));
    al.rotation.set(-1.25 * hold, 0, -.12); ar.rotation.set(-1.25 * hold, 0, .12);
    ll.rotation.x = -.35 * hold * (her ? 1 : .4); lr.rotation.x = -.1 * hold;
  } else {
    m.rotation.order = 'XYZ'; m.rotation.set(0, side && kind === 'stand' ? p.r : yaw, 0);
    const w = Math.sin(t * 9);
    ll.rotation.x = lr.rotation.x = 0; al.rotation.set(0, 0, 0); ar.rotation.set(0, 0, 0);
    if (kind === 'sit') { ll.rotation.x = lr.rotation.x = -1.5; al.rotation.x = ar.rotation.x = -.5; }
    else if (kind === 'play') { al.rotation.x = -1.1 + w * .18; ar.rotation.x = -1.1 - w * .18; }
    else if (kind === 'reach') { ar.rotation.x = -1.5 + Math.sin(t * 2.2) * .35; }
    else if (kind === 'run') { ll.rotation.x = w * .7; lr.rotation.x = -w * .7; al.rotation.x = -w * .6; ar.rotation.x = w * .6; }
  }
}
const hearts15 = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#ff4f7a';
  g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(2, 36, 4, 8, 22, 10); g.bezierCurveTo(28, 11, 31, 15, 32, 20); g.bezierCurveTo(33, 15, 36, 11, 42, 10); g.bezierCurveTo(60, 8, 62, 36, 32, 56); g.fill();
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace;
  return Array.from({ length: 6 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false })); s.visible = false; s.scale.setScalar(.26); scene.add(s); return { s, k: i / 6 }; });
})();
const homeSpot = o => onLot(o);
function updatePlayHome(dt) {
  const free = state === 'play' && !P.car && !P.ride && !INNER.on;
  if (!free) { if (me15 || her15.mode !== 'free') release15(); bar15.hidden = true; for (const h of hearts15) h.s.visible = false; her15.mode = 'free'; return; }
  /* the nearest usable thing */
  near15 = null;
  if (!me15) {
    const tx = P.x + Math.sin(P.yaw) * .9, tz = P.z + Math.cos(P.yaw) * .9, floor = P.y > 2 ? 4 : 0; let bd = 2.3;
    for (const q of [...placedG, ...benches15]) { const p = q.p; if (!USE15[p.id] || Math.abs(p.y - floor) > 1 || Math.abs(p.x - P.x) > 6 || Math.abs(p.z - P.z) > 6) continue; const d = Math.hypot(p.x - tx, p.z - tz); if (d < bd) { bd = d; near15 = p; } }
  } else {
    /* moving the stick gets you up */
    if (Math.hypot(P.x - me15.stand.x, P.z - me15.stand.z) > .22) release15();
  }
  if (me15) {
    me15.t += dt;
    const cuddle = me15.p.id === 'bed' && her15.mode === 'use' && her15.use === me15.p && her15.t > 1.8;
    me15.roll = lerp(me15.roll, cuddle ? -.55 : 0, Math.min(1, dt * 2));
    pose15(P.mesh, me15.p, false, me15.t, me15.roll);
  }
  /* Lucia */
  const h = her15, m = mate && mate.mesh, atHouse = mate && !mate.ride && mate.order === 'follow' && !(mate.down > 0) && (homeSpot(P) || h.called);
  if (!atHouse) { if (h.mode !== 'free' && m) rest15(m); h.mode = 'free'; h.use = null; h.called = false; h.t = 3; }
  else if (h.mode === 'free') {
    if ((h.t -= dt) <= 0) {
      const floor = P.y > 2 ? 4 : 0, inn = inHouseAt(mate);
      const list = placedG.filter(q => USE15[q.p.id] && Math.abs(q.p.y - floor) < 1 && q.p !== (me15 && me15.p) && inHouseAt(q.p) === inHouseAt(P) && Math.hypot(q.p.x - P.x, q.p.z - P.z) < 11 && q.p.id !== 'bed' && q.p.id !== 'bathtub');
      h.t = 3;
      if (list.length) { h.mode = 'go'; h.use = pick(list).p; h.stuck = 0; h.t = 0; h.side = false; if (inn !== inHouseAt(h.use)) { mate.x = P.x + .8; mate.z = P.z + .8; } }
    }
  } else if (h.mode === 'go') {
    const goal = h.use.id === 'bed' ? standAt(h.use, 1.5) : standAt(h.use, h.side ? .85 : 0);
    const dx = goal.x - mate.x, dz = goal.z - mate.z, d = Math.hypot(dx, dz); h.t += dt;
    mate.y = h.use.y;
    if (d > .35 && h.t < 3.5) { const was = { x: mate.x, z: mate.z }, s = Math.min(d, 3.4 * dt); mate.x += dx / d * s; mate.z += dz / d * s; collide(mate, .25); mate.yaw = Math.atan2(dx, dz); if (Math.hypot(mate.x - was.x, mate.z - was.z) < s * .4) h.stuck += dt; m.position.set(mate.x, h.use.y, mate.z); m.rotation.order = 'XYZ'; m.rotation.set(0, mate.yaw, 0); animate(mate, dt, 3.4, false); }
    if (d <= .35 || h.stuck > .8 || h.t >= 3.5) { h.mode = 'use'; h.t = 0; h.roll = 0; h.left = h.called ? 1e9 : rand(7, 15); mate.x = goal.x; mate.z = goal.z; if (h.called && h.use.id === 'bed') banner('', 'Lucia cuddles up', '#ff5d8f', 2.4); }
  } else {
    h.t += dt; mate.y = h.use.y;
    h.roll = lerp(h.roll, h.use.id === 'bed' && h.t > 1 ? 1.3 : 0, Math.min(1, dt * 1.8));
    pose15(m, h.use, true, h.t + 1.3, h.roll);
    if ((h.left -= dt) <= 0) { rest15(m); h.mode = 'free'; h.use = null; h.t = rand(2, 5); }
  }
  /* hearts over a cuddle */
  const love = me15 && me15.p.id === 'bed' && h.mode === 'use' && h.use === me15.p && h.t > 1.8;
  for (const q of hearts15) {
    q.s.visible = !!love; if (!love) continue;
    q.k = (q.k + dt * .35) % 1; const c = local15(me15.p, Math.sin(q.k * 9) * .3, .55);
    q.s.position.set(c.x, me15.p.y + 1.4 + q.k * 1.3, c.z); q.s.material.opacity = 1 - q.k;
  }
  if (m && m.gun) m.gun.visible = !homeSpot(mate);
  /* buttons */
  const editing = !edit14.hidden, show = !editing && (me15 || near15);
  bar15.hidden = !show;
  if (show) {
    const [use, call, up] = bar15.children;
    use.hidden = !!me15; call.hidden = !me15 || h.called; up.hidden = !me15;
    if (me15) { const t = /sit|lie/.test(USE15[me15.p.id][1]) ? 'Get up' : 'Stop'; if (up.textContent !== t) up.textContent = t; }
    if (near15) { const t = USE15[near15.id][0]; if (use.textContent !== t) use.textContent = t; }
  }
}
const _updatePartner15 = updatePartner;
updatePartner = dt => {
  if (!mate || her15.mode === 'free') return _updatePartner15(dt);
  const x = mate.x, z = mate.z, yaw = mate.yaw; _updatePartner15(dt); if (mate && !mate.ride) { mate.x = x; mate.z = z; mate.yaw = yaw; }
};
const _updateCamera15 = updateCamera;
let camK15 = 0, camP15 = null;
updateCamera = dt => {
  _updateCamera15(dt);
  if (me15) camP15 = me15.p;
  camK15 = clamp(camK15 + (me15 ? dt * 1.6 : -dt * 3), 0, 1);
  if (!camK15 || !camP15) return;
  const p = camP15, lie = USE15[p.id][1] === 'lie', from = local15(p, lie ? -.4 : 1.6, lie ? -3.4 : -3.4), to = local15(p, 0, .2);
  camera.position.lerp(new T.Vector3(from.x, p.y + (lie ? 3.3 : 2.4), from.z), smooth14(camK15));
  if (me15) camera.lookAt(to.x, p.y + .9, to.z);
};

/* whatever was parked where the two shops now stand moves up beside the yard */
{ let n = 0; for (const c of cars) if (units.filter(u => (u.kind === 'bakery' || u.kind === 'grocery') && u.cz !== 0 && u.f === blockC(4) + 23).some(u => Math.abs(c.x - u.cx) < u.W / 2 + 1 && c.z > blockC(4) + 1 && c.z < blockC(4) + 25)) { c.x = [-58, -51, -15, -9, -44][n++ % 5]; c.z = blockC(4) - 2; c.yaw = Math.PI; c.mesh.position.set(c.x, 0, c.z); c.mesh.rotation.y = c.yaw; } }

/* ---------- glue ---------- */
const _tick15 = tick;
tick = dt => {
  _tick15(dt);
  if (state !== 'play' && state !== 'down') { bar15.hidden = true; return; }
  updatePuddles(dt); updateGunFear(dt); updateBirds(dt); updatePlayHome(dt); drawFleet();
};
const hooks15 = ({ fleet15, PUD, birds15, benches15, phones15, USE15, act15, me15: () => me15, her15: () => her15, near15: () => near15, mate15: () => mate, gunOut, cuts: () => scared.size, hire, rain: v => { weather.goal = v; weather.rain = v; weather.next = 999; } });

import re
import os
base=os.path.dirname(os.path.abspath(__file__))+'/'
src='(()=>{\n"use strict";\n'+open(base+'save.js').read()+open(base+'timing.js').read()+open(base+'surf.js').read()+open(base+'game.js').read(); spr=open(base+'sprites_new.js').read()
def sub(old,new,count=1):
    global src
    n=src.count(old); assert n==count,(old,n); src=src.replace(old,new)

# ---- sprite generator: 9 more kinds, 2x resolution, richer portraits and cars
sub("    car: [64, 64,", spr+"    car: [64, 64,")
sub("c.width = w; c.height = h; draw(c.getContext('2d'), rng(seed + 11), variant); cache.set",
    "c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'); g.scale(2, 2); draw(g, rng(seed + 11), variant); cache.set")
sub("if (r() < .3) rr(g, 22, 40, 20, 8, hair + '88', 4);",
    "if (r() < .3) rr(g, 22, 40, 20, 8, hair + '88', 4);\n      for (const x of [15.5, 48.5]) circ(g, x, 31, 3.2, skin); if (r() < .4) circ(g, 49, 36, 1.5, '#ffd86b');\n      { const sh = g.createLinearGradient(16, 0, 48, 0); sh.addColorStop(0, '#ffffff22'); sh.addColorStop(.5, '#0000'); sh.addColorStop(1, '#00000040'); rr(g, 18, 14, 28, 33, sh, 12); }\n      for (const x of [26.4, 40.4]) circ(g, x, 28.2, .6, '#fff'); poly(g, [[24, 49], [32, 57], [40, 49]], '#0004'); rr(g, 22, 15, 14, 2, '#ffffff33', 1);")
sub("rr(g, 20, 5, 7, 4, '#fff3c4'); rr(g, 37, 5, 7, 4, '#fff3c4'); }],",
    "rr(g, 20, 5, 7, 4, '#fff3c4'); rr(g, 37, 5, 7, 4, '#fff3c4'); const s = g.createLinearGradient(16, 0, 48, 0); s.addColorStop(0, '#0004'); s.addColorStop(.3, '#fff5'); s.addColorStop(.55, '#0000'); s.addColorStop(1, '#0006'); rr(g, 16, 4, 32, 56, s, 11); poly(g, [[22, 20], [30, 20], [22, 36]], '#ffffff44'); for (const x of [19, 39]) rr(g, x, 55, 6, 3, '#ff3b3b', 1); for (const x of [12, 48]) rr(g, x, 21, 4, 4, c, 2); }],")
sub("['#c99bff', 'B'], ['#ff9a3c', 'R']][i];", "['#c99bff', 'B'], ['#ff9a3c', 'R'], ['#ff7a5a', 'M'], ['#ffffff', 'H']][i];")
sub("kind === 'blip' ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : null", "kind === 'blip' ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] : kind === 'pickup' ? [0, 1, 2, 3] : null")
sub("c.title = variants ?", "c.style.width = src.width / 2 + 'px'; c.title = variants ?")

# ---- particles/pickups
sub("return { kind, x, z, val, life, m };",
    "const icon = new T.Sprite(new T.SpriteMaterial({ map: Sprites.tex('pickup', 1, ['cash', 'health', 'armor', 'ammo'].indexOf(kind)), depthWrite: false, transparent: true })); icon.scale.setScalar(1.7); icon.position.y = 1.7; m.add(icon);\n  return { kind, x, z, val, life, m };")

# ---- collisions report contact points
sub("if (-into > 6) { hurtCar(c, (-into - 6) * 2.2); crash(c, -into); }",
    "if (-into > 6) { hurtCar(c, (-into - 6) * 2.2); crash(c, -into); impact(c, -into, p.x - hit.x * d.w / 2, p.z - hit.z * d.w / 2); } else if (Math.hypot(c.vx, c.vz) > 7 && Math.random() < dt * 40) sparks(p.x - hit.x * d.w / 2, .65, p.z - hit.z * d.w / 2, 5, -c.vx * .35, -c.vz * .35, 3);")
sub("puff('spark', c.x + Math.sin(c.yaw) * 2, .8, c.z + Math.cos(c.yaw) * 2, 5, 4, .1, .3); ", "")
sub("crash(a === P.car ? a : b, rel); if (mine)", "crash(a === P.car ? a : b, rel); impact(a, rel, (ax + bx) / 2, (az + bz) / 2); impact(b, rel, (ax + bx) / 2, (az + bz) / 2); if (mine)")

# ---- walls and ground wear patterns; buildings are remembered for their doors
sub("  addCollider(x - w / 2, x + w / 2, z - d / 2, z + d / 2, h);\n}\nconst neon", "  addCollider(x - w / 2, x + w / 2, z - d / 2, z + d / 2, h); BLD.push([x, z, w, d]);\n}\nconst neon")
sub("return mat(0xffffff, { map: day, emissiveMap: night, emissive: 0xffffff, emissiveIntensity: 0, roughness: .7 }); });" if False else ".map(([w, g, l]) => { const [day, night] = winTex(w, g, l); return mat(0xffffff, { map: day, emissiveMap: night, emissive: 0xffffff, emissiveIntensity: 0, roughness: .7 }); });",
    ".map(([w, g, l], i) => { const [day, night] = winTex(w, g, l); return (i % 2 ? stonify : brickify)(mat(0xffffff, { map: day, emissiveMap: night, emissive: 0xffffff, emissiveIntensity: 0, roughness: .7 }), true); });")
sub("const walkMat = mat(0x9b9a95),", "const walkMat = walkify(mat(0x9b9a95)),")
sub("const road = new T.MeshStandardMaterial({ color: 0x3a3d45, roughness: .9 }); wetMats.push(road);", "const road = roadify(new T.MeshStandardMaterial({ color: 0x3a3d45, roughness: .9 })); wetMats.push(road);")
sub("const mats = new Map(); const cm = c => mats.get(c) || (mats.set(c, mat(c)), mats.get(c));", "const mats = new Map(); const cm = c => mats.get(c) || (mats.set(c, mat(c)), mats.get(c));\nconst wallMats = new Map(); const patterned = (f, k) => c => wallMats.get(k + c) || (wallMats.set(k + c, f(mat(c))), wallMats.get(k + c));\nconst brickW = patterned(brickify, 'b'), stoneW = patterned(stonify, 's');")
# ---- colliders can belong to one floor only
sub("const cx = clamp(p.x, c.x0, c.x1), cz = clamp(p.z, c.z0, c.z1);\n    let dx", "if (c.y0 !== undefined && ((p.y || 0) < c.y0 - .2 || (p.y || 0) > c.h - .2)) continue;\n    const cx = clamp(p.x, c.x0, c.x1), cz = clamp(p.z, c.z0, c.z1);\n    let dx")
sub("[o.y, d.y, 0, c.h]", "[o.y, d.y, c.y0 || 0, c.h]")
# ---- sound graph is shared with the effects module
sub("    init, tone, noise,\n", "    init, tone, noise, get ctx() { return ac; }, get out() { return out; },\n")

# ---- altitude awareness
sub("const a = cars[i], b = cars[j]; if (Math.abs(a.x - b.x) > 6 || Math.abs(a.z - b.z) > 6) continue;",
    "const a = cars[i], b = cars[j]; if (Math.abs(a.x - b.x) > 6 || Math.abs(a.z - b.z) > 6 || Math.abs((a.y || 0) - (b.y || 0)) > 2) continue;")
sub("if (sp < 3 || Math.abs(c.x - p.x) > 4", "if (sp < 3 || (c.y || 0) > 1.5 || Math.abs(c.x - p.x) > 4")
sub("if (!c.dead && d < bd)", "if (!c.dead && d < bd && Math.abs((c.y || 0) - P.y) < 2)")
sub("if (d < r && d > .001 && P.y < 1.2)", "if (d < r && d > .001 && Math.abs(P.y - (c.y || 0)) < 1.2)")
sub("P.x = c.x; P.z = c.z; P.yaw = c.yaw; P.y = 0;", "P.x = c.x; P.z = c.z; P.yaw = c.yaw; P.y = c.def.air ? c.y || 0 : 0;")
sub("test(c, c.x, 1, c.z, 1.5)", "test(c, c.x, (c.y || 0) + 1, c.z, c.def.bike ? .9 : 1.5)")
sub("else if (hit.def) { hurtCar(hit, w.dmg * .6, true); puff('spark', end.x, end.y, end.z, 4, 3, .09, .25);",
    "else if (hit.def) { hurtCar(hit, w.dmg * .6, true); shot(hit, end);")
sub("if (d < 14 && Math.abs(speedOf(c)) < 3 &&", "if (d < 14 && P.y < 2 && Math.abs(speedOf(c)) < 3 &&")
sub("if (P.car && d < 4.5 &&", "if (P.car && P.y < 2 && d < 4.5 &&")
sub("if (dist(P, PLACES[k]) < (P.car ? 6 : 3)) at = k;", "if (P.y < 2 && dist(P, PLACES[k]) < (P.car ? 6 : 3)) at = k;")
sub("if (Math.hypot(k.x - P.x, k.z - P.z) < (P.car ? 2.4 : 1.2))", "if (P.y < 2 && Math.hypot(k.x - P.x, k.z - P.z) < (P.car ? 2.4 : 1.2))")
sub("puff('fire', c.x, 1, c.z, 36, 9, .7, .7); puff('smoke', c.x, 1.5,", "puff('fire', c.x, (c.y || 0) + 1, c.z, 36, 9, .7, .7); puff('smoke', c.x, (c.y || 0) + 1.5,")
sub("puff('fire', c.x + rand(-.5, .5), 1.4,", "puff('fire', c.x + rand(-.5, .5), (c.y || 0) + 1.4,")
sub("puff('smoke', c.x + Math.sin(c.yaw) * 1.8, 1.3,", "puff('smoke', c.x + Math.sin(c.yaw) * 1.8, (c.y || 0) + 1.3,")

# ---- camera, render, traffic, map
sub("const want = P.car ? 9 +", "const want = P.car ? (P.car.def.air ? 15 : P.car.def.bike ? 6.5 : 9) +")
sub("renderer.render(scene, camera);\n  requestAnimationFrame(frame);", "watchFps((now - (frame.prev || now)) / 1000); frame.prev = now; renderProbe();\n  renderer.render(scene, camera);\n  requestAnimationFrame(frame);")
sub("pick(['taxi', 'muscle', 'van'])", "pick(['taxi', 'muscle', 'van', 'bike'])")
sub("blip(7, boat.x, boat.z, 24);", "blip(7, boat.x, boat.z, 24);\n  for (const c of cars) if (c.keep && !c.dead && c !== P.car && (c.def.bike || c.def.air)) blip(c.def.air ? 10 : 9, c.x, c.z, 24);")
exec(open(base+'patch3.py').read())
sub("if (e.clientX < innerWidth * .45 && !move) { move = { id: e.pointerId, x: e.clientX, y: e.clientY }; st.style.cssText = `display:block;left:${e.clientX}px;top:${e.clientY}px`; } else aim = { id: e.pointerId, x: e.clientX, y: e.clientY };", "aim = { id: e.pointerId, x: e.clientX, y: e.clientY };")
sub("if (TOUCH) for (const [label, code, left, top] of", "if (false) for (const [label, code, left, top] of")
exec(open(base+'patch5.py').read())
exec(open(base+'patch8.py').read())
exec(open(base+'patch9.py').read())
exec(open(base+'patch10.py').read())
sub("P.x = clamp(P.x, -XW + .5, XW - .5);", "if (!INNER.on) P.x = clamp(P.x, -XW + .5, XW - .5);")
sub("P.z = clamp(P.z, -EDGE - 58, EDGE + 130);", "if (!INNER.on) P.z = clamp(P.z, -EDGE - 58, EDGE + 130);")
sub("if (P.z < -EDGE) P.x = clamp", "if (!INNER.on && P.z < -EDGE) P.x = clamp")
sub("if (d > 130 || (!initial && d < 45)) continue;", "if (d > 92 || (!initial && d < 32)) continue;")
sub("if (d > 150 || d < (initial ? 25 : 65)", "if (d > 125 || d < (initial ? 22 : 48)")
# feature modules, appended to the core in this order (later ones may wrap functions from earlier ones)
MODULES = ['engine.js', 'engine3.js', 'engine4.js', 'engine5.js', 'engine6.js', 'art.js', 'engine7.js', 'engine8.js', 'engine9.js', 'engine10.js', 'engine11.js', 'engine12.js', 'engine13.js',
           'modules/dialog.js', 'modules/vehicle-steps.js', 'modules/gpu-recovery.js']
sub("if (save.mission > 0 || save.money !== 40) $('go')", ''.join(open(base + m).read().rstrip('\n') + '\n' for m in MODULES) + "if (save.mission > 0 || save.money !== 40) $('go')")
sub("window.GAME = { Daemons,", "window.GAME = { ...hooks11, ...hooks12, ...hooks13, colliders, flowCars, trains, stations, HM, FURN, placePiece, openHome, board, slides, get level() { return floorNo; }, get shown() { return shown; }, scene, halls, crowd, music, batched, gov, rig, clockSet: v => clock = v, offerSide, openMusic, addSongs, moodNow, units, swim, visit, beachfolk, travel, openWeapons, density: () => density, info: () => renderer.info.render, aim: (x, z, pitch = .06) => { camYaw = Math.atan2(x - P.x, z - P.z); camPitch = pitch; lookIdle = 0; }, hold: v => { firing = v; fired = false; }, crews, win, kernel, scars, scar, mapOpen: () => mapOpen, groups, spots, match, venues, panes, carsOf: () => cars, cast, bullet, places: PLACES, fire: () => attack(), look, get mate() { return mate; }, makeCar: (...a) => makeCar(...a), damageAt, repair, explode: c => explode(c), sparks, Daemons,")
open(base+'game.out.js','w').write(src)

html=open(base+'orig.html').read()
a=html.index('<title>'); b=html.rindex('</body></html>'); page=html[a:b]
s=page.rindex('<script>\n(()=>{\n"use strict";'); e=page.index('</script>',s)
page=page[:s]+'<script>\n'+src+'</script>'+page[e+9:]
def psub(old,new):
    global page
    assert page.count(old)==1,old; page=page.replace(old,new)
psub("#face{width:56px;", "#dmg{position:absolute;right:max(18px,env(safe-area-inset-right));bottom:calc(max(14px,env(safe-area-inset-bottom)) + 86px);width:60px;height:88px;filter:drop-shadow(0 1px 2px #000)}\n.istouch #dmg{right:auto;left:max(12px,env(safe-area-inset-left));bottom:45%;width:44px;height:65px}\n#face{width:56px;")
psub("Space jump / handbrake ·", "Space jump / handbrake / climb · C descend (helicopter) ·")
psub("<p>Every picture in the game is generated", "<p>18 kinds of picture, drawn at double resolution. Every one is generated")
psub(".post{display:flex;", """#shop{right:auto;width:min(400px,100%);background:#0d0f16e6;justify-content:flex-start;padding-inline:18px}#shop h2{margin-top:8px;font-size:38px}#shop .row{flex:none;gap:6px}#shop .row button{display:flex;align-items:center;gap:10px;width:100%;min-width:0;letter-spacing:.06em;font-size:16px}#shop button img{width:64px;height:28px}#shop button.poor{opacity:.5}
#crew{background:#0d0f16f2}#crew h2{margin-top:auto}#crewlist{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:12px}#crewlist button{display:flex;flex-direction:column;align-items:flex-start;gap:4px;width:220px;padding:14px;text-align:left;letter-spacing:.04em;text-transform:none}#crewlist button.on{border-color:var(--teal)}#crewlist img{width:72px;height:72px}#crewlist b{font:900 28px var(--fd)}#crewlist i{font-style:normal;color:var(--teal);text-transform:uppercase;letter-spacing:.14em;font-size:14px}#crewlist em{font-style:normal;color:var(--sig)}
#mate{position:absolute;left:max(14px,env(safe-area-inset-left));top:96px;display:none;gap:8px;align-items:center;background:#0009;padding:6px 10px 6px 6px;font-size:15px}#mate img{width:40px;height:40px}#mate b,#mate span{display:block}#mate span{color:var(--teal)}#mate u{display:block;height:5px;background:#0008;margin-top:3px}#mate u i{display:block;height:100%;background:#3fe0c5}.istouch #mate{top:46%;font-size:12px}.istouch #mate img{display:none}
#scope{position:absolute;inset:0;display:none;background:radial-gradient(circle at 50% 50%,transparent 0 33vmin,#000 34vmin)}#scope::before,#scope::after{content:'';position:absolute;left:50%;top:calc(50% - 33vmin);width:1px;height:66vmin;background:#000}#scope::after{left:calc(50% - 33vmin);top:50%;width:66vmin;height:1px}
.post{display:flex;""")
psub("1-5 weapons ·", "1-9, 0 weapons · N fire mode · Q next weapon · Right mouse aim · C roll · B partners · V partner orders ·")
psub('</style>', open(base+'glass.css').read()+open(base+'theme.css').read()+open(base+'ui.css').read()+'</style>')
psub('family=Big+Shoulders+Display:wght@700;900&family=Barlow+Condensed:wght@500;600', 'family=Barlow+Condensed:wght@500;600;700;800&family=Pixelify+Sans:wght@700')
psub('<i id="focus" style="background:#c99bff"></i></div>', '<i id="focus" style="background:#c99bff"></i></div><div class="bar"><i id="food" style="background:#8ff0a4"></i></div>')
open(base+'saltline.html','w').write(page)

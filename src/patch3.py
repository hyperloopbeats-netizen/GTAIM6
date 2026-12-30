# applied inside patch.py, before the engine modules are inserted
sub("return {\n    init, tone, noise,", "return {\n    init, tone, noise, nodes: () => [ac, out, noiseBuf],")
sub("if (weather.rain > .05) Audio_.noise(.6, weather.rain * .1, 6000); ", "")
sub("if (Math.random() < .25) Audio_.noise(1.6, sea * .12, 500); ", "")
sub("if (moving && (stepT -= dt) <= 0)", "if (false && moving && (stepT -= dt) <= 0)")
# gun icons
sub("      if (i === 4) { rr(g, 26, 16, 72, 14, m, 2);", """      if (i === 5) { rr(g, 50, 16, 60, 9, m, 2); rr(g, 34, 14, 30, 18, d, 5); circ(g, 49, 23, 6, '#4a4f59'); poly(g, [[34, 26], [50, 30], [36, 52], [20, 48]], '#a86f48'); }
      if (i === 6) { rr(g, 30, 22, 94, 7, m); rr(g, 40, 7, 40, 9, d, 4); rr(g, 46, 14, 4, 10, d); rr(g, 68, 14, 4, 10, d); rr(g, 36, 22, 40, 12, m, 3); poly(g, [[38, 22], [38, 36], [4, 48], [4, 26]], '#a86f48'); rr(g, 58, 32, 8, 12, d); }
      if (i === 7) { rr(g, 28, 12, 80, 18, m, 3); rr(g, 108, 16, 16, 7, d); circ(g, 70, 38, 13, d); circ(g, 70, 38, 5, '#4a4f59'); poly(g, [[36, 30], [50, 30], [42, 52], [28, 50]], m); rr(g, 6, 14, 24, 14, d, 3); }
      if (i === 8) { rr(g, 24, 16, 78, 16, m, 2); rr(g, 102, 20, 22, 6, d); rr(g, 52, 32, 30, 18, '#6b7a4a', 3); poly(g, [[94, 30], [88, 54], [92, 54], [99, 30]], d); poly(g, [[99, 30], [108, 54], [112, 54], [104, 30]], d); poly(g, [[24, 16], [24, 34], [2, 42], [2, 20]], m); rr(g, 40, 8, 40, 5, d, 2); }
      if (i === 9) { rr(g, 8, 18, 96, 18, '#8a9a5a', 5); poly(g, [[104, 14], [124, 27], [104, 40]], '#d6453d'); rr(g, 8, 14, 10, 26, d, 3); rr(g, 46, 34, 9, 18, m, 2); rr(g, 70, 34, 9, 14, d, 2); rr(g, 50, 8, 22, 11, d, 3); }
      if (i === 10) { for (const x of [44, 84]) { circ(g, x, 33, 17, '#6b7a4a'); rr(g, x - 6, 8, 12, 10, d, 2); rr(g, x + 4, 8, 12, 4, m, 2); g.strokeStyle = m; g.lineWidth = 2; g.beginPath(); g.arc(x - 9, 11, 5, 0, 7); g.stroke(); rr(g, x - 16, 31, 32, 3, '#4a5a32'); } }
      if (i === 4) { rr(g, 26, 16, 72, 14, m, 2);""")
sub("kind === 'weapon' ? [0, 1, 2, 3, 4] :", "kind === 'weapon' ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] :")
sub("reloading = w === 3 ? 1.6 : 1.1;", "reloading = WEAPONS[w].rl || (w === 3 ? 1.6 : 1.1);")
sub("P.mesh.gun.visible = P.weapon > 0; P.mesh.gun.scale.z = BOXZ[P.weapon];", "")
sub("(P.car && !(P.weapon === 1 || P.weapon === 2))) return;", "(P.car && !WEAPONS[P.weapon].drive)) return;")
# running
a = src.index("  const len = Math.hypot(ix, iy), sprint = keys.ShiftLeft"); b = src.index("  if (keys.Space && P.y === 0) P.vy = 6.2;")
src = src[:a] + "  const speed = footMove(ix, iy, keys.ShiftLeft || keys.ShiftRight || Math.hypot(stick.x, stick.y) > .95, dt);\n" + src[b:]
# aiming: mouse, camera, zoom
sub("function look(dx, dy) { camYaw", "function look(dx, dy) { const z = camera.fov / 68; dx *= z; dy *= z; camYaw")
sub("if (TOUCH || state !== 'play') return; if (!document.pointerLockElement)", "if (TOUCH || state !== 'play') return; if (e.button === 2) { aimHeld = true; return; } if (!document.pointerLockElement)")
sub("addEventListener('mouseup', () => { if (drag", "addEventListener('mouseup', e => { if (e.button === 2) return; if (drag")
sub(": aiming ? 4.2 : 6;", ": aiming ? lerp(4.2, WEAPONS[P.weapon].scope ? 1.1 : 2.7, aimAmt) : 6;")
sub("- (focusOn ? 8 : 0), Math.min(1, rawDt * 4))", "- (focusOn ? 8 : 0) - aimAmt * (WEAPONS[P.weapon].scope ? 50 : 20) + (move.sprinting ? 7 : 0), Math.min(1, rawDt * 9))")
# open stores: move the three shops back into their blocks and clear the front of those blocks
sub("guns:   { ...front(2, 6),", "guns:   { ...front(2, 6), z: roadAt(6) + ROAD / 2 + 11.5,")
sub("paint:  { ...front(5, 2),", "paint:  { ...front(5, 2), z: roadAt(2) + ROAD / 2 + 11.5,")
sub("clinic: { ...front(6, 4),", "clinic: { ...front(6, 4), z: roadAt(4) + ROAD / 2 + 11.5,")
sub("for (const k of ['paint', 'guns', 'clinic', 'police']) {\n  const p", "for (const k of ['police']) {\n  const p")
sub("for (const k of ['paint', 'guns', 'clinic', 'police']) {", "for (const k of ['police']) {") if "for (const k of ['paint', 'guns', 'clinic', 'police']) {" in src else None
sub("const PLACES = {", "for (const [k, i, j] of [['guns', 2, 6], ['paint', 5, 2], ['clinic', 6, 4]]) sign({ guns: 'GILL & SON', paint: 'COASTLINE RESPRAY', clinic: 'CALDER CLINIC' }[k], { guns: '#ffb347', paint: '#ff5d8f', clinic: '#7fe8ff' }[k], blockC(i), 5.9, roadAt(j) + ROAD / 2 + 3.6, Math.PI, 12);\nconst PLACES = {")
sub("building(cx - inner / 2 + s * (a + .5), cz - inner / 2 + s * (b + .5), w, d, h, STYLES[srnd() * STYLES.length | 0]);",
    "const style = STYLES[srnd() * STYLES.length | 0];\n    if (['2,6', '5,2', '6,4'].includes(key)) { if (split === 2 && b === 0) continue; if (split === 1) { building(cx, cz + inner / 2 - 9, w, 16, h, style); continue; } }\n    building(cx - inner / 2 + s * (a + .5), cz - inner / 2 + s * (b + .5), w, d, h, style);")
sub("x.onclick = () => { state = 'play'; show(null); lock(); };", "x.onclick = () => { state = 'play'; show(null); lock(); };")

# world extends east and west for the venues
sub("EDGE = HALF + ROAD / 2 + WALK;", "EDGE = HALF + ROAD / 2 + WALK, XW = EDGE + 240;")
sub("if (Math.abs(c.x) > lim) { c.x = clamp(c.x, -lim, lim); c.vx *= -.3; }", "if (Math.abs(c.x) > XW - 1.5) { c.x = clamp(c.x, -XW + 1.5, XW - 1.5); c.vx *= -.3; }")
sub("P.x = clamp(P.x, -EDGE + .5, EDGE - .5);", "P.x = clamp(P.x, -XW + .5, XW - .5);")
sub("p.x = clamp(p.x, -EDGE + 1, EDGE - 1);", "p.x = clamp(p.x, -XW + 1, XW - 1);")
sub("g.fillStyle = '#e4cd9a'; g.fillRect(-EDGE, EDGE, EDGE * 2, 46);", "g.fillStyle = '#e4cd9a'; g.fillRect(-EDGE, EDGE, EDGE * 2, 46); drawDistricts(g);")
sub("drawMap(bigG, 900, EDGE * 2 + 140, 0, 0, 0, 0);", "drawMap(bigG, 900, XW * 2 + 40, 0, 0, 0, 0);")
sub("view = EDGE * 2 + 140, x =", "view = XW * 2 + 40, x =")
sub("x: clamp(x, -HALF, HALF), z: clamp(z, -HALF, HALF)", "x: clamp(x, -XW + 4, XW - 4), z: clamp(z, -HALF, HALF)")
# thinking people
sub("if (!p.target && !p.cop && dist(p, P) > 160) { removePed(p); continue; }", "if (!p.target && !p.cop && !p.group && dist(p, P) > 160) { removePed(p); continue; }")
sub("const d = dist(p, P);\n    if (p.cop || (p.target && p.armed)) {", "const d = dist(p, P);\n    if (p.smart) { [tx, tz, speed] = think(p, dt); } else if (p.cop || (p.target && p.armed)) {")
sub("const want = Math.atan2(tx - p.x, tz - p.z);\n    p.yaw += angDiff(want, p.yaw) * Math.min(1, dt * 8);\n    p.x += Math.sin(p.yaw) * speed * dt; p.z += Math.cos(p.yaw) * speed * dt;",
    "const want = Math.atan2(tx - p.x, tz - p.z);\n    p.yaw += angDiff(p.aiming && p.foe && p.yawLock !== undefined ? p.yawLock : want, p.yaw) * Math.min(1, dt * 8);\n    p.x += Math.sin(want) * speed * dt; p.z += Math.cos(want) * speed * dt;")
sub("if (P.car) hurtCar(P.car, 5), hurt(2); else hurt(7);", "if (P.car) npcCarHit(p, P.car), hurt(2); else hurt(7);")
sub("peds.filter(p => !p.cop && !p.target && !p.dead).length < cap", "peds.filter(p => !p.cop && !p.target && !p.dead && !p.group).length < cap")
# fire modes
sub("(!fired || WEAPONS[P.weapon].auto)", "(!fired || autoNow())")

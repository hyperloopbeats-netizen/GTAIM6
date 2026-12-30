# finishing pass renders the frame; side jobs do not advance the story
sub("  renderer.render(scene, camera);\n  requestAnimationFrame(frame);", "  present();\n  requestAnimationFrame(frame);")
sub("cash(M.def.pay); save.mission++; persist();\n    const last = save.mission === MISSIONS.length;", "cash(M.def.pay); if (!M.def.side) save.mission++; persist();\n    const last = !M.def.side && save.mission === MISSIONS.length;")
sub("const s = STATIONS[station]; if (!s || !inCar)", "const s = Audio_.ownMusic ? null : STATIONS[station]; if (!s || !inCar)")

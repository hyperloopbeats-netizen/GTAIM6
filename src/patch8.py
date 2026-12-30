# clear some city blocks for places you can walk into
sub("function building(x, z, w, d, h, style) {", "const OPEN = new Set(['3,3', '4,3', '4,4', '2,4', '5,4', '3,5', '4,5', '3,2', '2,5', '5,3']);\nfunction building(x, z, w, d, h, style) {\n  if (OPEN.has(Math.floor((x + HALF) / CELL) + ',' + Math.floor((z + HALF) / CELL))) return;")
# walk into the sea
sub("P.z = clamp(P.z, -EDGE - 58, EDGE + 40);", "P.z = clamp(P.z, -EDGE - 58, EDGE + 130);")
# rounded bodywork
a = src.index("function extrude(key, pts, width) {"); b = src.index("const rimG = new T.CylinderGeometry")
src = src[:a] + r'''function extrude(key, pts, width) {
  if (!profiles.has(key)) {
    const s = new T.Shape(), n = pts.length;
    pts.forEach((p, i) => {
      const q = pts[(i + n - 1) % n], r = pts[(i + 1) % n];
      const cut = (o) => { const dx = o[0] - p[0], dy = o[1] - p[1], len = Math.hypot(dx, dy) || 1, k = Math.min(.34, len * .45) / len; return [p[0] + dx * k, p[1] + dy * k]; };
      const u = cut(q), v = cut(r);
      i ? s.lineTo(u[0], u[1]) : s.moveTo(u[0], u[1]); s.quadraticCurveTo(p[0], p[1], v[0], v[1]);
    });
    const bev = Math.min(.24, width * .2);
    const g = new T.ExtrudeGeometry(s, { depth: width - bev * 2, bevelEnabled: true, bevelSize: bev * .8, bevelOffset: -bev * .8, bevelThickness: bev, bevelSegments: 4, curveSegments: 5 });
    g.translate(0, 0, -(width - bev * 2) / 2); g.rotateY(-Math.PI / 2); roundOff(g); profiles.set(key, g);
  }
  return profiles.get(key);
}
/* pinch nose, tail and shoulders, then smooth the shading across soft edges */
function roundOff(g) {
  g.computeBoundingBox(); const bb = g.boundingBox, mid = (bb.min.z + bb.max.z) / 2, half = (bb.max.z - bb.min.z) / 2, tall = bb.max.y - bb.min.y || 1, p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = clamp((Math.abs(p.getZ(i) - mid) / half - .55) / .45, 0, 1), u = (p.getY(i) - bb.min.y) / tall;
    p.setX(i, p.getX(i) * (1 - .2 * t * t) * (1 - .1 * u * u));
  }
  g.computeVertexNormals();
  const nr = g.attributes.normal, at = new Map(), keys = [];
  for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) * 200) + ',' + Math.round(p.getY(i) * 200) + ',' + Math.round(p.getZ(i) * 200); keys.push(k); if (!at.has(k)) at.set(k, []); at.get(k).push(i); }
  const out = new Float32Array(p.count * 3), a = new T.Vector3(), b = new T.Vector3(), sum = new T.Vector3();
  for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(nr, i); sum.set(0, 0, 0); for (const j of at.get(keys[i])) { b.fromBufferAttribute(nr, j); if (a.dot(b) > .45) sum.add(b); } sum.normalize().toArray(out, i * 3); }
  g.setAttribute('normal', new T.BufferAttribute(out, 3));
}
/* tyres and rims with soft shoulders */
wheelG.copy(new T.LatheGeometry([[0, -.17], [.3, -.17], [.39, -.15], [.43, -.09], [.44, 0], [.43, .09], [.39, .15], [.3, .17], [0, .17]].map(([x, y]) => new T.Vector2(x, y)), 26).rotateZ(Math.PI / 2));
''' + src[b:]
sub("const rimG = new T.CylinderGeometry(.22, .22, .34, 8).rotateZ(Math.PI / 2)", "const rimG = new T.CylinderGeometry(.24, .24, .36, 22).rotateZ(Math.PI / 2)")
a = src.index("  add(new T.Mesh(extrude(car.type + 'b',"); b = src.index("  const top = y1 + ch, a = cz - cl / 2")
src = src[:a] + r'''  add(new T.Mesh(extrude(car.type + 'b', boat ? [[-L, .1], [L - 1.6, .1], [L, y1 - .1], [-L, y1 - .1]]
    : car.type === 'hyper' ? [[-L, y0 + .08], [-L + .35, y0 - .08], [L - .35, y0 - .08], [L + .08, y0 + .06], [L - .15, y0 + .24], [L - 1.25, y1 - .02], [.2, y1], [-L + .9, y1 + .2], [-L + .02, y1 + .14]]
    : [[-L, y0 + .14], [-L + .3, y0 - .02], [L - .3, y0 - .02], [L + .02, y0 + .2], [L - .1, y1 - .24], [L - .55, y1 - .08], [L - 1.2, y1 + .02], [-L + .55, y1 + .07], [-L + .02, y1 - .14]], d.w), car.body));
''' + src[b:]
sub("add(new T.Mesh(extrude(car.type + 'c', [[a, y1], [b, y1], [b - rake, top], [a + (car.type === 'van' ? .1 : .4), top]], cw), glassM));",
    "add(new T.Mesh(extrude(car.type + 'c', car.type === 'van' ? [[a, y1 - .05], [b, y1 - .05], [b - rake, top], [a + .1, top]] : [[a - .1, y1 - .06], [b + .1, y1 - .06], [b - rake * .55, top - .1], [b - rake - .15, top + .02], [a + .65, top + .02], [a + .2, top - .14]], cw), glassM));")
sub("box(cw + .02, .1, Math.max(.2, cl - rake - .4), roof, 0, top + .02, cz - rake / 2 + .2, g);",
    "{ const len = Math.max(.6, cl - rake - .3), lid = new T.Mesh(extrude(car.type + 'r', [[-len / 2, 0], [len / 2, 0], [len / 2 - .2, .14], [-len / 2 + .2, .14]], cw * .9), roof); lid.position.set(0, top - .06, cz - rake / 2 + .1); lid.castShadow = true; g.add(lid); }")

/* ELIUD's bottle of water: clay. One solid that melts from any form into any other, with a rounded rim and true edges.

   A form is a function (x, z) => distance to its edge: below 0 inside, above 0 outside. Two forms mix by mixing the
   distances, so a disc can become a star, a letter with holes, or two pieces, and every step between is a clean solid.

     const c = Clay.solid(s, { color: "#ff4a26" });  s.scene.add(c.mesh);
     c.form(Clay.disc(1.5), Clay.star(5, 1.7), p, { tall: 0.5, edge: 0.15 });   // p: 0 is the first, 1 the second
     c.box(w, d, r, { tall, edge });                                             // rounded boxes, much quicker

   The middle of the solid is its origin, so it can be spun and turned over. A disc whose edge is half its height is a ball. */
(function (g) {
  const T = g.THREE;

  // ---- forms ----
  const disc = (r) => Object.assign((x, z) => Math.hypot(x, z) - r, { reach: r });
  const box = (w, d, r = 0) => { const q = Math.min(r, w / 2, d / 2), a = w / 2 - q, b = d / 2 - q; return Object.assign((x, z) => { const u = Math.abs(x) - a, v = Math.abs(z) - b; return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - q; }, { reach: Math.max(w, d) / 2 }); };
  /** n round petals. */
  const flower = (n, r, deep = 0.16) => Object.assign((x, z) => { const a = Math.atan2(x, -z), k = r * (1 - deep + deep * Math.cos(n * a)); return (Math.hypot(x, z) - k) * 0.85; }, { reach: r });
  /** Exact distance to a closed outline, worked out once on a fine grid. rings: [[[x, z], ...], ...]; holes are rings too. soft: rounds the corners. */
  const poly = (rings, soft = 0) => {
    const reach = Math.max(...rings.flat().map((p) => Math.max(Math.abs(p[0]), Math.abs(p[1])))) + 0.001, N = 200, R = reach * 1.7, f = new Float32Array(N * N), segs = rings.flatMap((r) => r.map((p, i) => [p, r[(i + 1) % r.length]]));
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = ((i / (N - 1)) * 2 - 1) * R, z = ((j / (N - 1)) * 2 - 1) * R; let best = 1e9, inside = false;
      for (const [[ax, az], [bx, bz]] of segs) { const ux = bx - ax, uz = bz - az, k = Math.min(1, Math.max(0, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))), q = (x - ax - ux * k) ** 2 + (z - az - uz * k) ** 2; if (q < best) best = q; if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside; }
      f[i + j * N] = Math.sqrt(best) * (inside ? -1 : 1) - soft;
    }
    return Object.assign((x, z) => { const u = Math.min(N - 1.001, Math.max(0, ((x / R + 1) / 2) * (N - 1))), v = Math.min(N - 1.001, Math.max(0, ((z / R + 1) / 2) * (N - 1))), i = u | 0, j = v | 0, a = u - i, b = v - j, k = i + j * N; return (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + N] * (1 - a) + f[k + N + 1] * a) * b; }, { reach: reach + soft });
  };
  /** n points, the first one pointing away from the camera. fat: how far in the valleys are. */
  const star = (n, r, fat = 0.5, soft = 0.12) => poly([Array.from({ length: 2 * n }, (_, i) => { const a = (i * Math.PI) / n, q = (i % 2 ? r * fat : r) - soft; return [Math.sin(a) * q, -Math.cos(a) * q]; })], soft);
  /** A letter, from the path that scripts/outline.mjs writes. size: the em. (cx, cy): the point of the letter that becomes the middle, in its own 1000 units. */
  const glyph = (d, size, cx, cy, soft = 0) => { const k = size / 1000; return poly(new T.SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap((p) => p.subPaths.map((s) => s.getPoints(10).map((q) => [(q.x - cx) * k, (q.y - cy) * k]))), soft); };

  /** From a block to a letter, or back: the block is cut away until only the letter is left. Mixing distances would break a C or an O into crumbs. */
  const carve = (block, letter, k, more = 1.2) => Object.assign((x, z) => Math.max(letter(x, z) - more * (1 - k) ** 2.4, block(x, z) - more * k), { reach: k <= 0 ? block.reach : Math.max(letter.reach, block.reach) });

  // ---- the solid ----
  const solid = (stage, look = {}) => {
    const geo = new T.BufferGeometry(), mesh = stage.solid(geo, look); mesh.frustumCulled = false; geo.boundingBox = new T.Box3(); geo.computeBoundingBox = () => {};
    let room = 0, pos, nor, idx, was = "", field = new Float32Array(0);
    /** loops: [{ p: [x, z, x, z...], n: [same, pointing outwards], hole }] */
    const build = (loops, tall, edge) => {
      const E = Math.min(edge, tall / 2), K = E > 0.3 ? 12 : 4, rings = 2 * (K + 1), count = loops.reduce((a, l) => a + l.p.length / 2, 0), need = count * (rings + 2);
      if (need > room) { room = Math.ceil(need * 1.5); pos = new T.BufferAttribute(new Float32Array(room * 3), 3); nor = new T.BufferAttribute(new Float32Array(room * 3), 3); idx = new T.BufferAttribute(new Uint32Array(room * 9), 1); [pos, nor, idx].forEach((a) => a.setUsage(T.DynamicDrawUsage)); geo.dispose(); geo.setAttribute("position", pos); geo.setAttribute("normal", nor); geo.setIndex(idx); }
      const P = pos.array, N = nor.array, I = idx.array; let v = 0, q = 0; const caps = [], low = [1e9, 1e9], high = [-1e9, -1e9];
      for (const l of loops) {
        const m = l.p.length / 2, start = v;
        for (let r = 0; r < rings; r++) { const top = r > K, a = ((top ? r - K - 1 : r - K) / K) * (Math.PI / 2), c = Math.cos(a), s = Math.sin(a), y = (top ? tall / 2 - E : E - tall / 2) + s * E; for (let i = 0; i < m; i++, v++) { const nx = l.n[2 * i], nz = l.n[2 * i + 1]; P[3 * v] = l.p[2 * i] - nx * E * (1 - c); P[3 * v + 1] = y; P[3 * v + 2] = l.p[2 * i + 1] - nz * E * (1 - c); N[3 * v] = nx * c; N[3 * v + 1] = s; N[3 * v + 2] = nz * c; } }
        for (let r = 0; r < rings - 1; r++) for (let i = 0; i < m; i++) { const a = start + r * m + i, b = start + r * m + ((i + 1) % m); I[q++] = a; I[q++] = a + m; I[q++] = b; I[q++] = b; I[q++] = a + m; I[q++] = b + m; }
        for (let i = 0; i < m; i++) { low[0] = Math.min(low[0], l.p[2 * i]); high[0] = Math.max(high[0], l.p[2 * i]); low[1] = Math.min(low[1], l.p[2 * i + 1]); high[1] = Math.max(high[1], l.p[2 * i + 1]); }
        caps.push({ l, m, bottom: start, top: start + (rings - 1) * m });
      }
      const flat = (c) => Array.from({ length: c.m }, (_, i) => new T.Vector2(c.l.p[2 * i], c.l.p[2 * i + 1])); // the outer line never crosses itself
      for (const c of caps.filter((c) => !c.l.hole)) {
        const holes = caps.filter((h) => h.l.hole && h.l.of === c.l); let faces;
        if (c.l.round) { faces = []; for (let i = 1; i < c.m - 1; i++) faces.push([0, i, i + 1]); } else faces = T.ShapeUtils.triangulateShape(flat(c), holes.map(flat));
        for (const at of ["top", "bottom"]) { const map = [c, ...holes].flatMap((h) => Array.from({ length: h.m }, (_, i) => h[at] + i)), base = v; map.forEach((k) => { P[3 * v] = P[3 * k]; P[3 * v + 1] = P[3 * k + 1]; P[3 * v + 2] = P[3 * k + 2]; N[3 * v] = N[3 * v + 2] = 0; N[3 * v + 1] = at === "top" ? 1 : -1; v++; });
          for (const [a, b, d] of faces) { const up = (P[3 * (base + b)] - P[3 * (base + a)]) * (P[3 * (base + d) + 2] - P[3 * (base + a) + 2]) - (P[3 * (base + b) + 2] - P[3 * (base + a) + 2]) * (P[3 * (base + d)] - P[3 * (base + a)]) < 0; const f = up === (at === "top"); I[q++] = base + a; I[q++] = base + (f ? b : d); I[q++] = base + (f ? d : b); } }
      }
      pos.needsUpdate = nor.needsUpdate = idx.needsUpdate = true; geo.setDrawRange(0, q); geo.boundingBox.min.set(low[0], -tall / 2, low[1]); geo.boundingBox.max.set(high[0], tall / 2, high[1]);
    };
    const me = { mesh };
    me.box = (w, d, r, { tall = 0.4, edge = 0.06 } = {}) => {
      const key = `b${w},${d},${r},${tall},${edge}`; if (key === was) return me; was = key; const q = Math.max(0.001, Math.min(r, w / 2, d / 2)), p = [], n = [], S = q > 0.6 ? 18 : 8;
      [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([a, b, k]) => { for (let i = 0; i <= S; i++) { const t = ((k + i / S) * Math.PI) / 2, c = Math.cos(t), s = Math.sin(t); p.push(a * (w / 2 - q) + c * q, b * (d / 2 - q) + s * q); n.push(c, s); } });
      build([{ p, n, round: true }], tall, Math.min(edge, Math.min(w, d) / 2)); return me;
    };
    me.form = (a, b, k, { tall = 0.4, edge = 0.06, fine = 110, id = "" } = {}) => {
      if (k <= 0) b = a; if (k >= 1) a = b; const key = `f${id}${a.reach},${b.reach},${a === b ? 0 : k},${tall},${edge}`; if (key === was && id) return me; was = key;
      const n = fine, R = Math.max(a.reach, b.reach) * 1.06, h = (2 * R) / (n - 1); if (field.length < n * n) field = new Float32Array(n * n); const f = field;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i * h - R, z = j * h - R; f[i + j * n] = i === 0 || j === 0 || i === n - 1 || j === n - 1 ? 1 : (a === b ? a(x, z) : a(x, z) * (1 - k) + b(x, z) * k) || 1e-9; }
      // Walk round every edge of the form (marching squares), always with the solid on the same side.
      const next = new Map(), at = (e) => { const o = e & 1, c = e >> 1, i = c % n, j = (c / n) | 0, d = o ? c + n : c + 1, u = f[c] / (f[c] - f[d]); return o ? [i * h - R, (j + u) * h - R] : [(i + u) * h - R, j * h - R]; };
      for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
        const c = i + j * n, A = f[c] < 0, B = f[c + 1] < 0, C = f[c + n + 1] < 0, D = f[c + n] < 0, s = A | (B << 1) | (C << 2) | (D << 3); if (s === 0 || s === 15) continue;
        const top = c * 2, rt = (c + 1) * 2 + 1, bot = (c + n) * 2, lf = c * 2 + 1, go = (p, q) => next.set(p, q);
        if (s === 1) go(top, lf); else if (s === 2) go(rt, top); else if (s === 3) go(rt, lf); else if (s === 4) go(bot, rt); else if (s === 5) { go(top, rt); go(bot, lf); } else if (s === 6) go(bot, top); else if (s === 7) go(bot, lf); else if (s === 8) go(lf, bot); else if (s === 9) go(top, bot); else if (s === 10) { go(rt, bot); go(lf, top); } else if (s === 11) go(rt, bot); else if (s === 12) go(lf, rt); else if (s === 13) go(top, rt); else go(lf, top);
      }
      const loops = [], val = (x, z) => { const u = Math.min(n - 1.001, Math.max(0, (x + R) / h)), v = Math.min(n - 1.001, Math.max(0, (z + R) / h)), i = u | 0, j = v | 0, p = u - i, q = v - j, c = i + j * n; return (f[c] * (1 - p) + f[c + 1] * p) * (1 - q) + (f[c + n] * (1 - p) + f[c + n + 1] * p) * q; };
      while (next.size) { const first = next.keys().next().value, p = [], q = []; let e = first, area = 0, last = null; do { const to = next.get(e); next.delete(e); const [x, z] = at(e); if (!last || Math.hypot(x - last[0], z - last[1]) > h * 0.12) { const gx = val(x + h, z) - val(x - h, z), gz = val(x, z + h) - val(x, z - h), l = Math.hypot(gx, gz) || 1; p.push(x, z); q.push(gx / l, gz / l); last = [x, z]; } e = to; } while (e !== undefined && e !== first && next.size >= 0 && next.has(e));
        for (let i = 0, m = p.length; i < m; i += 2) { const k2 = (i + 2) % m; area += p[i] * p[k2 + 1] - p[k2] * p[i + 1]; } if (p.length > 6) loops.push({ p, n: q, area }); }
      // The biggest loop is solid. A loop that turns the other way is a hole in the smallest solid round it.
      const sign = Math.sign(loops.reduce((a, l) => (Math.abs(l.area) > Math.abs(a) ? l.area : a), 0)), out = loops.filter((l) => Math.sign(l.area) === sign);
      loops.forEach((l) => { if (Math.sign(l.area) === sign) return; l.hole = true; l.of = out.filter((o) => inside(o.p, l.p[0], l.p[1])).sort((a, b) => Math.abs(a.area) - Math.abs(b.area))[0]; });
      if (sign < 0) loops.forEach((l) => { const p = [], q = []; for (let i = l.p.length - 2; i >= 0; i -= 2) { p.push(l.p[i], l.p[i + 1]); q.push(l.n[i], l.n[i + 1]); } l.p = p; l.n = q; });
      build(loops, tall, edge); return me;
    };
    return me;
  };
  const inside = (p, x, z) => { let on = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > z !== p[j + 1] > z && x < ((p[j] - p[i]) * (z - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) on = !on; return on; };
  g.Clay = { solid, disc, box, flower, star, poly, glyph, carve };
})(window);

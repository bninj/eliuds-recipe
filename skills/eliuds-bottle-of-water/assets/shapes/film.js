/* Every shape: one red ball becomes everything motion design is made of, and never leaves the picture.
   Icons, video formats, a phone, a chart, lettering, a field of tiles, a name. One take, sixty pictures a second. */
const { seg, ease, lerp, spring, knock, glide, clamp, mix } = Film, C = Clay;
const RED = "#ff4a26", PAPER = "#efece5", YELLOW = "#f4c33c", INK = "#16324a", BLUE = "#a9c9ee", WHITE = "#f4f2ed", PINK = "#f3b6c6";

// ---- when things happen ----
const LAND = [0.5, 1.15, 1.8, 2.45], WORLD = [PAPER, YELLOW, INK, PINK, BLUE];
const AT = { wide: 2.72, puck: 3.2, square: 3.72, tall: 4.28, merge: 4.95, skin: 5.5, rows: 5.75, floor: 6.85, stand: 7, dance: 8.15, type: 8.85, surge: 9.65, ball: 10.3, hit: 11.05, hit2: 11.7, hit3: 12.35, mark: 12.95, end: 16 };

// ---- the formats, side by side. The tall one becomes the phone, and everything after happens round it ----
const WIDE = [6, 3.375], SQUARE = [3.375, 3.375], TALL = [2.7, 4.8], PHONE = [3.9, 6.93], H = 0.5, GAP = 0.35;
const SX = WIDE[0] / 2 + GAP + SQUARE[0] / 2, X0 = SX + SQUARE[0] / 2 + GAP + TALL[0] / 2;
const DAYS = ["M", "T", "W", "T", "F", "S", "S"], WEEK = [0.42, 0.62, 0.34, 0.78, 0.5, 1, 0.66], NEXT = [0.7, 0.4, 0.86, 0.52, 0.94, 0.6, 0.3], RUN = 5;
const rowZ = (i) => -2.02 + i * 0.8, colX = (i) => X0 + (i - 3) * 1.34, EM = 3.05, letterX = (i) => X0 + ((WORD.letters[i].x + WORD.letters[i].w / 2 - WORD.w / 2) * EM) / 1000;
const TILE = 1, NX = 30, NZ = 24, NAME_EM = 1.32, NAME_Z = -0.2;
const flight = (u) => 4 * u * (1 - u);

Stage.make({
  size: [1920, 1080], duration: AT.end, samples: (t) => (t < 14 ? 28 : 24), background: "#d9d6cf",
  handovers: [
    { at: 2.72, carrier: "hero", secs: 1.2, how: "the play sign it has become stretches into a wide screen" },
    { at: 5.5, carrier: "hero", secs: 1.4, how: "the tall video shrinks into one line of the app that was under it" },
    { at: 7.2, carrier: "hero", secs: 1.4, how: "the phone becomes the floor, and its lines stand up as a chart" },
    { at: 9, carrier: "hero", secs: 1.2, how: "the columns are carved into letters" },
    { at: 10.7, carrier: "hero", secs: 1.4, how: "one letter rolls itself up into the ball and jumps" },
    { at: 12.7, carrier: "hero", secs: 1.4, how: "the ball lands as the apostrophe, and the tiles turn over around it" },
  ],
  setup(s) {
    const { T, scene } = s;
    const text = (x, str, px, py, size, weight, color, align = "left", track = -0.02) => { x.font = `${weight} ${size}px Host`; x.letterSpacing = `${track * size}px`; x.fillStyle = color; x.textAlign = align; x.textBaseline = "alphabetic"; x.fillText(str, px, py); };

    // The floor has two colours at a time: a hit sends the next one out in a ring. A second ring can open it.
    const base = (s.base = s.ground(INK)); base.position.y = -0.7; s.floor = s.ground("#ffffff"); s.flood = { a: { value: new T.Color() }, b: { value: new T.Color() }, at: { value: new T.Vector3() }, hole: { value: new T.Vector3() } };
    s.floor.material.transparent = false; s.floor.material.onBeforeCompile = (q) => { Object.assign(q.uniforms, { fa: s.flood.a, fb: s.flood.b, fat: s.flood.at, fhole: s.flood.hole }); q.vertexShader = "varying vec3 vP;\n" + q.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvP=position;"); q.fragmentShader = "varying vec3 vP;uniform vec3 fa,fb,fat,fhole;\n" + q.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\nif(distance(vP.xz,fhole.xy)<fhole.z)discard;diffuseColor.rgb*=distance(vP.xz,fat.xy)<fat.z?fb:fa;"); };

    // The one we follow, and the solids it meets.
    s.hero = C.solid(s, { color: RED, rough: 0.36 }); s.hero.mesh.name = "hero"; scene.add(s.hero.mesh);
    s.forms = [C.disc(1.4), C.flower(5, 1.65, 0.2), C.star(5, 1.95, 0.52, 0.16), C.poly([[[-0.95, -1.25], [1.25, 0], [-0.95, 1.25]]], 0.22)];
    const clay = (color, rough = 0.5) => { const c = C.solid(s, { color, rough }); scene.add(c.mesh); return c; };
    s.tall = clay(RED, 0.36); s.square = clay(YELLOW, 0.4); s.phone = clay(INK, 0.45); s.puck = clay(WHITE); s.rows = WEEK.map((_, i) => (i === 0 ? s.puck : i === RUN ? null : clay(WHITE)));
    s.glyphs = WORD.letters.map((l) => C.glyph(l.d, EM, l.w / 2, -350)); s.block = C.box(0.92, 0.92, 0.14);

    // Printed things. The names of the formats sit on their screens; the days go along with their line.
    const label = (str, w, ink = "#fff4ee") => { const m = s.ink(w, 0.9, (x) => text(x, str, 0.02, 0.68, 0.66, 560, ink, "left", -0.03), { sharp: 200 }); m.renderOrder = 3; scene.add(m); m.shown = 0; return m; };
    s.names = [label("16:9", 1.7), label("1:1", 1.1, "#16324a"), label("9:16", 1.7)];
    s.days = DAYS.map((d) => { const m = s.ink(0.6, 0.6, (x) => text(x, d, 0.3, 0.45, 0.42, 520, "#f4f2ed", "center", 0), { sharp: 260 }); scene.add(m); return m; });
    s.head = s.ink(3.4, 0.7, (x) => text(x, "This week", 0.02, 0.5, 0.52, 560, "#f4f2ed"), { sharp: 260, say: "This week", high: 0.52 }); scene.add(s.head);

    // The field: tiles flush with the floor. The other side of every tile holds its own part of the name.
    const pic = document.createElement("canvas"), k = 150; pic.width = NX * k; pic.height = 8 * k; const x = pic.getContext("2d"); x.scale(k, k); x.fillStyle = PAPER; x.fillRect(0, 0, NX, 8);
    x.font = `600 ${NAME_EM}px Host`; x.letterSpacing = `${-0.03 * NAME_EM}px`; const whole = x.measureText("ELIUD’s bottle of water").width, before = x.measureText("ELIUD").width, through = x.measureText("ELIUD’").width, left = NX / 2 - whole / 2, line = 4 + NAME_Z + 0.7;
    text(x, "ELIUD", left, line, NAME_EM, 600, "#0c1822", "left", -0.03); text(x, "s bottle of water", left + through, line, NAME_EM, 600, "#0c1822", "left", -0.03); text(x, "Motion design, made in code", NX / 2, line + 1.62, 0.62, 480, "#0c1822", "center", -0.015);
    s.mark = [X0 - whole / 2 + (before + through) / 2 - 0.015 * NAME_EM, line - 4 - 0.579 * NAME_EM]; const q = MARK.letters[0]; s.quote = C.glyph(q.d, NAME_EM, q.w / 2, -579);
    const tex = new T.CanvasTexture(pic); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 16; tex.generateMipmaps = true; tex.minFilter = T.LinearMipmapLinearFilter;
    const geo = s.slab(TILE, TILE, 0.3, { r: 0.03, edge: 0.02, steps: 1 }); geo.translate(0, -0.15, 0); // turned over about its middle
    s.field = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color: "#ffffff", roughness: 0.7, shadowSide: T.FrontSide }), NX * NZ);
    const cell = new Float32Array(NX * NZ * 2), side = new Float32Array(NX * NZ * 3), hues = [YELLOW, BLUE, RED, WHITE, BLUE, YELLOW].map((c) => new T.Color(c)); s.cells = [];
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const n = i + j * NX, cx = i - NX / 2 + 0.5, cz = j - NZ / 2 + 0.5, h = hues[(i * 7 + j * 11 + ((i * j) % 5)) % 6]; cell.set([cx, cz], 2 * n); side.set([h.r, h.g, h.b], 3 * n); s.cells.push([X0 + cx, cz]); }
    geo.setAttribute("cell", new T.InstancedBufferAttribute(cell, 2)); geo.setAttribute("side", new T.InstancedBufferAttribute(side, 3));
    [["ELIUD’s bottle of water", whole, NAME_EM, line - 4 - 0.7], ["Motion design, made in code", 8, 0.62, line - 4 + 1.4]].forEach(([say, w, high, z]) => { const m = s.ink(w, high, () => {}, { sharp: 1, say, high }); m.position.set(X0, 0.01, z); scene.add(m); (s.said ||= []).push(m); }); // empty: they tell the checker where the words are
    s.calm = { value: 0 }; s.gap = { value: 1 }; s.field.material.onBeforeCompile = (m) => { Object.assign(m.uniforms, { pic: { value: tex }, ink: { value: new T.Color(INK) }, paper: { value: new T.Color(PAPER) }, calm: s.calm, wide: s.gap }); m.vertexShader = "attribute vec2 cell;attribute vec3 side;varying vec3 vP,vN,vS;varying vec2 vC;\n" + m.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvP=position;vN=normal;vS=side;vC=cell;");
      m.fragmentShader = "varying vec3 vP,vN,vS;varying vec2 vC;uniform sampler2D pic;uniform vec3 ink,paper;uniform float calm,wide;\n" + m.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>\nvec2 g=vC+vec2(vP.x,-vP.z)*wide;vec3 under=abs(g.y)<3.99?texture2D(pic,vec2(g.x/${NX}.+.5,.5-g.y/8.)).rgb:paper;diffuseColor.rgb=vN.y>.8?ink:vN.y<-.3?under:mix(vS,paper,calm);`).replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\nif(vN.y<-.3){material.specularColor*=.15;material.specularColorBlended*=.15;}"); } // the printed side is matt;
    s.field.castShadow = s.field.receiveShadow = true; s.field.frustumCulled = false; scene.add(s.field);
  },
  draw(t, s) {
    const { hero, camera: c, sun, sky } = s, m = hero.mesh, T = s.T, travel = ease.travel, soft = ease.soft;
    let x = 0, y = 0, z = 0; m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1); m.visible = true;

    // ---- the floor: every landing sends the next colour out ----
    let n = 0; while (n < 4 && t >= LAND[n]) n++; const since = n ? t - LAND[n - 1] : 0; s.flood.a.value.set(WORLD[Math.max(0, n - 1)]); s.flood.b.value.set(WORLD[n]); s.flood.at.value.set(0, 0, n ? 34 * seg(since, 0, 0.62, (p) => p ** 1.5) : 0);
    if (t > AT.floor + 0.62) { s.flood.a.value.set(INK); s.flood.b.value.set(INK); }

    // ---- 1. a ball lands, and hops through the icons ----
    if (t < AT.wide) {
      const tall = t < LAND[0] ? 1.9 : lerp(1.9, H, spring(t - LAND[0], 3.2, 0.62)), f = s.forms;
      if (t < LAND[0]) { y = 2.5 * (1 - (t / LAND[0]) ** 2); hero.box(1.9, 1.9, 0.95, { tall: 1.9, edge: 0.95 }); m.scale.set(0.97, 1.06, 0.97); }
      else {
        const k = n - 1, last = k === 3, up = LAND[k] + 0.12, u = last ? 0 : seg(t, up, LAND[k + 1]), hit = t - LAND[k], turn = Math.PI * seg(u, 0.05, 0.98, soft);
        if (k === 0 && u <= 0) { const r = lerp(0.95, 1.4, spring(hit, 3.2, 0.62)); hero.box(2 * r, 2 * r, r, { tall, edge: Math.min(tall / 2, lerp(0.95, 0.14, seg(hit, 0, 0.1))) }); }
        else hero.form(last ? f[3] : f[k], last ? f[3] : f[k + 1], seg(u, 0.12, 0.72, soft), { tall: k === 0 ? Math.max(0.3, tall) : H, edge: 0.14 });
        y = 2 * flight(u); if (k === 1) m.rotation.z = -turn; else m.rotation.x = -turn; if (k === 1) m.rotation.y = 0.35 * Math.sin(Math.PI * u);
        const q = knock(hit, 4, 11) * (1 - seg(u, 0, 0.1)), crouch = last ? 0 : seg(t, LAND[k] + 0.03, up, soft) * (1 - seg(u, 0, 0.12)); m.scale.set(1 + 0.12 * q + 0.05 * crouch, 1 - 0.3 * q - 0.22 * crouch, 1 + 0.12 * q + 0.05 * crouch);
      }
      y += t < LAND[0] ? 0.95 * m.scale.y : (n === 1 && t < LAND[0] + 0.12 ? tall / 2 : H / 2) * m.scale.y;
    }

    // ---- 2. the formats: a white puck runs along and knocks each one out of the last ----
    const wide = m, square = s.square.mesh, puck = s.puck.mesh, merge = seg(t, AT.merge, AT.merge + 0.62, travel), joined = AT.merge + 0.62;
    square.visible = t >= AT.square && merge < 0.97; const kick = (at) => spring(t - at, 2.1, 0.74);
    if (t >= AT.wide && t < joined) { const p = seg(t, AT.wide, AT.wide + 0.5, travel); if (p < 1) hero.form(s.forms[3], C.box(...WIDE, lerp(1.6, 0.34, p)), p, { tall: H, edge: 0.1, fine: 150 }); else hero.box(lerp(WIDE[0], 2, merge), lerp(WIDE[1], 4, merge), 0.34, { tall: H - 0.06 * merge, edge: 0.1 }); x = lerp(0, X0, merge) - 0.07 * knock(t - AT.square, 3, 7); y = H / 2 + 0.5 * flight(seg(t, AT.wide, AT.wide + 0.5)) - 0.04 * merge; }
    const sq = kick(AT.square); if (square.visible) { s.square.box(lerp(SQUARE[0], 2.2, merge), lerp(lerp(3.15, SQUARE[1], clamp(sq) ** 3), 4.2, merge), 0.3, { tall: H - 0.02 - 0.03 * merge, edge: 0.1 }); square.position.set(lerp(lerp(WIDE[0] / 2 - SQUARE[0] / 2 - 0.02, SX, sq), X0, merge) - 0.06 * knock(t - AT.tall, 3, 7), H / 2 - 0.01, 0); }
    s.names[0].position.set(x - WIDE[0] / 2 + 1.15, H + 0.003, WIDE[1] / 2 - 0.55); s.names[1].position.set(square.position.x - SQUARE[0] / 2 + 0.85, H + 0.003, SQUARE[1] / 2 - 0.55);

    // ---- 3. all three slide into one, which grows into a phone and then shrinks into one line of it ----
    const grow = seg(t, AT.merge, AT.merge + 0.62, travel), tw = lerp(TALL[0], PHONE[0], grow), td = lerp(TALL[1], PHONE[1], grow), skin = seg(t, AT.skin, AT.skin + 0.6, travel), lift = seg(t, AT.skin - 0.12, AT.skin + 0.1, soft);
    const flat = seg(t, AT.floor, AT.floor + 0.75, (p) => p ** 2.4), top = H * (1 - seg(t, AT.floor, AT.floor + 0.85, soft)); // the phone becomes the floor
    const len = (i) => lerp(0.5, 2.55 * WEEK[i], spring(t - AT.rows - i * 0.045, 2.2, 0.8)), stand = (i) => seg(t, AT.stand + i * 0.065, AT.stand + i * 0.065 + 0.75, travel), high = (i) => 4.3 * lerp(WEEK[i], NEXT[i], spring(t - AT.dance - (6 - i) * 0.05, 1.7, 0.72));
    const inRows = t >= AT.skin + 0.09, isType = (i) => t >= AT.type + i * 0.05;
    const over = lerp(H - 0.06, H + 0.012, seg(t, AT.tall + 0.36, AT.tall + 0.6, soft)); // comes out from under the square, ends above it
    const out = kick(AT.tall), tx = lerp(SX + SQUARE[0] / 2 - TALL[0] / 2 - 0.02, X0, out), slab = [tw, lerp(lerp(3.15, TALL[1], clamp(out) ** 2), PHONE[1], grow), lerp(0.3, 0.46, grow), { tall: over, edge: 0.1 }]; s.tall.mesh.visible = t >= AT.tall && t < joined; if (s.tall.mesh.visible) { s.tall.box(...slab); s.tall.mesh.position.set(tx, over / 2, 0); }
    if (t >= joined && t < AT.ball) {
      x = tx; hero.box(...slab); y = H / 2 + 0.006;
      if (lift > 0) { const w = lerp(PHONE[0], len(RUN), skin), d = lerp(PHONE[1], 0.5, skin); hero.box(w, d, lerp(0.46, 0.25, skin), { tall: lerp(H, 0.22, skin), edge: lerp(0.1, 0.07, skin) }); x = X0 + lerp(0, -1.05 + len(RUN) / 2, skin); z = lerp(0, rowZ(RUN), skin); y = lerp(H / 2, top + 0.11, skin) + 0.72 * lift * (1 - skin ** 2); }
    }
    s.names[2].position.set(tx - tw / 2 + 1.15, H + 0.02, td / 2 - 0.6); s.names.forEach((q, i) => { q.shown = seg(t, [AT.wide + 0.42, AT.square + 0.2, AT.tall + 0.2][i], [AT.wide + 0.72, AT.square + 0.45, AT.tall + 0.45][i], soft); q.visible = q.shown > 0 && t < AT.merge + 0.3; q.material.opacity = 1 - seg(t, AT.merge - 0.02, AT.merge + 0.12); });
    s.phone.mesh.visible = t > AT.merge + 0.6 && t < 7.62; if (s.phone.mesh.visible) { const w = lerp(PHONE[0] - 0.03, 74, flat); s.phone.box(w, lerp(PHONE[1] - 0.03, 74, flat), lerp(0.45, 5, flat), { tall: H - 0.012, edge: 0.1 }); s.phone.mesh.position.set(X0, H / 2 - 0.006 - (H - top), 0); s.phone.mesh.material.roughness = lerp(0.45, 0.97, seg(t, AT.floor + 0.05, AT.floor + 0.4, soft)); } // as matt as the floor before it is the floor

    // The puck rises out of the wide screen, runs, jumps twice, and lies down as the first line.
    const run1 = seg(t, AT.puck + 0.12, AT.square, (p) => p ** 1.7), j1 = seg(t, AT.square, AT.square + 0.26), run2 = seg(t, AT.square + 0.26, AT.tall, (p) => p ** 1.5), j2 = seg(t, AT.tall, AT.tall + 0.28), home = seg(t, AT.merge - 0.1, AT.merge + 0.6, travel);
    puck.visible = t > AT.puck - 0.12 && t < AT.ball + 0.6; if (t < AT.skin + 0.1) { const R = 0.34, px = t < AT.square ? lerp(-WIDE[0] / 2 + 0.75, WIDE[0] / 2 - R, run1) : t < AT.tall ? lerp(lerp(WIDE[0] / 2 - R, SX - 1.1, j1), SX + SQUARE[0] / 2 - R, run2) : lerp(SX + SQUARE[0] / 2 - R, X0, seg(j2, 0, 1)); s.puck.box(lerp(2 * R, 0.5, home), lerp(2 * R, 0.5, home), 0.4, { tall: 0.24, edge: 0.07 }); puck.position.set(lerp(px, X0 - 0.8, home), H + 0.12 - 0.26 * (1 - spring(t - AT.puck + 0.12, 3, 0.6)) + 0.75 * flight(j1) + 0.85 * flight(j2) + 0.72 * lift, lerp(-0.45, rowZ(0), home)); }

    // ---- 4. lines, columns, letters: the same seven solids ----
    const jump = seg(t, AT.ball, AT.hit), sunk = (i) => seg(t, AT.ball + 0.04 + Math.abs(i - RUN) * 0.055, AT.ball + 0.4 + Math.abs(i - RUN) * 0.055, soft); // outwards from the gap the ball left
    for (let i = 0; i < 7; i++) {
      const it = i === RUN ? hero : s.rows[i], o = it.mesh, p = stand(i), L = len(i); if (i && i !== RUN) o.visible = inRows && sunk(i) < 1; if (i === 0) o.visible = puck.visible && sunk(0) < 1; if (!inRows || t >= AT.ball + 0.7) { if (i === 0 ? t >= AT.ball + 0.7 : i !== RUN) o.visible = false; continue; }
      if (i === 0 && t < AT.skin + 0.1) continue;
      if (i === RUN && (p <= 0 || t >= AT.ball)) { if (t >= AT.ball) continue; continue; }
      const k = seg(t, AT.type + i * 0.05, AT.type + i * 0.05 + 0.62, travel), wave = Math.exp(-(((t - AT.surge - i * 0.085) / 0.16) ** 2)), tall = lerp(lerp(0.22, high(i), p), H, k) + 1.9 * wave * k, px = lerp(lerp(X0 - 1.05 + L / 2, colX(i), p), letterX(i), k), pz = lerp(rowZ(i), 0, p), w = lerp(L, 0.92, p);
      if (k <= 0) it.box(w, lerp(0.5, 0.92, p), lerp(0.25, 0.14, p), { tall, edge: 0.07 }); else it.form(C.carve(s.block, s.glyphs[i], k), s.block, 0, { tall, edge: 0.05, fine: 96, id: k >= 1 ? `g${i}` : "" });
      if (i !== RUN) o.material.color.set(mix(WHITE, INK, clamp((sunk(i) - 0.45) / 0.5))); // by the time it is level with the floor it is the floor
      const land = 0.12 * (t < AT.type ? knock(t - AT.stand - i * 0.065 - 0.7, 3, 9) : 0), arc = 0.7 * flight(seg(p, 0, 1)) * (1 - k); o.scale.set(1, 1 - land, 1);
      const at = [px, top + (tall / 2) * (1 - land) + arc - sunk(i) * (H + 0.1) + (i === 0 ? 0.73 * (1 - seg(t, AT.skin + 0.18, AT.skin + 0.4, ease.leave)) : 0), pz]; if (i === RUN) [x, y, z] = at; else o.position.set(...at);
    }
    s.days.forEach((q, i) => { const p = stand(i); q.visible = inRows && t < AT.type + 0.5; q.position.set(lerp(X0 - 1.5, colX(i), p), top + 0.006, lerp(rowZ(i), 1.05, p)); q.scale.setScalar(1 + 0.6 * p); q.material.opacity = 1 - seg(t, AT.type, AT.type + 0.2); });
    s.head.visible = inRows && t < AT.floor + 0.5; s.head.position.set(X0 + 0.05, top + 0.006, -2.82); s.head.material.opacity = 1 - seg(t, AT.floor, AT.floor + 0.25);

    // ---- 5. the I rolls up into the ball, and every bounce goes through the floor ----
    const from = letterX(RUN), B2 = [X0 - 4.6, 1.7], hits = [[AT.hit, X0 + 1, 0.2], [AT.hit2, ...B2], [AT.hit3, ...s.mark]];
    if (t >= AT.ball) {
      const roll = seg(t, AT.ball, AT.ball + 0.34, soft), a = t < AT.hit ? [jump, from, 0, hits[0][1], hits[0][2], 3.6] : t < AT.hit2 ? [seg(t, AT.hit, AT.hit2), hits[0][1], hits[0][2], ...B2, 2.9] : t < AT.hit3 ? [seg(t, AT.hit2, AT.hit3), ...B2, ...s.mark, 2.9] : [seg(t, AT.hit3, AT.mark), ...s.mark, ...s.mark, 1.7], [u, ax, az, bx, bz, h] = a;
      const lastHit = t < AT.hit ? 9 : t - (t < AT.hit2 ? AT.hit : t < AT.hit3 ? AT.hit2 : AT.hit3), be = seg(t, AT.hit3 + 0.08, AT.mark - 0.06, soft), R = 0.88, tall = lerp(lerp(H, 2 * R, roll), 0.09, be), q = lastHit < 0.14 ? 1 - lastHit / 0.14 : 0;
      if (be > 0) hero.form(C.disc(R), s.quote, be, { tall, edge: Math.min(tall / 2, lerp(R, 0.04, be)) }); else if (roll < 1) { const w = lerp(0.13 * EM, 2 * R, roll), d = lerp(0.7 * EM, 2 * R, roll), r = lerp(0.02, w / 2, soft(clamp(roll * 2.2))); hero.box(w, d, r, { tall, edge: Math.min(tall / 2, Math.max(0.05, r)) }); } // letter, capsule, ball
      else hero.box(2 * R, 2 * R, R, { tall: 2 * R, edge: R });
      const done = t > AT.mark ? 0.25 * knock(t - AT.mark, 3.4, 10) : 0; m.scale.set(1 + 0.16 * q, 1 - 0.26 * q - done, 1 + 0.16 * q); x = lerp(ax, bx, u); z = lerp(az, bz, u); y = h * flight(u) + (tall / 2) * m.scale.y; m.rotation.x = be > 0 && be < 1 ? -2 * Math.PI * soft(be) : 0;
    }
    if (m.visible) m.position.set(x, y, z);

    // ---- 6. the field ----
    s.field.visible = t >= AT.hit; s.flood.hole.value.set(hits[0][1], hits[0][2], t >= AT.hit ? 60 * seg(t, AT.hit, AT.hit + 3, (p) => p) * 0.75 : 0); s.floor.visible = t < AT.hit3;
    if (s.field.visible) {
      s.calm.value = seg(t, 13.3, 14, soft); s.base.material.color.set(mix(INK, "#d8d0c2", s.calm.value)); s.floor.position.y = 0.004; const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3(), X = new T.Vector3(1, 0, 0);
      s.cells.forEach(([cx, cz], i) => {
        let up = 0, tilt = 0; hits.forEach(([when, hx, hz], k) => { if (t < when) return; const r = Math.hypot(cx - hx, cz - hz), a = t - when - r / 15, power = [1.25, 1.1, 0.35][k] * Math.exp(-r * 0.05); if (a > 0) { up += power * Math.sin(Math.min(1, a / 0.62) * Math.PI) ** 2; up -= 0.16 * knock(a - 0.6, 2.2, 6) * power; } });
        const r = Math.hypot(cx - hits[2][1], cz - hits[2][2]), f = seg(t, AT.hit3 + r / 15, AT.hit3 + r / 15 + 0.6, travel); up += 0.62 * Math.sin(Math.PI * f); const gap = 1 - 0.035 * seg(t, AT.hit, AT.hit + 0.2) * (1 - s.calm.value) + 0.095 * s.calm.value;
        P.set(cx, up - 0.15, cz); Q.setFromAxisAngle(X, Math.PI * f); s.field.setMatrixAt(i, M.compose(P, Q, S.set(gap, 1, gap)));
      }); s.field.instanceMatrix.needsUpdate = true; s.gap.value = 1 - 0.035 * (1 - s.calm.value) + 0.095 * s.calm.value;
    }

    else s.floor.position.y = 0;

    s.said.forEach((q) => { q.visible = t > 13.2; });

    // ---- light ----
    const end = seg(t, 12.9, 13.9, soft); // bright paper would wash the ink out: less bloom for the name
    sun.turn = glide([[0, -48], [2.6, -30], [5, -38], [7.8, -62], [9.4, -42], [12, -30], [14, -48], [17, -44]], 1)(t); sun.lift = glide([[0, 36], [5, 40], [7.8, 30], [9.4, 34], [12, 36], [14, 38], [17, 38]], 1)(t); sun.power = 6; sun.color = "#ffe9c4"; sun.wide = 1.3; sun.far = 60; sky.power = 2.1; sky.color = "#c3d2f0"; sky.low = "#e4e2ea"; s.bounce.power = 0.35; s.bounce.color = "#ffe2c8"; s.look.exposure = 0.9 - 0.07 * end; s.look.bloom = 0.12 - 0.095 * end; s.look.contrast = 0.2; s.look.color = 1.08;

    // ---- the camera ----
    const g = (keys, w = 0.55) => glide(keys, w)(t);
    c.at = [g([[0, 0], [2.6, 0], [3.3, 0.5], [4.8, 4.2], [5.7, X0], [7.95, X0], [10.2, X0], [11.6, X0 - 1.4], [12.4, X0], [17, X0]]), g([[0, 1.75], [0.7, 1.35], [2.4, 1.2], [3.2, 0], [6.75, 0], [7.95, 1.7], [8.75, 1.4], [9.45, 0.3], [10.6, 1.2], [12, 0.6], [13, 0], [17, 0]]), g([[0, 0], [5.4, 0.1], [6.75, 0], [10.4, 0], [11.4, 0.3], [13.2, 0.35], [17, 0.35]])];
    c.far = Math.exp(g([[0, 13], [0.6, 14], [2.5, 14], [3.3, 16.5], [4.7, 23.5], [5.7, 19.5], [6.75, 18], [7.95, 20.5], [8.75, 20], [9.5, 21], [10.3, 22], [11.4, 27], [12.4, 28], [13.6, 20.5], [17, 19.5]].map(([a, b]) => [a, Math.log(b)])));
    c.turn = g([[0, -26], [2.5, 10], [3.4, -4], [4.7, -10], [5.6, 6], [6.75, 14], [7.95, -30], [8.75, -36], [9.5, -8], [10.3, 14], [11.6, 22], [12.6, 10], [13.7, 0], [17, 0]]); c.lift = g([[0, 24], [2.5, 46], [3.3, 56], [4.7, 58], [5.6, 66], [6.75, 62], [7.95, 17], [8.75, 20], [9.5, 60], [10.3, 42], [11.6, 36], [12.6, 50], [13.8, 83], [17, 84]]);
    c.lens = g([[0, 24], [12.5, 24], [13.9, 10], [17, 10]]); c.far *= Math.tan(Math.PI / 15) / Math.tan((c.lens * Math.PI) / 360); // a longer lens at the end: the name lies flat
    c.open = 0.009 * Math.min(c.far, 30) * g([[0, 1.5], [2.5, 1.2], [3.4, 0.5], [6.75, 0.6], [7.95, 1.3], [9.5, 0.5], [10.6, 1.1], [12, 1], [13.6, 0.2], [17, 0.2]]); c.focus = t < AT.wide ? [x, 0.8, z] : t > AT.ball && t < AT.hit3 ? [x, 1, z] : null;
    s.shade.at = [c.at[0], 0, c.at[2] - 0.5]; s.shade.wide = clamp((c.far * Math.tan((c.lens * Math.PI) / 360) * 0.95) / Math.tan(Math.PI / 15), 13, 30);
  },
});

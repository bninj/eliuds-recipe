/* Sunside: a made-up calendar that keeps your day in daylight. One take, one sun.
   We follow a coral "Run" as it leaves the dark end of the day, and the sun that finds it writes the name. */
const { seg, ease, lerp, spring, knock, curve, glide, clamp } = Film;

// ---- the week: seven columns, hours running towards us ----
const COL = 2.62, HOUR = 1.18, WIDE = 2.34, TALL = 0.34;
const X = (day) => (day - 3) * COL, Z = (hour) => (hour - 13) * HOUR;
const WHITE = "#f2f1ee", SKY = "#b9cbe2", BUTTER = "#f0d9a0", INK = "#23314a", CORAL = "#ff4f2e";
const WEEK = [ // day, start, hours, title, colour
  [0, 9, 1.5, "Team plan", WHITE], [0, 11.25, 1, "Dentist", SKY], [0, 13.5, 2, "Write report", WHITE],
  [1, 9.75, 2, "Workshop", INK], [1, 12.5, 1, "Lunch, Ana", BUTTER], [1, 15.25, 1.5, "Invoices", WHITE],
  [2, 9, 1, "Stand-up", WHITE], [2, 10.25, 1.75, "Design review", SKY, -0.12], [2, 12.5, 1, "Lunch", WHITE, -0.42], [2, 13.75, 1.5, "Client call", WHITE, 0.45],
  [3, 9.25, 2.25, "Interviews", WHITE], [3, 15.5, 1.75, "Budget", INK],
  [4, 9, 1, "Stand-up", WHITE], [4, 10.5, 2.5, "Build day", WHITE], [4, 14.25, 1.25, "Demo", SKY],
  [5, 10, 2, "Market", BUTTER], [5, 13.5, 1.75, "Football", WHITE],
  [6, 12, 2.5, "Roast at Mum's", WHITE], [6, 17.25, 1, "Call Grandad", SKY],
];
const NAME_Z = 1.7, EM = 5.6, DOT = 0.72;
const RUN = { day: 2, from: 17, to: 13 }, runZ = (h) => Z(h + 0.5);

// ---- when things happen ----
const AT = { rise: 1.7, press: 5.6, lift: 5.85, room: 6.85, land: 8.2, dusk: 10.3, sink: 10.5, dot: 11.0, dawn: 12.05, end: 16.5 };

Stage.make({
  size: [1920, 1080], duration: AT.end, samples: (t) => (t < 2.6 ? 48 : t < 14.6 ? 30 : 22), background: "#c6cedb",
  handovers: [
    { at: 2.6, carrier: "run", secs: 2.2, how: "the camera rises off the Run slab and the whole week was around it" },
    { at: 6.7, carrier: "run", secs: 2, how: "the slab is carried from the dark into the sun, and we go with it" },
    { at: 11, carrier: "run", secs: 2.4, how: "the week sinks into the ground at dusk, and the lit slab becomes the dot of the i" },
  ],
  setup(s) {
    const { T, scene } = s; s.ground("#e6e8ea");
    const text = (x, str, px, py, size, weight, color, align = "left", track = -0.02) => { x.font = `${weight} ${size}px Host`; x.letterSpacing = `${track * size}px`; x.fillStyle = color; x.textAlign = align; x.textBaseline = "alphabetic"; x.fillText(str, px, py); };
    const clock = (h) => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;

    s.slabs = WEEK.map(([day, start, hours, title, color, gives = 0]) => {
      const d = hours * HOUR - 0.1, m = s.solid(slab_(s, d), { color }), ink = color === INK ? "#eef2f8" : "#1c2432";
      const label = s.ink(WIDE, d, (x) => { text(x, title, 0.2, 0.42, 0.27, 560, ink); text(x, `${clock(start)} to ${clock(start + hours)}`, 0.2, 0.7, 0.18, 420, ink + "d8", "left", 0); }, { sharp: 240 });
      label.position.y = TALL + 0.002; m.add(label); m.position.set(X(day), 0, Z(start + hours / 2)); scene.add(m); return { m, day, start, gives, z: m.position.z };
    });

    // The Run: coloured resin, thicker than paper, and it lets some light through.
    const d = 1 * HOUR - 0.1; s.run = new T.Group(); s.run.name = "run"; scene.add(s.run);
    s.block = s.solid(slab_(s, d), { color: CORAL, rough: 0.34 }); s.run.add(s.block);
    s.face = s.ink(WIDE, d, () => {}, { sharp: 520, rough: 0.5 }); s.face.position.y = TALL + 0.002; s.block.add(s.face); s.face.now = null;
    s.setClock = (h, out) => { const k = Math.round(h * 200) + out * 7; if (s.face.now === k) return; s.face.now = k; s.face.repaint((x) => {
      x.save(); x.beginPath(); x.rect(0, 0.18, WIDE, 0.42); x.clip(); text(x, "Run", 0.2, 0.56 - out * 0.44, 0.44, 600, "#fff7f2"); x.restore(); const y = 0.86, hh = Math.floor(h + 1e-6), f = h - hh;
      x.save(); x.beginPath(); x.rect(0, 0.62, WIDE, 0.32); x.clip(); [[hh, -f], [hh + 1, 1 - f]].forEach(([v, o]) => text(x, `${v}:00`, 0.205, y - (o + out) * 0.32, 0.22, 480, "#fff7f2", "left", 0)); x.restore(); }); };

    // Printed on the ground: hours, days and the first line are there from the start. The sun prints the second.
    const spill = s.ink(7, 7, (x) => { const q = x.createRadialGradient(3.5, 3.5, 0.2, 3.5, 3.5, 3.5); [[0, 1], [0.15, 0.62], [0.35, 0.26], [0.6, 0.08], [1, 0]].forEach(([p, a]) => q.addColorStop(p, `rgba(255,79,46,${a})`)); x.fillStyle = q; x.fillRect(0, 0, 7, 7); }, { sharp: 40 });
    spill.material = new T.MeshBasicMaterial({ map: spill.material.map, transparent: true, blending: T.AdditiveBlending, depthWrite: false }); spill.position.y = 0.004; scene.add(spill); s.spill = spill;
    const print = (w, dd, paint, x, z, o) => { const m = s.ink(w, dd, paint, o); m.position.set(x, 0.002, z); m.renderOrder = 1; scene.add(m); (s.prints ||= []).push(m); return m; };
        for (let h = 9; h <= 19; h++) print(0.8, 0.4, (x) => text(x, String(h), 0.72, 0.3, 0.26, 460, "#3b4659", "right", 0), X(0) - WIDE / 2 - 0.62, Z(h) + 0.02, { sharp: 160 });
    ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].forEach((n, i) => print(WIDE, 0.6, (x) => text(x, n, 0.06, 0.45, 0.34, 520, "#2a3446"), X(i), Z(8.45), { sharp: 160 }));
    s.dark = print(12, 2, (x) => text(x, "It’s dark by four.", 6, 1.45, 1.42, 520, "#182033", "center", -0.035), 0, Z(19) + 2.1, { sharp: 170, say: "It's dark by four.", high: 1.42 }); s.dark.name = "dark";
    s.light = print(WIDE, 1.5, (x) => { text(x, "It’s light", 0.05, 0.62, 0.52, 540, "#1b2334", "left", -0.03); text(x, "at one.", 0.05, 1.16, 0.52, 540, "#1b2334", "left", -0.03); }, X(3), Z(13.55), { sharp: 420, say: "It's light at one.", high: 0.52 }); s.light.name = "light";

    // Something tall, far off to the south. Its shadow is the end of the day.
    s.hill = new T.Mesh(new T.BoxGeometry(300, 1, 1), new T.MeshStandardMaterial()); s.hill.castShadow = true; s.hill.geometry.translate(0, 0.5, 0); s.hill.scale.y = 20; s.hill.position.set(0, 0, 34); scene.add(s.hill);

    // The name stands on its edge. From above nobody sees it. Its shadow is what we read.
    const size = EM; s.name = new T.Group(); scene.add(s.name); s.name.position.z = NAME_Z; s.letters = NAME.letters.map((q) => { const m = s.solid(s.letter(q.d.replace(/$/, ""), size, 0.05), { shadowOnly: true }); m.position.set(((q.x - NAME.w / 2) * size) / 1000, 0, 0); s.name.add(m); return m; });
    s.end = print(16, 1.2, (x) => text(x, "Put your day in the light.", 8, 0.85, 0.72, 480, "#1b2334", "center", -0.025), 0, NAME_Z + 2.3, { sharp: 150, say: "Put your day in the light.", high: 0.72 }); s.end.name = "end"; s.prints.pop();
  },
  draw(t, s) {
    const { camera: c, sun, sky } = s;
    // ---- the Run ----
    const go = seg(t, AT.lift, AT.land, ease.travel), press = seg(t, AT.press, AT.press + 0.2, ease.soft) - seg(t, AT.lift - 0.03, AT.lift + 0.15, ease.soft), land = t - AT.land;
    const up = 1.5 * Math.sin(Math.PI * clamp(seg(t, AT.lift, AT.land)) ** 0.8) ** 1.15, z = lerp(runZ(RUN.from), runZ(RUN.to), go), speed = (seg(t + 0.03, AT.lift, AT.land, ease.travel) - seg(t - 0.03, AT.lift, AT.land, ease.travel)) / 0.06;
    const small = seg(t, AT.dot, AT.dot + 1.35, ease.travel), i = NAME.letters[4], dotX = ((i.x + i.w / 2 - NAME.w / 2) * EM) / 1000, dotZ = NAME_Z - 0.665 * EM;
    s.run.position.set(lerp(X(RUN.day), dotX, small), up - 0.058 - press * 0.1 - 0.05 * knock(land, 3, 9) + 0.9 * Math.sin(Math.PI * small), lerp(z, dotZ, small));
    s.run.scale.set(lerp(1, DOT / WIDE, small), lerp(1, 0.4, small), lerp(1, DOT / (HOUR - 0.1), small)); s.run.rotation.set(-0.16 * speed * 0.9 + 0.03 * knock(land, 3.4, 8), 0, 0.05 * Math.sin(Math.PI * go));
    s.setClock(lerp(RUN.from, RUN.to, seg(t, 6.4, 8, ease.travel)), seg(t, AT.dusk + 0.2, AT.dot + 0.1, ease.travel));
    // ---- the week makes room, then sinks into the ground at dusk ----
    s.slabs.forEach((q) => {
      const give = q.gives * spring(t - AT.room, 1.5, 0.72), hit = q.gives ? Math.sign(q.gives) * 0.03 * knock(land, 3, 7) : 0, late = q.day * 0.05 + (q.start - 9) * 0.03;
      const down = seg(t, AT.sink + late, AT.sink + late + 0.9, ease.travel); q.m.position.z = q.z + give * HOUR + hit; q.m.position.y = -0.058 - down * (TALL + 0.06); q.m.visible = down < 1; q.m.children[0].visible = down < 0.85;
    });
    // ---- the light: afternoon, dusk, night, and the next day at a run ----
    const DEG = Math.PI / 180, night = seg(t, AT.dusk, AT.dusk + 1.7, ease.soft) * (1 - seg(t, AT.dawn, AT.dawn + 1.4, ease.soft)), next = t > AT.dawn - 0.2, day = seg(t, AT.dawn, AT.dawn + 2.3, ease.travel);
    const edge = curve([[0, 18.4], [0.25, 18.2], [1.7, 16.5], [5, 16.03], [8, 15.95], [AT.dusk, 15.8], [AT.dusk + 1.4, 3], [AT.dawn, 3], [AT.dawn + 1.3, 27], [30, 27]])(t);
    sun.turn = next ? 0 : curve([[0, 20], [2.2, 26], [30, 26]])(t); sun.lift = next ? lerp(8, 45, day) - 0.7 * Math.max(0, t - AT.dawn - 2) : curve([[0, 29], [2.2, 25], [30, 25]])(t); sun.power = 6.2 + 0.6 * day; sun.color = next ? Film.mix("#ffbe86", "#fff5e4", seg(day, 0, 0.8)) : "#ffe6b0"; sun.wide = 1.1; sun.far = 64;
    s.hill.visible = edge < 26; s.hill.scale.y = Math.max(0.01, ((34 - Z(edge)) * Math.tan(sun.lift * DEG)) / Math.cos(sun.turn * DEG));
    sky.power = lerp(lerp(2, 0.95, seg(t, 11.4, AT.dawn - 0.2)), 0.5, night); sky.color = Film.mix("#8ebdf0", "#5f7fd0", night); sky.low = Film.mix("#d5dcf0", "#8fa0dc", night); s.bounce.power = lerp(0.3, 0.05, night); s.bounce.color = "#ffd9b4";
    // At sunrise the dot gets a deeper red, because full sun would bleach it.
    s.look.exposure = 0.92; s.look.contrast = 0.22; const lit = night * 0.9; s.block.material.color.set(Film.mix(CORAL, "#ee2a08", next ? day : 0)); s.block.material.emissiveIntensity = lit * 0.85; s.spill.material.opacity = lit * 0.5; s.spill.visible = lit > 0.01; s.spill.position.x = s.run.position.x; s.spill.position.z = s.run.position.z; s.spill.scale.setScalar(lerp(1, 0.55, small));
    s.light.shown = seg(t, 7.95, 8.55, ease.soft); // the sun prints the line as the Run arrives beside it
    s.letters.forEach((m, n) => { m.visible = t > AT.dawn - 0.35; m.position.y = 0.09 - EM * (1 - seg(t, AT.dawn - 0.32 + n * 0.02, AT.dawn - 0.05 + n * 0.02, ease.travel)); }); s.end.visible = s.name.visible = t > AT.dawn - 0.9; s.prints.forEach((m) => { m.visible = t < AT.dawn - 0.5; m.material.opacity = 1 - seg(t, AT.dusk + 0.8, AT.dusk + 1.7); }); s.end.material.opacity = seg(t, AT.dawn - 0.2, AT.dawn + 0.3, ease.soft);
    // ---- the camera ----
    const k = (a) => glide(a, 0.8)(t), last = [AT.dawn + 0.5, AT.end];
    c.at = [k([[0, X(2) + 0.42], [AT.rise, X(2) + 0.36], [4.3, 0], [AT.press, 0], [AT.land, X(2) + 1.35], [AT.dusk, X(2) + 1.5], [last[0], 0], [last[1], 0]]), 0.2, k([[0, runZ(17) - 1.35], [AT.rise, runZ(17) - 1.2], [4.3, 3.9], [AT.press, 3.8], [AT.land, runZ(13) + 0.1], [AT.dusk, runZ(13)], [last[0], NAME_Z], [last[1], NAME_Z]])];
    c.far = Math.exp(k([[0, 6.9], [AT.rise, 7.3], [4.3, 32], [AT.press, 31.4], [AT.land, 12.2], [AT.dusk, 11.6], [last[0], 100], [last[1], 95]].map(([a, b]) => [a, Math.log(b)])));
    c.turn = k([[0, 30], [AT.rise, 24], [4.3, 0], [AT.press, -1], [AT.land, -20], [AT.dusk, -25], [last[0], 0], [last[1], 0]]); c.lift = k([[0, 19], [AT.rise, 22], [4.3, 47], [AT.press, 47.5], [AT.land, 40], [AT.dusk, 38], [last[0], 89.4], [last[1], 89.4]]);
    c.lens = k([[0, 24], [AT.dusk + 0.4, 24], [last[0], 9.8], [last[1], 9.8]]); c.shift = [0, k([[0, 0], [AT.dusk + 0.6, 0], [last[0], 0.075], [last[1], 0.075]])]; c.open = 0.026 * c.far * k([[0, 0.95], [AT.rise, 0.95], [4.3, 0.3], [AT.press, 0.3], [AT.land, 0.9], [AT.dusk, 0.9], [last[0], 0], [last[1], 0]]);
    const f = s.run.position; c.focus = t < AT.dusk ? [f.x, TALL, f.z] : null;
    s.shade.at = [c.at[0], 0, c.at[2] - 1]; s.shade.wide = clamp(c.far * Math.tan((c.lens * Math.PI) / 360) * 5.2, 14, 36);
  },
});
function slab_(s, d) { return s.slab(WIDE, d, TALL, { r: 0.2, edge: 0.055 }); }

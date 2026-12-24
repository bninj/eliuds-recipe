// Six small tests, three seconds each. Every one is a single liquid move on its own. Run them with: node tests/run.mjs
const { lerp, clamp, seg, mix } = Film, { smooth, flow, body, shape, surface, column, tension, line, speak, inside, typed, follow } = Water, $ = (id) => document.getElementById(id), n = (v) => Math.round(v * 100) / 100;
const T = 3, TESTS = [];

// 1. A dot is a button is a card. Speed carries over, because the second pour starts before the first has settled.
const grow = body([[0, { x: 520, y: 540, w: 60, h: 60, r: 30 }], [0.3, { x: 960, y: 540, w: 460, h: 180, r: 90 }, { secs: 0.6, bounce: 0.2 }], [1.35, { x: 960, y: 540, w: 1100, h: 640, r: 56 }, { secs: 0.7, bounce: 0.12 }]]);
TESTS.push((t) => { const s = grow(t); inside($("label"), s, smooth((t - 0.5) / 0.35) * (1 - seg(t, 1.35, 1.55))); return shape(s); });

// 2. One becomes four, and four become one. They let go of each other with a neck.
const pill = { x: 960, y: 540, w: 420, h: 210, r: 105 }, four = [0, 1, 2, 3].map((i) => body([[0, pill], [0.35, { x: 960 + (i - 1.5) * 380, y: 540, w: 260, h: 260, r: 70 }, { secs: 0.75, bounce: 0.12 }], [1.75, pill, { secs: 0.7, bounce: 0.1 }]], { stretch: 0 }));
TESTS.push((t) => { tension($("water"), 0.9 * smooth((t - 0.25) / 0.15) * (1 - seg(t, 0.75, 1.1)) + 0.9 * smooth((t - 1.75) / 0.2) * (1 - seg(t, 2.35, 2.65))); return four.map((b) => shape(b(t))).join(""); });

// 3. One bar of a chart is the next page. The other bars sink; nothing is faded.
const page = body([[0, { x: 760, y: 820, w: 300, h: 760, r: 50 }], [0.9, { x: 960, y: 540, w: 2200, h: 1300, r: 50 }, { secs: 0.75, bounce: 0 }]]);
TESTS.push((t) => { $("under").innerHTML = [[0, 330, 300], [2, 1190, 480], [3, 1620, 620]].map(([i, x, h]) => `<path d="${shape({ x, y: 1080 - h / 2 + 60 + 900 * seg(t, 0.82 + i * 0.03, 1.4) ** 2.2, w: 300, h: h + 120, r: 50 })}" fill="#9DBBE6"/>`).join(""); return shape(page(t)); });

// 4. Typing, followed. The cursor stays near one place and the line goes past it.
const LINE = "Good motion never stops to change direction.", CW = 96, spot = (t) => 260 + typed(LINE, [[0, 12, 0.25, 0.75], [12, 24, 0.85, 1.4], [24, 44, 1.5, 2.5]], t) * CW;
TESTS.push((t) => { const x = follow(spot, 1240, t), k = typed(LINE, [[0, 12, 0.25, 0.75], [12, 24, 0.85, 1.4], [24, 44, 1.5, 2.5]], t); $("over").innerHTML = `<g transform="translate(${n(-x)} 0)" font-family="monospace" font-size="160" fill="#0b1c2c">${[...LINE].map((c, i) => (i < k ? `<text x="${260 + i * CW}" y="590" opacity="${n(clamp((k - i) * 2))}">${c}</text>` : "")).join("")}</g>`; return shape({ x: spot(t) - x + 14, y: 540, w: 12, h: 170, r: 6 }); });

// 5. Bars become words. Each bar is wiped away by the line it stands for. What is left of the last one is the full stop.
const ROWS = ["Pick one thing", "Follow it", "Never let it go"], WIDE = [];
TESTS.push((t) => { let d = "", words = ""; ROWS.forEach((s, i) => { const a = flow(t - 0.25 - i * 0.05, 0.6, 0.12), p = smooth((t - 1.05 - i * 0.09) / 0.7), y = lerp(480 + i * 150, 330 + i * 210, a), w = lerp([200, 460, 320][i], WIDE[i], a), x0 = lerp([300, 700, 1250][i], 300, a) + w * p; const end = i === 2 ? smooth((p - 0.8) / 0.2) : 0, x1 = lerp([300, 700, 1250][i], 300, a) + w + 44 * end, l = Math.max(w * (1 - p) + 44 * end, end * 32); if (p < 1 || end) d += shape({ x: x1 - l / 2, y: y + 34 * end, w: l, h: lerp(lerp(120, 76, a), 32, end), r: 38 }); if (p > 0) words += `<clipPath id="r${i}"><rect x="280" y="${y - 120}" width="${n(20 + w * p)}" height="240"/></clipPath><text x="300" y="${y + 52}" clip-path="url(#r${i})" font-size="150" letter-spacing="-6" fill="#0b1c2c">${s}</text>`; }); $("over").innerHTML = words; return d; });

// 6. Words that pour into each other. The shared word stays and glides; the water is the full stop the whole time.
let lines; const stops = () => lines.map((l, i) => ({ x: l.x + l.w + 24, y: l.y + 125, w: 36, h: 36, r: 18 }));
TESTS.push((t) => { speak([[-1, lines[0]], [0.8, lines[1]], [1.9, lines[2]]], t); const s = stops(); return shape(body([[0, s[0]], [0.82, s[1], { secs: 0.62, bounce: 0.1 }], [1.92, s[2], { secs: 0.62, bounce: 0.1 }]])(t)); });

document.fonts.load("600 100px Host").then(() => {
  lines = ["Water waits", "Water moves", "Water never stops"].map((s, i) => { const e = document.createElement("div"); e.className = "line"; e.textContent = s; $("words").append(e); return line(e, { x: 200, y: [440, 440, 440][i] }); });
  const pen = document.createElement("canvas").getContext("2d"); pen.font = "600 150px Host"; pen.letterSpacing = "-6px"; ROWS.forEach((s, i) => (WIDE[i] = pen.measureText(s).width));
  Film.make({ duration: T * TESTS.length, water: "#water", draw(t) { const k = Math.min(TESTS.length - 1, Math.floor(t / T + 1e-6)); $("under").innerHTML = $("over").innerHTML = ""; $("label").style.display = "none"; lines.forEach((l) => (l.el.style.display = "none")); tension($("water"), 0); $("water").setAttribute("d", TESTS[k](t - k * T)); } });
});

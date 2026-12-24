// Measure a finished video, ours or anyone's, and compare it with launch films.   node measure.mjs film.mp4
// The ranges are the middle half of 86 launch and studio films (first 75 seconds of each, December 2026).
// A guide, not a law: being outside one is a question to answer. Only needs ffmpeg.
import { spawnSync } from "child_process"; import { usage, stop } from "./browser.mjs";
const film = process.argv[2]; if (!film) usage("node measure.mjs film.mp4");
const RANGES = {
  "Picture filled": [0.12, 0.59, "things are small: bring the camera closer", "crowded, or a patterned ground: remove something"],
  "Width and height used": [0.49, 0.85, "the action sits in a small part of the picture", "no empty space left"],
  "Light to dark contrast": [126, 207, "flat: make the main thing stand out", "harsh"],
  "Big moments, share of time": [0.05, 0.15, "nothing surprises. A big moment changes over half the picture within a quarter of a second: a flood of colour, a pull-back", "too busy to follow"],
  "Nearly still, share of time": [0.04, 0.15, "no rest: hold while people read", "dead holds"],
  "Longest still, seconds": [0.8, 2.1, "", "a dead hold, unless it is the end screen"],
};
const read = (fps, w, h, pix, bytes) => {
  const r = spawnSync("ffmpeg", ["-v", "error", "-t", "75", "-i", film, "-an", "-vf", `fps=${fps},scale=${w}:${h}:force_original_aspect_ratio=increase:flags=area,crop=${w}:${h}`, "-f", "rawvideo", "-pix_fmt", pix, "-"], { maxBuffer: 2 ** 31 - 1 });
  if (r.error) stop("ffmpeg is not installed."); if (r.status) stop(String(r.stderr)); const n = w * h * bytes; return Array.from({ length: Math.floor(r.stdout.length / n) }, (_, i) => r.stdout.subarray(i * n, (i + 1) * n));
};
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : 0; }, pick = (s, q) => s[Math.round((s.length - 1) * q)], share = (a, f) => a.filter(f).length / (a.length || 1);
const LIN = Array.from({ length: 256 }, (_, i) => ((i /= 255) > 0.04045 ? ((i + 0.055) / 1.055) ** 2.4 : i / 12.92)), cube = (v) => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
const lab = (r, g, b) => { const [R, G, B] = [LIN[r], LIN[g], LIN[b]], x = cube((0.4125 * R + 0.3576 * G + 0.1804 * B) / 0.9505), y = cube(0.2127 * R + 0.7152 * G + 0.0722 * B), z = cube((0.0193 * R + 0.1192 * G + 0.9503 * B) / 1.0888); return [(116 * y - 16) * 2.55, 500 * (x - y), 200 * (y - z)]; };

const w = 320, h = 180, filled = [], box = [], contrast = [], moved = []; let last;
for (const f of read(4, w, h, "rgb24", 3)) {
  const px = Array.from({ length: w * h }, (_, i) => lab(f[i * 3], f[i * 3 + 1], f[i * 3 + 2])), grounds = [px.slice(0, w * 4), px.slice(-w * 4)].map((e) => [0, 1, 2].map((k) => median(e.map((p) => p[k])))); // sky above, sea below: both are ground
  const xs = [], ys = []; px.forEach((p, i) => { if (grounds.every((g) => Math.hypot(p[0] - g[0], p[1] - g[1], p[2] - g[2]) > 14)) { xs.push(i % w); ys.push((i / w) | 0); } });
  filled.push(xs.length / px.length); if (xs.length > 50) { xs.sort((a, b) => a - b); box.push(((pick(ys, 0.98) - pick(ys, 0.02)) / h) * ((pick(xs, 0.98) - pick(xs, 0.02)) / w)); }
  const L = px.map((p) => p[0]).sort((a, b) => a - b); contrast.push(pick(L, 0.99) - pick(L, 0.01));
  if (last) { let n = 0; for (let i = 0; i < f.length; i += 3) if (Math.max(Math.abs(f[i] - last[i]), Math.abs(f[i + 1] - last[i + 1]), Math.abs(f[i + 2] - last[i + 2])) > 14) n++; moved.push(n / (w * h)); } last = f;
}
const g = read(30, 192, 108, "gray", 1), change = g.slice(1).map((f, i) => { let s = 0; for (let k = 0; k < f.length; k++) s += Math.abs(f[k] - g[i][k]); return s / f.length; });
let run = 0, longest = 0, where = 0; change.forEach((v, i) => { run = v < 0.12 ? run + 1 : 0; if (run > longest) { longest = run; where = (i - run + 1) / 30; } });
const result = { "Picture filled": median(filled), "Width and height used": median(box), "Light to dark contrast": median(contrast), "Big moments, share of time": share(moved, (v) => v > 0.5), "Nearly still, share of time": share(moved, (v) => v < 0.01), "Longest still, seconds": longest / 30 };
for (const [name, v] of Object.entries(result)) { const [lo, hi, under, over] = RANGES[name], note = v < lo ? under : v > hi ? over : ""; console.log(`${note ? "LOOK" : "ok  "} ${name.padEnd(28)}${v.toFixed(2).padStart(7)}   launch films ${lo} to ${hi}   ${note}${name.startsWith("Longest") && note ? ` (from ${where.toFixed(1)} s)` : ""}`); }

// Hard cuts: one frame unlike both neighbours' pace. Was the picture moving on both sides, or did it stop, cut and start again?
const near = (i, a, b) => change.slice(Math.max(0, i + a), Math.max(0, i + b)), avg = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1), cuts = change.flatMap((v, i) => (v > 14 && v > 3.5 * Math.max(...near(i, -4, 0), ...near(i, 1, 5), 0.5) ? [i] : []));
const dead = cuts.filter((i) => avg(near(i, -9, 0)) < 0.35 || avg(near(i, 1, 10)) < 0.35);
console.log(cuts.length ? `${dead.length > cuts.length * 0.32 ? "LOOK" : "ok  "} Hard cuts: ${cuts.length}. Moving on both sides: ${cuts.length - dead.length}. In launch films that is about two in three. In videos made from a prompt it is rare.${dead.length ? " Stopped at " + dead.map((i) => ((i + 1) / 30).toFixed(1) + " s").join(", ") : ""}` : "ok   No hard cuts: one continuous film");

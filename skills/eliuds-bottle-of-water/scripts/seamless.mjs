// Is it seamless? Watches a film frame by frame, as small grey pictures, and finds the moments where the water breaks.
//   node seamless.mjs <film folder | video.mp4> [--from 0] [--to 8] [--fps 60]
// A film folder gives more: it also follows the outline named in `water` (Film.make({ water: "#water" })) and says if it ever vanishes.
import fs from "fs"; import { spawn } from "child_process"; import { open, usage, stop } from "./browser.mjs";
const [src, ...rest] = process.argv.slice(2); if (!src) usage("node seamless.mjs <film folder | video.mp4> [--from 0] [--to 8] [--fps 60]");
const opt = (k, d) => { const i = rest.indexOf("--" + k); return i < 0 ? d : +rest[i + 1]; }, W = 320, H = 180, SIZE = W * H, from = opt("from", 0), film = fs.statSync(src).isDirectory(), FPS = opt("fps", 60);
const frames = [], track = []; let errors = [], held = Buffer.alloc(0), to = opt("to", 1e9);
const take = (b) => { held = held.length ? Buffer.concat([held, b]) : b; while (held.length >= SIZE) { frames.push(Buffer.from(held.subarray(0, SIZE))); held = held.subarray(SIZE); } };
const run = (args, feed) => new Promise((done) => { const ff = spawn("ffmpeg", args, { stdio: [feed ? "pipe" : "ignore", "pipe", "inherit"] }); ff.stdout.on("data", take); ff.on("close", done); feed?.(ff.stdin); });
const RAW = ["-vf", `scale=${W}:${H}:flags=area,format=gray`, "-f", "rawvideo", "-"];
if (film) {
  const { browser, page, film: f, errors: e } = await open(src); errors = e; to = Math.min(to, f.duration); const N = Math.round((to - from) * FPS);
  await run(["-v", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS), "-i", "-", ...RAW], async (pipe) => {
    for (let i = 0; i < N; i++) {
      const b = await page.evaluate(([t, w]) => { window.__render(t); const e = w && document.querySelector(w); if (!e) return null; const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width && s.display !== "none" && +s.opacity > 0.05 && (!e.getAttribute || e.getAttribute("d") !== "") ? [r.left, r.top, r.right, r.bottom] : null; }, [from + i / FPS + 1e-4, f.water]); track.push(b);
      if (!pipe.write(await page.screenshot({ type: "jpeg", quality: 85 }))) await new Promise((r) => pipe.once("drain", r));
    }
    pipe.end(); await browser.close();
  }); if (!f.water) track.length = 0;
} else await run(["-v", "error", ...(from ? ["-ss", String(from)] : []), ...(to < 1e9 ? ["-t", String(to - from)] : []), "-i", src, "-r", String(FPS), ...RAW]);

if (frames.length < 10) stop(`Only ${frames.length} pictures could be read from ${src}, so nothing was checked.`);
const at = (i) => (from + i / FPS).toFixed(2), move = frames.slice(1).map((f, i) => { let s = 0; const p = frames[i]; for (let k = 0; k < SIZE; k++) s += Math.abs(f[k] - p[k]); return s / SIZE; }); // move[i]: how much changes from frame i to frame i + 1
let bad = 0; const say = (name, list, good) => { bad += list.length ? 1 : 0; console.log(`${list.length ? "LOOK" : "ok  "} ${name}${list.length ? "\n       " + list.slice(0, 10).join("\n       ") + (list.length > 10 ? `\n       and ${list.length - 10} more` : "") : good ? ": " + good : ""}`); };
if (errors.length) say("The page runs", errors);
const near = (i, r) => { const q = []; for (let k = i - r; k <= i + r; k++) if (k !== i && move[k] !== undefined) q.push(move[k]); return q; };

// 1. A cut or a pop: one frame changes far more than the frames on both sides of it.
say("No cuts and no pops", move.flatMap((m, i) => { const n = near(i, 2); return n.length > 2 && m > 0.7 && m > 2.4 * Math.max(...n) + 0.25 ? [`${at(i + 1)} s: the picture jumps (${m.toFixed(1)}, and ${Math.max(...n).toFixed(1)} around it)`] : []; }), `${frames.length} frames`);
// 2. A hitch: everything stops for up to a sixth of a second in the middle of a move. Two moves in a row instead of one.
const still = move.map((m) => m < 0.03), hitches = []; for (let i = 0; i < move.length; i++) if (still[i] && !still[i - 1]) { let j = i; while (still[j]) j++; if (i > 2 && j < move.length - 2 && j - i <= FPS / 6 && Math.max(...move.slice(Math.max(0, i - 6), i)) > 0.2 && Math.max(...move.slice(j, j + 6)) > 0.2) hitches.push(`${at(i)} s: it stops for ${((j - i) / FPS).toFixed(2)} s and starts again. Overlap the two moves`); i = j; }
say("No stop and start in the middle of a move", hitches);
// 3. A slam: it goes from nothing to full speed at once. Water has weight.
say("Nothing starts at full speed", move.flatMap((m, i) => { const b = move.slice(Math.max(0, i - 4), i), a = move.slice(i + 1, i + 4); return i > 4 && b.length && Math.max(...b) < 0.05 && m > 1 && a.length > 2 && m > 0.75 * Math.max(...a) && Math.min(...a) > 0.4 * m ? [`${at(i + 1)} s: from still to full speed in one frame. Let it leave gently`] : []; }));
// 4. Dead air: an empty picture between two scenes.
const flat = frames.map((f) => { let lo = 255, hi = 0; for (let k = 0; k < SIZE; k += 3) { if (f[k] < lo) lo = f[k]; if (f[k] > hi) hi = f[k]; } return hi - lo < 14; }), empty = []; for (let i = 0; i < flat.length; i++) if (flat[i]) { let j = i; while (flat[j]) j++; if (i > 0 && j < flat.length && j - i > 3) empty.push(`${at(i)} to ${at(j)} s: there is nothing on screen`); i = j; }
say("Never an empty picture", empty);
// 5. Two pictures at once. Halfway through a fade, a frame is close to the average of the one before and the one after, across much of the picture.
const ghosts = []; for (let i = 0, R = Math.round(FPS * 0.13); i + 2 * R < frames.length; i += 2) { const a = frames[i], m = frames[i + R], b = frames[i + 2 * R]; let diff = 0, mid = 0; for (let k = 0; k < SIZE; k++) { const d = b[k] - a[k]; if (Math.abs(d) > 26) { diff++; const p = (m[k] - a[k]) / d; if (p > 0.2 && p < 0.8) mid++; } } if (diff > SIZE * 0.05 && mid > diff * 0.72) ghosts.push(i + R); }
const runs = []; for (const g of ghosts) if (runs.length && g - runs.at(-1)[1] <= FPS * 0.2) runs.at(-1)[1] = g; else runs.push([g, g]);
say("Never two pictures at once", runs.filter(([a, b]) => b - a >= 2).map(([a, b]) => `${at(a)} to ${at(b)} s: this looks like a fade from one picture to another. If only a colour is changing, it is fine`));
// 6. The water itself.
if (track.length) {
  const gone = []; for (let i = 0; i < track.length; i++) if (!track[i]) { let j = i; while (j < track.length && !track[j]) j++; gone.push(`${at(i)} to ${at(j)} s: the water is gone`); i = j; }
  say("The water never vanishes", gone, "on screen from the first frame to the last");
}
const live = move.filter((m) => m > 0.03).length / move.length; console.log(`\nMoving for ${Math.round(live * 100)}% of the time. ${bad ? `${bad} to look at. Open those frames with look.mjs.` : "Seamless, as far as a machine can tell. Now look at it."}`); process.exit(bad ? 1 : 0);

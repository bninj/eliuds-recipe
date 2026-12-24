// Render a film with real motion blur: up to 16 moments inside every frame are drawn and averaged, like an open shutter.
//   node render.mjs <film folder> <out.mp4> [--fps 60] [--from 0] [--to <end>] [--workers 4] [--draft]
// --draft: 30 frames a second and no blur (6 quick pictures a frame on the stage), many times faster. Never send a draft as the final film.
import path from "path"; import fs from "fs"; import os from "os"; import { spawn, spawnSync } from "child_process"; import { open, usage, stop } from "./browser.mjs";
const [dir, out, ...rest] = process.argv.slice(2); if (!dir || !out) usage("node render.mjs <film folder> <out.mp4> [--fps 60] [--from 0] [--to 15] [--workers 4] [--draft]");
const opt = (k, d) => { const i = rest.indexOf("--" + k); return i < 0 ? d : +rest[i + 1]; }, draft = rest.includes("--draft");
if (spawnSync("ffmpeg", ["-version"]).error) stop("ffmpeg is not installed. Mac: brew install ffmpeg. Linux: apt install ffmpeg. Windows: winget install ffmpeg.");
const S = 16, SHUTTER = 0.5; // 16 moments across half of each frame's time, the 180 degree shutter that film cameras use
const probe = await open(dir), { size: [W, H], duration, stage } = probe.film; await probe.browser.close(); // a stage film does its own averaging, so one drawing is one finished frame
const fps = opt("fps", draft ? 30 : 60), from = opt("from", 0), to = opt("to", duration), total = Math.round((to - from) * fps), N = opt("workers", Math.max(1, Math.min(6, os.cpus().length)));
const per = Math.max(20, Math.ceil(total / (N * 4))), parts = Math.ceil(total / per), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "film-")), started = Date.now();
const part = async (k) => {
  const { browser, page } = await open(dir), file = path.join(tmp, `${k}.mkv`), n = draft || stage ? 1 : S;
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(fps * n), "-i", "-", "-vf", draft || stage ? "null" : `tmix=frames=${S},select='eq(mod(n\\,${S})\\,${S - 1})',setpts=N/${fps}/TB`, "-r", String(fps), "-c:v", "libx264", "-crf", "8", "-pix_fmt", "yuv444p", file], { stdio: ["pipe", "inherit", "inherit"] });
  const send = (b) => new Promise((r) => (ff.stdin.write(b) ? r() : ff.stdin.once("drain", r)));
  const shot = async (t) => { await page.evaluate((t) => window.__render(t), t); return page.screenshot({ type: "jpeg", quality: 95 }); };
  // How far the fastest thing on screen travels between two moments. Slow frames need fewer drawings.
  const travel = (a, b) => page.evaluate(([a, b]) => {
    const all = [...document.body.querySelectorAll("*")], at = (t) => { window.__render(t); return all.map((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight ? [r.left, r.top, r.right, r.bottom] : null; }); }, A = at(a), B = at(b);
    return Math.max(0, ...A.map((r, i) => (r && B[i] ? Math.max(...r.map((v, k) => Math.abs(v - B[i][k]))) : 0)));
  }, [a, b]);
  if (stage) { for (let f = k * per; f < Math.min(total, (k + 1) * per); f++) { await page.evaluate(([t, n, fps]) => window.__render(t, n, fps), [from + f / fps, draft ? 6 : undefined, fps]); await send(await page.screenshot({ type: "jpeg", quality: 97 })); } ff.stdin.end(); await new Promise((r) => ff.on("close", r)); await browser.close(); return file; }
  for (let f = k * per; f < Math.min(total, (k + 1) * per); f++) {
    const t = from + f / fps, dt = SHUTTER / fps, a = await shot(t); if (draft) { await send(a); continue; }
    if (a.equals(await shot(t + (dt * (S - 1)) / S))) { for (let i = 0; i < S; i++) await send(a); continue; }
    const px = await travel(t, t + dt), m = px < 1.5 ? 2 : px < 6 ? 4 : px < 20 ? 8 : 16;
    for (let i = 0; i < m; i++) { const s = i ? await shot(t + (dt * i) / m) : a; for (let j = 0; j < S / m; j++) await send(s); }
  }
  ff.stdin.end(); await new Promise((r) => ff.on("close", r)); await browser.close(); return file;
};
const files = []; let next = 0, done = 0;
await Promise.all(Array.from({ length: Math.min(N, parts) }, async () => { while (next < parts) { const k = next++; files[k] = await part(k); console.log(`${++done} of ${parts} parts, ${Math.round((Date.now() - started) / 1000)} s`); } }));
const list = path.join(tmp, "list.txt"); fs.writeFileSync(list, files.map((f) => `file '${f}'`).join("\n")); fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-vf", "scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=tv:out_range=tv:flags=bicubic+accurate_rnd+full_chroma_int", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", out], { stdio: "inherit" });
fs.rmSync(tmp, { recursive: true }); if (r.status) stop("ffmpeg could not join the parts."); console.log(`${out}: ${W} x ${H}, ${(total / fps).toFixed(1)} s, ${fps} frames a second${draft ? ", draft" : ""}`);

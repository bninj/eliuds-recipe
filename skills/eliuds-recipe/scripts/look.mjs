// See chosen moments of a film as one sheet of pictures.
//   node look.mjs <film folder> <out.jpg> 0.5 1.2 2:3:0.1 [--cols 5]     moments in seconds, or from:to:step
//   node look.mjs <film folder> <still.jpg> 4.9 --samples 60            one moment: a clean picture at full size
//   node look.mjs <film folder> <out.jpg> handovers                    a strip around every handover in the film
import fs from "fs"; import { open, usage } from "./browser.mjs";
const [dir, out, ...rest] = process.argv.slice(2);
if (!dir || !out || !rest.length) usage("node look.mjs <film folder> <out.jpg> <moments...> [--cols 5] | handovers");
const { browser, page, film, errors } = await open(dir), [W, H] = film.size;
const c = rest.indexOf("--cols"); const q = rest.indexOf("--samples"), quick = q < 0 ? undefined : +rest.splice(q, 2)[1]; let cols = c < 0 ? 5 : +rest.splice(c, 2)[1], times;
if (rest[0] === "handovers") { cols = 7; times = film.handovers.flatMap((h) => [-3, -2, -1, 0, 1, 2, 3].map((d) => h.at + (d / 6) * (h.secs || 0.9))); }
else {
  times = rest.flatMap((s) => { const [a, b, step] = s.split(":").map(Number); if (b === undefined) return [a]; const r = []; for (let t = a; t <= b + 1e-6; t += step || 0.1) r.push(t); return r; });
}
const shots = [];
for (const t of times) { await page.evaluate(([t, n]) => window.__render(t, n), [t, quick]); shots.push((await page.screenshot({ type: "jpeg", quality: times.length === 1 ? 95 : 85 })).toString("base64")); }
if (times.length === 1) { fs.writeFileSync(out, Buffer.from(shots[0], "base64")); await browser.close(); console.log(`${times[0]} s in ${out}`); process.exit(errors.length ? 1 : 0); }
const w = Math.floor(1920 / cols), h = Math.round((w * H) / W), sheet = await browser.newPage({ viewport: { width: w * cols, height: h * Math.ceil(times.length / cols) } });
await sheet.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;font:bold 14px sans-serif">${shots.map((s, i) => `<div style="position:relative;width:${w}px;height:${h}px;outline:1px solid #888"><img style="width:100%" src="data:image/jpeg;base64,${s}"><b style="position:absolute;left:4px;top:3px;background:#fff;padding:0 3px">${times[i].toFixed(2)}</b></div>`).join("")}</body>`);
await sheet.screenshot({ path: out, type: "jpeg", quality: 88 }); await browser.close();
console.log(`${times.length} moments in ${out}`); if (errors.length) { console.log("Page errors: " + errors.join("; ")); process.exit(1); }

// Judge a film before it is rendered.   node check.mjs <film folder>
// Every LOOK line is a question to answer. Fix it, or be able to say why it is right.
import { open, usage } from "./browser.mjs"; import { checkStage } from "./check-stage.mjs"; import fs from "fs"; import path from "path";
const dir = process.argv[2]; if (!dir) usage("node check.mjs <film folder>");
const { browser, page, film, errors } = await open(dir), [W, H] = film.size, D = film.duration, notes = [];
const say = (name, bad, good) => { notes.push(bad.length); console.log(`${bad.length ? "LOOK" : "ok  "} ${name}${bad.length ? `\n       ${bad.slice(0, 8).join("\n       ")}${bad.length > 8 ? `\n       and ${bad.length - 8} more` : ""}` : good ? `: ${good}` : ""}`); };

say("The page runs", errors);

if (film.stage) await checkStage({ page, film, say });
else {
// 1. Any frame can be drawn alone. Timers, CSS animation and unseeded chance all break this.
const shot = async (t) => { await page.evaluate((t) => window.__render(t), t); return page.screenshot({ type: "png" }); }, uneven = [];
for (const f of [0.21, 0.5, 0.83]) { const a = await shot(D * f); await page.evaluate((t) => window.__render(t), D * ((f + 0.37) % 1)); await page.waitForTimeout(60); if (!a.equals(await shot(D * f))) uneven.push(`${(D * f).toFixed(2)} s is different the second time it is drawn`); }
say("The same moment always looks the same", uneven);

// 2. Walk through the whole film and write down where everything is.
const FPS = 30, seen = await page.evaluate(({ D, FPS, W, H, handovers }) => {
  const all = [...document.body.querySelectorAll("*")].filter((e) => !/^(SCRIPT|STYLE|DEFS)$/i.test(e.tagName) && !e.closest("defs")), ids = new Map(all.map((e, i) => [e, i]));
  const opacity = (e) => { let o = 1; for (; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden") return 0; o *= +s.opacity; } return o; };
  const label = (e) => e.id ? "#" + e.id : e.className?.baseVal ?? e.className ? "." + String(e.className.baseVal ?? e.className).split(" ")[0] : e.tagName.toLowerCase();
  // things worth following: short of whole letters and of wrappers that hold other things
  const follow = all.filter((e) => !e.classList.contains("letter") && !e.closest("svg svg") && !(e.ownerSVGElement && !e.id));
  const texts = all.filter((e) => e.hasAttribute("data-say")), first = new Map(), entries = [], lines = texts.map((e) => ({ name: label(e), words: (e.getAttribute("aria-label") || e.textContent).trim(), frames: [] }));
  const carriers = handovers.map((h) => { try { return [...document.querySelectorAll(h.carrier)]; } catch { return []; } }), tracks = handovers.map(() => []);
  for (let i = 0; i <= D * FPS; i++) {
    const t = i / FPS; window.__render(t);
    for (const e of follow) {
      const k = ids.get(e), o = opacity(e), was = first.get(k);
      if (o > 0.02 && !was?.on) { const r = e.getBoundingClientRect(), inside = r.width > 6 && r.height > 6 && r.right > 0 && r.left < W && r.bottom > 0 && r.top < H; first.set(k, { on: true }); if (inside && t > 0.05) entries.push({ name: label(e), k, t, path: [] }); }
      else if (o <= 0.02 && was) was.on = false;
    }
    for (const q of entries) if (t - q.t <= 0.7) { const e = all[q.k], m = new DOMMatrix(getComputedStyle(e).transform); q.path.push([m.e, m.f, Math.hypot(m.a, m.b), +getComputedStyle(e).opacity, e.style.width || ""]); }
    texts.forEach((e, n) => {
      const letters = [...e.querySelectorAll(".letter")].filter((l) => l.textContent.trim()), base = opacity(e), o = letters.length ? base * Math.min(...letters.map((l) => +l.style.opacity || 0)) : base, r = e.getBoundingClientRect();
      const cover = o > 0.9 ? [0.1, 0.5, 0.9].filter((f) => { const x = r.left + r.width * f, y = r.top + r.height * 0.55, top = document.elementsFromPoint(x, y).filter((q) => !e.contains(q) && !q.contains(e) && e.compareDocumentPosition(q) & 4 && opacity(q) > 0.9 && (getComputedStyle(q).backgroundColor !== "rgba(0, 0, 0, 0)" || (q.ownerSVGElement && getComputedStyle(q).fill !== "none"))); return top.length; }).length : 0;
      lines[n].frames.push(o > 0.9 && cover < 2 ? [t, r.left, r.top, r.right, r.bottom, parseFloat(getComputedStyle(e).fontSize) * (r.width / (e.offsetWidth || r.width))] : null);
    });
    handovers.forEach((h, n) => { if (Math.abs(t - h.at) <= 0.4) { const b = carriers[n].filter((e) => opacity(e) > 0.05).map((e) => e.getBoundingClientRect()).sort((a, b) => b.width * b.height - a.width * a.height)[0]; tracks[n].push([t, b ? [b.left, b.top, b.right, b.bottom] : null]); } });
  }
  return { entries: entries.map(({ name, t, path }) => ({ name, t, path })), lines, tracks, found: carriers.map((c) => c.length) };
}, { D, FPS, W, H, handovers: film.handovers });

// 3. Every change of scene is carried by something that is on both sides of it, and moving.
const joins = [], need = Math.max(1, Math.floor(D / 8));
if (film.handovers.length < need) joins.push(`only ${film.handovers.length} handover${film.handovers.length === 1 ? "" : "s"} named in ${D} s. Name what carries the viewer into each new scene.`);
film.handovers.forEach((h, n) => {
  const at = `${h.at.toFixed(2)} s, ${h.how || h.carrier}`; if (!h.how) joins.push(`${at}: say how it carries, in a few words ("how")`);
  if (!seen.found[n]) return joins.push(`${at}: nothing on the page matches ${h.carrier}`);
  const f = seen.tracks[n], side = (s) => f.filter(([t, b]) => b && (t - h.at) * s > 0.02 && (t - h.at) * s < 0.35);
  for (const [s, word] of [[-1, "before"], [1, "after"]]) {
    const q = side(s); if (q.length < 4) { joins.push(`${at}: the carrier is not on screen just ${word} it`); continue; }
    let far = 0; for (let i = 1; i < q.length; i++) far += Math.max(...q[i][1].map((v, k) => Math.abs(v - q[i - 1][1][k]))); if (far < H * 0.02) joins.push(`${at}: the carrier stands still just ${word} it. Hand over while it moves.`);
  }
});
say("Every handover is carried, and still moving", joins, `${film.handovers.length} of them`);

// 4. How things arrive. Fading in from nowhere, and the same entrance on everything, are the two clearest signs of a template.
const kind = (p) => { const a = p[0], b = p.at(-1), dx = b[0] - a[0], dy = b[1] - a[1], ds = b[2] / (a[2] || 1), fade = b[3] - a[3] > 0.4, wide = a[4] !== b[4]; const move = Math.abs(dy) > 6 && Math.abs(dy) >= Math.abs(dx) ? (dy < 0 ? "slides up" : "slides down") : Math.abs(dx) > 6 ? "slides sideways" : Math.abs(ds - 1) > 0.04 ? "scales in" : wide ? "grows" : ""; return fade ? (move ? `fades and ${move}` : "only fades in") : move || "cuts in"; };
const groups = {}; seen.entries.filter((e) => e.path.length > 6).forEach((e) => (groups[kind(e.path)] ||= []).push(`${e.name} ${e.t.toFixed(1)} s`));
say("Nothing fades in from nowhere", (groups["only fades in"] || []).map((s) => `${s}: where did it come from?`));
// Things of one class are one list, so they count once.
const same = Object.entries(groups).map(([k, v]) => [k, v.filter((s, i) => v.findIndex((q) => q.split(" ")[0] === s.split(" ")[0]) === i)]).filter(([k, v]) => /slides|scales/.test(k) && v.length > 3).map(([k, v]) => `${v.length} things arrive the same way (${k}): ${v.slice(0, 5).join(", ")}`);
say("Things do not all arrive the same way", same);

// 5. Words: long enough to read, big enough, whole, and never on top of each other.
const read = [], small = [], cut = [], over = [];
seen.lines.forEach((l) => {
  const f = l.frames.filter(Boolean), secs = f.length / FPS, words = l.words.split(/\s+/).length, want = Math.max(1.5, 0.3 * words + 0.7);
  if (!f.length) return read.push(`"${l.words}" is never fully readable`); if (secs < want - 0.05) read.push(`"${l.words}" can be read for ${secs.toFixed(1)} s. ${words} words need ${want.toFixed(1)} s.`);
  const px = Math.max(...f.map((q) => q[5])), min = Math.min(W, H) * 0.037; if (px < min) small.push(`"${l.words}" is ${px.toFixed(0)} px at its biggest. Phones need ${min.toFixed(0)}.`);
  const off = f.filter(([, a, b, c, d]) => a < 0 || b < 0 || c > W || d > H); if (off.length > FPS * 0.6) cut.push(`"${l.words}" runs out of the picture at ${off[0][0].toFixed(1)} s for ${(off.length / FPS).toFixed(1)} s`);
});
seen.lines.forEach((a, i) => seen.lines.slice(i + 1).forEach((b) => { const hit = a.frames.flatMap((q, k) => { const r = b.frames[k]; return q && r && q[1] < r[3] && q[3] > r[1] && q[2] < r[4] && q[4] > r[2] ? [k / FPS] : []; }), n = hit.length; if (n > 3) over.push(`"${a.words}" and "${b.words}" sit on each other from ${hit[0].toFixed(1)} s, for ${(n / FPS).toFixed(1)} s`); }));
if (!seen.lines.length) read.push("no line is marked data-say, so nothing could be checked. Mark every line people must read.");
say("Lines can be read twice", read); say("Words are big enough", small); say("Words are whole", cut); say("Words do not overlap", over);
}

// 6. Things that give a template away, found in the film's own files.
const TELLS = [
  [/Math\.random\(/, "Math.random: a frame can never be drawn the same way twice"], [/\b(setTimeout|setInterval|requestAnimationFrame)\(/, "a timer: the picture must depend only on t"], [/\b(transition|animation)\s*:\s*(?!none)|@keyframes/, "CSS animation: it runs on its own clock"],
  [/\b(Introducing|Say goodbye|Supercharge|Unlock|Elevate|Effortless(ly)?|Seamless(ly)?|Game.?changer|All in one place|Reimagined?|Meet the)\b/i, "a line every template uses"], [/#ff2fa0/i, "the starter's placeholder colour: choose this film's own"], [/font-family:\s*Film, Georgia/, "the starter's placeholder font: put a real one in the folder"],
  [/backdrop-filter/, "frosted glass"], [/(box|text)-shadow:[^;]*0 0 \d{2,}px/, "a glow"],
  [/font-family:\s*["']?(Inter|Roboto|Arial|Helvetica|system-ui|sans-serif)\b/i, "a default font: choose one with a character that fits"], [/gradient\([^)]*#(6366f1|8b5cf6|a855f7|7c3aed|4f46e5|ec4899)/i, "the purple gradient"], [/feGaussianBlur|filter:\s*blur/, "a fake blur: render.mjs makes the real one"],
], tells = [];
for (const f of fs.readdirSync(dir).filter((f) => /\.(html|css|js|mjs)$/.test(f) && !["kit.js", "stage.js", "three.js", "water.js"].includes(f))) fs.readFileSync(path.join(dir, f), "utf8").split("\n").forEach((line, i) => { if (line.length < 5000) for (const [re, why] of TELLS) { const m = line.replace(/^\s*(\/\/|\*).*/, "").match(re); if (m) tells.push(`${f}:${i + 1} ${m[0].trim()}: ${why}`); } });
say("No template habits in the files", tells);

await browser.close(); const n = notes.filter(Boolean).length; console.log(n ? `\n${n} to look at.` : "\nReady to render."); process.exit(n ? 1 : 0);

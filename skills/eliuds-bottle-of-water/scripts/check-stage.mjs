// The parts of check.mjs that are different for a stage film: things live in space, so they are found through the camera.
export const checkStage = async ({ page, film, say }) => {
  const [W, H] = film.size, D = film.duration, uneven = [];
  const same = await page.evaluate((D) => [0.21, 0.5, 0.83].map((f) => { const c = document.querySelector("canvas"), shot = () => { window.__render(D * f, 3); return c.toDataURL("image/jpeg", 0.8); }, a = shot(); window.__render(D * ((f + 0.37) % 1), 1); return a === shot() ? null : D * f; }), D);
  same.filter((t) => t !== null).forEach((t) => uneven.push(`${t.toFixed(2)} s is different the second time it is drawn`)); say("The same moment always looks the same", uneven);

  const FPS = 60, seen = await page.evaluate(([D, FPS]) => { const out = []; for (let i = 0; i <= D * FPS; i++) out.push(window.__at(i / FPS)); return out; }, [D, FPS]), at = (i, name) => seen[i]?.find((o) => o.name === name);
  const inside = ([a, b, c, d]) => c > 0 && a < W && d > 0 && b < H, mid = ([a, b, c, d]) => [(a + c) / 2, (b + d) / 2, Math.log(Math.max(1, Math.hypot(c - a, d - b)))];

  // Two shapes meet in the picture if no straight line can be drawn between them.
  const meet = (p, q) => { for (const s of [p, q]) for (let i = 0; i < 8; i++) for (let j = 0; j < i; j++) { const nx = s[i][1] - s[j][1], ny = s[j][0] - s[i][0]; if (Math.hypot(nx, ny) < 1) continue; const on = (l) => l.map(([x, y]) => x * nx + y * ny), a = on(p), b = on(q); if (Math.max(...a) <= Math.min(...b) || Math.max(...b) <= Math.min(...a)) return false; } return true; };

  // Every change of scene has a carrier, on both sides and moving.
  const joins = [], need = Math.max(1, Math.floor(D / 8)); if (film.handovers.length < need) joins.push(`only ${film.handovers.length} handovers named in ${D} s. Name what carries the viewer into each new scene.`);
  for (const h of film.handovers) {
    const name = `${h.at.toFixed(2)} s, ${h.how || h.carrier}`; if (!h.how) joins.push(`${name}: say how it carries, in a few words ("how")`); if (!at(0, h.carrier)) { joins.push(`${name}: nothing on the stage has the name "${h.carrier}"`); continue; }
    for (const [from, to, word] of [[-0.35, -0.02, "before"], [0.02, 0.35, "after"]]) {
      let far = 0, gone = 0, last = null; for (let i = Math.round((h.at + from) * FPS); i <= (h.at + to) * FPS; i++) { const o = at(i, h.carrier); if (!o?.on || !inside(o.box)) { gone++; continue; } const m = mid(o.box); if (last) far += Math.hypot(m[0] - last[0], m[1] - last[1]) + Math.abs(m[2] - last[2]) * H * 0.3; last = m; }
      if (gone > 4) joins.push(`${name}: the carrier is not in the picture just ${word} it`); else if (far < H * 0.015) joins.push(`${name}: the carrier stands still just ${word} it. Hand over while it moves.`);
    }
  }
  say("Every handover is carried, and still moving", joins, `${film.handovers.length} of them`);

  // Smooth: nothing changes speed from one frame to the next, unless it hits something.
  const jolts = {}; const names = [...new Set(seen.flatMap((f) => f.filter((o) => o.name).map((o) => o.name)))];
  for (const name of names) { let p = null, v = null; seen.forEach((f, i) => { const o = f.find((q) => q.name === name); if (!o?.on || !inside(o.box) || o.box[2] - o.box[0] > W * 3) { p = v = null; return; } const m = mid(o.box), w = p && [m[0] - p[0], m[1] - p[1]]; if (v && w) { const j = Math.hypot(w[0] - v[0], w[1] - v[1]); if (j > H * 0.0045) (jolts[name] ||= []).push([i / FPS, j]); } p = m; v = w; }); }
  say("Movement is smooth", Object.entries(jolts).map(([n, l]) => { const worst = l.reduce((a, b) => (b[1] > a[1] ? b : a)); return `"${n}" changes speed in one frame at ${worst[0].toFixed(2)} s (${worst[1].toFixed(0)} px). Fine for a landing. Anything else needs a softer start.`; }));

  // Lines: seen through the camera, long enough, big enough, whole, and dark enough against what is behind them.
  const lines = [...new Set(seen[0].filter((o) => o.say).map((o) => o.say))], read = [], small = [], cut = [], crossed = [];
  if (!lines.length) read.push('no ink has "say", so nothing could be checked. Give it to every line people must read.');
  for (const words of lines) {
    const find = (i) => seen[i].find((o) => o.say === words), min = Math.min(W, H) * 0.037, ok = []; let big = 0;
    for (let i = 0; i < seen.length; i += 6) { const o = find(i); if (!o?.on || o.clear < 0.5) continue; const [a, b, c, d] = o.box; if (a > -8 && b > -8 && c < W + 8 && d < H + 8) { big = Math.max(big, o.px); if (o.px >= min) ok.push(i); } }
    // A line that sits cut by the edge while the camera holds, and a named thing passing over a line people are reading.
    let half = 0, worst = 0, when = 0, was = null; const over = {}, whole = new Set(ok);
    for (let i = 0; i < seen.length; i += 6) {
      const o = find(i); if (!o?.on || o.clear < 0.5 || !inside(o.box)) { half = 0; was = null; continue; } const [a, b, c, d] = o.box, slow = was && Math.hypot(a - was[0], b - was[1]) < W * 0.004; was = o.box;
      const shows = ((Math.min(c, W) - Math.max(a, 0)) * (Math.min(d, H) - Math.max(b, 0))) / ((c - a) * (d - b)); half = slow && o.px >= min && shows > 0.3 && shows < 0.97 ? half + 0.1 : 0; if (half > worst) { worst = half; when = i / FPS; }
      if (whole.has(i)) for (const q of seen[i]) { if (!q.name || q.say || !q.on || q.box[2] - q.box[0] > W * 0.6) continue; if (meet(o.hull, q.hull)) (over[q.name] ||= []).push(i / FPS); }
    }
    if (worst > 0.6) cut.push(`"${words}" sits cut by the edge of the picture for ${worst.toFixed(1)} s, until ${when.toFixed(1)} s`);
    for (const [n, l] of Object.entries(over)) if (l.length > 3) crossed.push(`"${n}" passes over "${words}" from ${l[0].toFixed(1)} s, for ${(l.length / 10).toFixed(1)} s. Look at it: is any letter covered?`);
    const dark = await page.evaluate(([times, words]) => { const c = document.querySelector("canvas"), s = document.createElement("canvas"); s.width = 240; s.height = 60; const x = s.getContext("2d", { willReadFrequently: true }); return times.map((t) => { window.__render(t, 1); const o = window.__at(t).find((q) => q.say === words), [a, b, e, d] = o.box; x.drawImage(c, a, b, e - a, d - b, 0, 0, 240, 60); const p = x.getImageData(0, 0, 240, 60).data, l = []; for (let i = 0; i < p.length; i += 4) l.push(p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11); l.sort((q, r) => q - r); return l[Math.floor(l.length * 0.97)] - l[Math.floor(l.length * 0.03)]; }); }, [ok.map((i) => i / FPS), words]);
    const secs = dark.filter((v) => v > 45).length / 10, n = words.split(/\s+/).length, want = Math.max(1.5, 0.3 * n + 0.7);
    if (!ok.length) (big && big < min ? small : cut).push(big ? `"${words}" is ${big.toFixed(0)} px at its biggest. Phones need ${min.toFixed(0)}.` : `"${words}" is never whole in the picture`); else if (secs < want - 0.1) read.push(`"${words}" can be read for ${secs.toFixed(1)} s. ${n} words need ${want.toFixed(1)} s.`);
  }
  say("Lines can be read twice", read); say("Words are big enough", small); say("Words are whole", cut); say("Nothing passes over the words", crossed);
};

/* Eliud's bottle of water: the film kit. One picture = one function of time.
   Film.make({ size, duration, handovers, draw }) registers the film. Everything else is maths and type. */
(function (g) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  /** 0 to 1 between two moments, with an ease. */
  const seg = (t, from, to, ease = (p) => p) => ease(clamp((t - from) / (to - from)));

  const ease = {
    soft: (p) => p * p * (3 - 2 * p), //            colour, light, anything with no weight
    arrive: (p) => 1 - (1 - p) ** 4, //              only for things that land
    leave: (p) => p ** 3, //                         only for things that go
    /** Travel: starts gently, fastest at 44% of the way, long settle. Cameras and things in flight. */
    travel: (p) => 1 - (1 - p) ** 2.28 * (1 + 2.28 * p),
  };
  /** 0 to 1 on a spring. hz: how quick. z: 1 never overshoots, 0.75 premium, 0.55 playful. */
  const spring = (t, hz = 3, z = 0.75) => {
    if (t <= 0) return 0;
    const w = hz * 2 * Math.PI;
    if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
    const d = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + ((z * w) / d) * Math.sin(d * t));
  };
  /** A hit that dies away, for whatever stands next to a landing. */
  const knock = (t, hz = 3, decay = 9) => (t <= 0 ? 0 : Math.exp(-decay * t) * Math.sin(2 * Math.PI * hz * t));
  /** Smooth line through [time, value] points: never overshoots, never changes speed suddenly. */
  const curve = (keys) => {
    const n = keys.length, x = keys.map((k) => k[0]), y = keys.map((k) => k[1]), h = [], d = [], m = Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) { h[i] = x[i + 1] - x[i]; d[i] = (y[i + 1] - y[i]) / h[i]; }
    for (let i = 1; i < n - 1; i++) if (d[i - 1] * d[i] > 0) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / d[i - 1] + b / d[i]); }
    return (t) => {
      if (t <= x[0]) return y[0];
      if (t >= x[n - 1]) return y[n - 1];
      let i = 0; while (t > x[i + 1]) i++;
      const u = (t - x[i]) / h[i], a = u * u, b = a * u;
      return (2 * b - 3 * a + 1) * y[i] + (b - 2 * a + u) * h[i] * m[i] + (3 * a - 2 * b) * y[i + 1] + (b - a) * h[i] * m[i + 1];
    };
  };

  /** The same line, but it also speeds up and slows down gently. For cameras, and anything slow and heavy. soft: seconds. */
  const glide = (keys, soft = 0.7) => { const c = curve(keys), n = 12; return (t) => { let v = 0, w = 0; for (let i = 0; i <= n; i++) { const k = Math.sin((Math.PI * (i + 0.5)) / (n + 1)) ** 2; v += c(t + (i / n - 0.5) * soft) * k; w += k; } return v / w; }; };

  /** Camera. Each shot: [start, x, y, zoom, seconds to get there, drift]. (x, y) is the world point in the middle of the
      picture. Zoom moves in log space, so it never rushes at one end. drift: slow push while it holds, zoom share per second. */
  const camera = (shots) => (t) => {
    let c = null;
    for (const [at, x, y, z, secs = 1, drift = 0.008] of shots) {
      if (c && t < at) break;
      const p = c ? seg(t, at, at + secs, ease.travel) : 1, lz = Math.log(z) + drift * Math.max(0, t - at);
      c = c ? { x: lerp(c.x, x, p), y: lerp(c.y, y, p), lz: lerp(c.lz, lz, p) } : { x, y, lz };
    }
    return { x: c.x, y: c.y, z: Math.exp(c.lz) };
  };
  /** Point an element (absolute, left 0, top 0, transform-origin 0 0) through the camera. */
  const look = (el, c, [w, h] = g.__film?.size || [1920, 1080]) => { el.style.transform = `translate(${w / 2}px,${h / 2}px) scale(${c.z}) translate(${-c.x}px,${-c.y}px)`; };

  /** One box becoming another: { x, y, w, h, r }. It shrinks first, travels, and grows only near the end, so boxes in
      flight stay small and never pile up. */
  const become = (a, b, p) => {
    const at = seg(p, 0, 1, ease.travel), size = p < 0.4 ? lerp(1, 0.86, seg(p, 0, 0.4, ease.soft)) : 1, out = {};
    const w = lerp(a.w, b.w, seg(p, 0.12, 1, ease.travel)) * size, h = lerp(a.h, b.h, seg(p, 0.12, 1, ease.travel)) * size;
    out.x = lerp(a.x + a.w / 2, b.x + b.w / 2, at) - w / 2; out.y = lerp(a.y + a.h / 2, b.y + b.h / 2, at) - h / 2;
    return { ...out, w, h, r: lerp(a.r || 0, b.r || 0, seg(p, 0.12, 1, ease.travel)) };
  };
  /** Set an element to a box. The element is absolute, left 0, top 0. */
  const put = (el, b, opacity = 1) => {
    el.style.display = opacity > 0.004 ? "" : "none"; el.style.opacity = opacity;
    el.style.transform = `translate(${b.x}px,${b.y}px)${b.turn ? ` rotate(${b.turn}deg)` : ""}`; el.style.width = `${b.w}px`; el.style.height = `${b.h}px`;
    if (b.r !== undefined) el.style.borderRadius = `${b.r}px`;
  };

  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  /** Mix two #rrggbb colours. */
  const mix = (a, b, p) => { const A = rgb(a), B = rgb(b); return `#${A.map((v, i) => Math.round(lerp(v, B[i], clamp(p))).toString(16).padStart(2, "0")).join("")}`; };

  /** Split a line into letters that can move alone. Kerning is kept: each letter is placed where the browser put it.
      Call after fonts have loaded. Returns { el, l: [{ c, el, x, w, word }], words: [{ s, x, w }], w }. */
  const type = (el) => {
    const s = el.textContent, node = el.firstChild, r = document.createRange(), boxes = [];
    const k = el.getBoundingClientRect(), scale = k.width / el.offsetWidth || 1;
    for (let i = 0; i < s.length; i++) { r.setStart(node, i); r.setEnd(node, i + 1); const b = r.getBoundingClientRect(); boxes.push([(b.left - k.left) / scale, b.width / scale]); }
    el.setAttribute("aria-label", s); el.style.width = `${el.offsetWidth}px`; el.style.height = `${el.offsetHeight}px`; el.textContent = "";
    let word = 0; const words = [], l = [...s].map((c, i) => {
      const e = document.createElement("span"); e.textContent = c; e.className = "letter"; e.style.cssText = `position:absolute;left:${boxes[i][0]}px;top:0;white-space:pre;transform-origin:50% 78%`; el.append(e);
      if (c === " ") word++; else { const q = (words[word] ||= { s: "", x: boxes[i][0], w: 0 }); q.s += c; q.w = boxes[i][0] + boxes[i][1] - q.x; }
      return { c, el: e, x: boxes[i][0], w: boxes[i][1], word };
    });
    return { el, l, words, w: boxes.length ? boxes.at(-1)[0] + boxes.at(-1)[1] : 0 };
  };
  const show = (e, o, move = "") => { e.style.opacity = o; e.style.transform = move; };
  /** Words arrive as a light passing over them, left to right. Nothing slides. glow -> ink. */
  const light = (line, t, t0, { ink, glow, speed = 1500, width = 420 }) => {
    const head = (t - t0) * speed;
    line.l.forEach((q) => { const p = clamp((head - q.x) / width); show(q.el, clamp(p * 5)); q.el.style.color = mix(glow, ink, ease.soft(p)); });
  };
  /** Two lines that nearly say the same thing. Shared words stay and slide along; only the changed words change.
      Both lines sit at the same place. The old word is gone before the new one shows. */
  const change = (a, b, t, t0, { ink, glow, secs = 0.9 } = {}) => {
    const A = a.words.map((w) => w.s), B = b.words.map((w) => w.s), L = A.map(() => Array(B.length + 1).fill(0)).concat([Array(B.length + 1).fill(0)]);
    for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const pair = {}, back = {}; for (let i = 0, j = 0; i < A.length && j < B.length; ) if (A[i] === B[j]) { pair[i] = j; back[j] = i; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
    const slide = seg(t, t0 + secs * 0.1, t0 + secs * 0.75, ease.travel), out = seg(t, t0, t0 + secs * 0.3);
    if (t > t0 + secs + 0.35) { a.l.forEach((q) => show(q.el, 0)); b.l.forEach((q) => { show(q.el, 1); q.el.style.color = ink; }); return; } // same picture, now one line
    a.l.forEach((q) => { const j = pair[q.word]; show(q.el, j === undefined ? 1 - clamp(out * 1.6 - (q.x - a.words[q.word].x) / 900) : 1, j === undefined ? "" : `translateX(${lerp(0, b.words[j].x - a.words[q.word].x, slide)}px)`); q.el.style.color = ink; });
    b.l.forEach((q) => { if (back[q.word] !== undefined || q.c === " ") return show(q.el, 0); const p = seg(t, t0 + secs * 0.45 + (q.x - b.words[q.word].x) / 1500, t0 + secs + (q.x - b.words[q.word].x) / 1500); show(q.el, clamp(p * 4)); q.el.style.color = mix(glow || ink, ink, p); });
  };

  const make = ({ size = [1920, 1080], duration, handovers = [], water, draw }) => {
    g.__film = { size, duration, handovers, water };
    g.__render = (t) => draw(clamp(t, 0, duration));
    const q = new URLSearchParams(location.search);
    if (navigator.webdriver || q.has("still")) { g.__render(+q.get("still") || 0); return; }
    // Preview in a normal browser: space pauses, arrows step one frame, 0 goes back to the start.
    let t = 0, last = performance.now(), on = true; const fit = () => { document.documentElement.style.zoom = Math.min(innerWidth / size[0], innerHeight / size[1]); }; fit(); addEventListener("resize", fit);
    addEventListener("keydown", (e) => { if (e.key === " ") on = !on; if (e.key === "0") t = 0; if (e.key === "ArrowRight") { on = false; t += 1 / 60; } if (e.key === "ArrowLeft") { on = false; t -= 1 / 60; } document.title = `${t.toFixed(2)} s`; });
    const loop = (now) => { if (on) t = (t + (now - last) / 1000) % duration; last = now; g.__render(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  };
  g.Film = { clamp, lerp, seg, ease, spring, knock, curve, glide, camera, look, become, put, mix, type, light, change, make };
})(window);

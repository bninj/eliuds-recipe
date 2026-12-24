/* Eliud's bottle of water: the liquid kit. Load it after kit.js. Everything is a function of time, so any frame can be drawn alone.
   The idea: one body of water. It is never born and never vanishes, it is only poured into the next container. */
(function (g) {
  const { clamp, lerp, seg, ease, mix } = Film, n = (v) => Math.round(v * 100) / 100, smooth = (p) => ((p = clamp(p)), p * p * p * (p * (p * 6 - 15) + 10));

  /** 0 to 1 the way iOS moves: secs is how long it feels, bounce 0 never overshoots, 0.15 is alive, 0.3 is playful. Leaves gently, never with a kick. */
  const flow = (t, secs = 0.6, bounce = 0) => {
    if (t <= 0) return 0;
    const w = (2 * Math.PI) / secs, z = 1 - bounce;
    if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
    const d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + ((z * w) / d) * Math.sin(d * t));
  };

  /** One body. pours: [[at, { x, y, w, h, r, c }, { secs, bounce }], ...], x and y are the middle. Each pour ADDS its change to whatever is
      still moving, so speed carries over from one container to the next and there is never a stop in between.
      It goes wide a moment before it goes tall, like something with a surface. Small bodies stretch along the way they travel. Give bodies that split or join { stretch: 0 }, so their edges stay level. */
  const body = (pours, { stretch = 1 } = {}) => {
    const raw = (t) => {
      const s = { ...pours[0][1] };
      for (let i = 1; i < pours.length; i++) {
        const [at, b, { secs = 0.6, bounce = 0.12 } = {}] = pours[i], a = pours[i - 1][1]; if (t <= at) break;
        const p = flow(t - at, secs, bounce), tall = flow(t - at - 0.03, secs * 1.05, bounce * 1.2), calm = clamp(p);
        s.x += (b.x - a.x) * p; s.y += (b.y - a.y) * p; s.w += (b.w - a.w) * p; s.h += (b.h - a.h) * tall; s.r += (b.r - a.r) * calm; if (b.c && s.c) s.c = mix(s.c, b.c, calm);
      }
      return s;
    };
    const at = (t) => {
      const s = raw(t), o = raw(t - 0.012), small = stretch * clamp((420 - Math.max(s.w, s.h)) / 260), k = 0.012 * 8000;
      const vx = Math.min(0.32, Math.abs(s.x - o.x) / k) * small, vy = Math.min(0.32, Math.abs(s.y - o.y) / k) * small; // what it gains one way it loses the other: the amount of water stays the same
      const w = Math.max(0, s.w * (1 + vx) / (1 + vy)), h = Math.max(0, s.h * (1 + vy) / (1 + vx)); return { ...s, w, h, r: clamp(s.r, 0, Math.min(w, h) / 2) };
    };
    at.raw = raw; at.pours = pours; return at;
  };
  /** The outline of a body. Corners ease into the sides instead of switching from straight to round. */
  const shape = ({ x, y, w, h, r }) => {
    const a = w / 2, b = h / 2, q = Math.min(r * 1.28, a, b), k = q * (Math.min(a, b) <= r * 1.02 ? 0.4477 : 0.36); if (a < 0.05 || b < 0.05) return "";
    return `M${n(x - a + q)} ${n(y - b)}H${n(x + a - q)}C${n(x + a - k)} ${n(y - b)} ${n(x + a)} ${n(y - b + k)} ${n(x + a)} ${n(y - b + q)}V${n(y + b - q)}C${n(x + a)} ${n(y + b - k)} ${n(x + a - k)} ${n(y + b)} ${n(x + a - q)} ${n(y + b)}H${n(x - a + q)}C${n(x - a + k)} ${n(y + b)} ${n(x - a)} ${n(y + b - k)} ${n(x - a)} ${n(y + b - q)}V${n(y - b + q)}C${n(x - a)} ${n(y - b + k)} ${n(x - a + k)} ${n(y - b)} ${n(x - a + q)} ${n(y - b)}Z`;
  };
  /** Water with a floor under it. top(x) gives the height of the surface above the floor. Columns, puddles and waves are all this one outline. */
  const surface = (top, { from = -20, to = 1940, floor = 1100, step = 3 } = {}) => { let d = `M${from} ${floor}`; for (let x = from; x <= to; x += step) d += `L${x} ${n(floor - Math.max(0, top(x)))}`; return d + `L${to} ${floor}Z`; };
  /** The height at x of one column that stands on the floor, with a rounded top. For use inside surface(). */
  const column = (x, { x: cx, w, h, r }) => { const e = w / 2 - Math.abs(x - cx); if (e <= 0 || h <= 0) return 0; const q = Math.min(r, w / 2, h); return e >= q ? h : h - q + Math.sqrt(Math.max(0, q * q - (q - e) ** 2)); };
  /** Water that has been knocked and settles: a tilt that swings from side to side and dies. Add it to a level. */
  const slosh = (t, { hz = 1.3, decay = 1.6 } = {}) => (t <= 0 ? 0 : Math.exp(-decay * t) * Math.sin(2 * Math.PI * hz * t));

  /** Surface tension. While two bodies are close they reach for each other and join with a neck. amount 0 to 1. Use it only while they meet or part, because it softens small corners. */
  const tension = (el, amount, id = "water-tension") => {
    let f = document.getElementById(id);
    if (!f) { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("width", 0); s.setAttribute("height", 0); s.style.position = "absolute"; s.innerHTML = `<filter id="${id}" filterUnits="userSpaceOnUse" x="-60" y="-60" width="2040" height="1300" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="1"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -10.5"/></filter>`; document.body.append(s); f = document.getElementById(id); }
    if (amount > 0.02) { f.firstChild.setAttribute("stdDeviation", n(amount * 22)); el.setAttribute("filter", `url(#${id})`); } else el.removeAttribute("filter");
  };

  /** Cut a line into words that can move alone. Kerning is kept. Call it after the fonts have loaded. */
  const line = (el, { x, y, s = 1 }) => {
    const text = el.textContent.trim(), node = el.firstChild, r = document.createRange(), words = [], k = el.getBoundingClientRect();
    for (const m of el.textContent.matchAll(/\S+/g)) { r.setStart(node, m.index); r.setEnd(node, m.index + m[0].length); const b = r.getBoundingClientRect(); words.push({ s: m[0], x: b.left - k.left, w: b.width }); }
    const w = el.offsetWidth, h = el.offsetHeight; el.setAttribute("aria-label", text); el.textContent = ""; el.style.cssText += `;position:absolute;left:0;top:0;transform-origin:0 0;width:${w}px;height:${h}px;transform:translate(${x}px,${y}px) scale(${s})`;
    words.forEach((q) => { const e = document.createElement("span"); e.className = "letter"; e.textContent = q.s; e.style.cssText = `position:absolute;left:${q.x}px;top:0;white-space:pre;transform-origin:0 0`; el.append(e); q.el = e; });
    return { el, words, x, y, s, w: w * s };
  };
  const put = (q, o, dx = 0, dy = 0, k = 1, soft = 0) => { q.el.style.opacity = n(o); q.el.style.transform = dx || dy || k !== 1 ? `translate(${n(dx)}px,${n(dy)}px) scale(${k.toFixed(4)})` : ""; q.el.style.filter = soft > 0.3 ? `blur(${n(soft)}px)` : ""; };
  /** Lines that pour into each other. script: [[at, line], ...]. A word that is in both lines stays and glides to its new place. Only the words that changed go out of
      focus and come into focus. Nothing slides up. */
  const speak = (script, t) => {
    let k = -1; script.forEach(([at], i) => { if (t >= at) k = i; });
    script.forEach(([, l], i) => (l.el.style.display = i === k || (i === k - 1 && t < script[k][0] + 0.24) ? "" : "none")); if (k < 0) return;
    const [at, b] = script[k], a = k ? script[k - 1][1] : null, u = t - at, used = new Set(); let fresh = 0;
    b.words.forEach((q) => {
      const m = a ? a.words.findIndex((o, i) => o.s === q.s && !used.has(i)) : -1;
      if (m >= 0) { used.add(m); const o = a.words[m], p = 1 - flow(u - 0.06, 0.62, 0.06), z = lerp(1, a.s / b.s, p); return put(q, 1, ((a.x + o.x * a.s - b.x) / b.s - q.x) * p, ((a.y - b.y) / b.s) * p, z); }
      const p = smooth((u - (a ? 0.16 : 0) - fresh++ * 0.09) / 0.5); put(q, clamp(p * 1.25), 0, 0, 1, 16 * (1 - p) ** 1.5);
    });
    if (a) a.words.forEach((q, i) => { if (used.has(i)) return put(q, 0); const p = smooth(u / 0.22); put(q, 1 - p, 0, 0, 1, 14 * p); });
  };
  /** What a body holds. It is centred on the body, it moves with it, and it can only be seen through it. */
  const inside = (el, s, o = 1) => { el.style.display = o > 0.004 && s.w > 4 ? "" : "none"; el.style.opacity = n(o); el.style.transform = `translate(${n(s.x)}px,${n(s.y)}px) translate(-50%,-50%)`; const W = el.offsetWidth, H = el.offsetHeight, x = Math.max(0, (W - s.w) / 2), y = Math.max(0, (H - s.h) / 2); el.style.clipPath = x || y ? `inset(${n(y)}px ${n(x)}px round ${n(s.r)}px)` : ""; };

  /** How many letters have been typed at time u. bursts: [[from letter, to letter, starts, ends], ...]. People rush a word and breathe at the space. */
  const typed = (text, bursts, u) => { let k = 0; for (const [a, b, t0, t1] of bursts) { if (u <= t0) break; if (u >= t1) { k = b; continue; } const w = [...text.slice(a, b)].map((c, i) => (c === " " ? 2 : 0.8 + ((i * 7) % 5) * 0.1)); let left = ((u - t0) / (t1 - t0)) * w.reduce((x, y) => x + y, 0), i = 0; while (i < w.length && left > w[i]) left -= w[i++]; return a + i + clamp(left / (w[i] || 1)); } return k; };
  /** A camera that waits until the thing it follows reaches `edge`, then goes with it. It follows an average, so it glides. path: (t) => place in the world. */
  const follow = (path, edge, t, soft = 0.42) => { let s = 0; const N = 24; for (let i = 0; i <= N; i++) { const e = path(t + (i / N - 0.5) * 2 * soft) - edge; s += (e > 40 ? e : e < -40 ? 0 : (e + 40) ** 2 / 160) / (N + 1); } return s; };

  g.Water = { smooth, flow, body, shape, surface, column, slosh, tension, line, speak, inside, typed, follow };
})(window);

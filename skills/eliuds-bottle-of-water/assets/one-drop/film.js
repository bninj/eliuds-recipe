// One drop. Fifteen seconds, one path. The water in the last frame is the drop from the first: a full stop, a button, a week, a wave, a bottle.
const { seg, lerp, clamp, ease } = Film, { smooth, flow, body, shape, surface, column, slosh, tension, line, speak, inside } = Water, $ = (id) => document.getElementById(id), n = (v) => Math.round(v * 100) / 100;

// Beats, in seconds, and what causes each one.
const B = {
  fall: 0.4,  //  the drop is too heavy to hang
  land: 1.0,  //  it lands at the end of its own sentence, as the full stop
  swell: 2.3, //  the full stop fills up and is a button
  press: 4.1, //  the button is pressed. It says Pour
  pour: 4.24, //   so it pours, hits the floor and stands up again as a week
  join: 7.0, //   the seven days run together
  rise: 8.85, //  the wave comes up over us
  back: 9.3,  //  we were inside a bottle all along
  name: 12.0, //  the bottle gets its name
};
const DURATION = 15, LEFT = 150, TOP = 150, FLOOR = 1100;
const SAY = [["One drop", 0.05], ["One button", B.swell - 0.05], ["One week", B.pour + 0.22], ["One wave", B.join + 0.2], ["One bottle", B.back - 0.04], ["ELIUD’s bottle of water", B.name]];

// The week. Seven columns that stand on the floor.
const DAYS = "MTWTFSS", COL = [300, 430, 350, 520, 400, 610, 560].map((h, i) => ({ x: 960 + (i - 3) * 252, w: 176, h: h + FLOOR - 1080, r: 52 }));

// The bottle, in its own pixels, around its own middle. Height 860, width 300.
const WALL = "M-52 -350V-312C-52 -262 -150 -250 -150 -150V340Q-150 410 -80 410H80Q150 410 150 340V-150C150 -250 52 -262 52 -312V-350", FULL = 120; // FULL: the still water line
const BOTTLE = { x: 1590, y: 560 };

document.fonts.load("600 100px Host").then(() => {
  const dry = [], wet = [];
  for (const [box, list, cls] of [[$("dry"), dry, ""], [$("wet"), wet, " wet"]]) SAY.forEach(([s, at], i) => { const e = document.createElement("div"); e.className = "line" + cls; if (!cls) { e.id = "say" + i; e.dataset.say = ""; } e.textContent = s; box.append(e); const last = i === SAY.length - 1; list.push([at, line(e, { x: LEFT, y: last ? 480 : i ? TOP : 430, s: last ? 0.67 : 1 })]); });
  const stop = { x: LEFT + dry[0][1].w + 26, y: 430 + 139, w: 38, h: 38, r: 19 };

  // The drop, until it reaches the floor: hanging, falling, full stop, button, column four.
  const fallY = (t) => { const u = clamp((t - B.fall) / (B.land - B.fall)); return lerp(6, stop.y, u * u); };
  const drop = body([[0, stop], [B.swell, { x: 960, y: 690, w: 560, h: 190, r: 95 }, { secs: 0.7, bounce: 0.2 }], [B.press, { x: 960, y: 694, w: 524, h: 172, r: 86 }, { secs: 0.18, bounce: 0 }], [B.pour, { x: 960, y: FLOOR - 40, w: 176, h: 400, r: 88 }, { secs: 0.46, bounce: 0 }]]);
  const hit = B.pour + 0.24;

  // Height of the water above the floor, at x.
  const sea = (t) => {
    const u = t - hit, run = t - B.join, all = smooth(run / 0.75), up = 1500 * smooth(seg(t, B.rise, B.rise + 1.0)), roll = Math.min(1, run / 0.5) * all;
    const spread = 1250 * flow(u, 0.85), flat = 62 * flow(u, 0.4) * (1 - smooth((u - 0.32) / 0.55));
    const cols = COL.map((c, i) => { const far = Math.abs(i - 3), p = flow(u - 0.06 - far * 0.075, 0.62, 0.22), wide = lerp(c.w, 300, smooth(run / 0.42)); return { ...c, w: wide, h: Math.max(0, c.h * p), r: lerp(c.r, 90, smooth(run / 0.42)) }; });
    const wave = (x) => 470 + 74 * Math.sin(x / 245 - run * 3.1) * roll + 26 * Math.sin(x / 118 - run * 4.3 + 1) * roll;
    // The columns are averaged with their neighbours while they join, so steps become a slope and the slope becomes a wave.
    const row = (x) => { let m = 0; for (const c of cols) m = Math.max(m, column(x, c)); if (side > 0) m = Math.max(m, x < 204 ? cols[0].h * side : x > 1716 ? cols[6].h * side : 0); return m; };
    // Wide bodies of water have no steps: the further the days have run together, the wider the average.
    const melt = 210 * smooth(run / 0.62), side = smooth(run / 0.5);
    const mean = (x) => { if (melt < 1) return row(x); let v = 0, w = 0; for (let i = -16; i <= 16; i++) { const g = Math.cos((i / 17) * (Math.PI / 2)) ** 2; v += row(x + (i / 16) * melt) * g; w += g; } return v / w; };
    return (x) => { const e = spread - Math.abs(x - 960), p = flat * clamp(e / 160) ** 0.5; return u <= 0 ? 0 : Math.max(p, lerp(run > 0 ? mean(x) : row(x), wave(x), all) + up); };
  };

  Film.make({
    duration: DURATION,
    water: "#water",
    handovers: [
      { at: B.swell + 0.2, carrier: "#water", how: "the full stop fills up and is the button", secs: 0.9 },
      { at: B.pour + 0.35, carrier: "#water", how: "the button pours onto the floor and stands up as a week", secs: 1.2 },
      { at: B.join + 0.4, carrier: "#water", how: "the seven days run together into one wave", secs: 1.2 },
      { at: B.back + 0.35, carrier: "#water", how: "the wave that covers us is the water in a bottle", secs: 1.6 },
    ],
    draw(t) {
      let d = "", pull = 0;
      if (t < B.back) {
        const s = t < B.land ? { ...stop, y: fallY(t) } : drop(t);
        if (t < B.land) { const v = clamp((t - B.fall) / 0.6) * 0.55, hang = smooth(t / B.fall) * (1 - smooth((t - B.fall) / 0.12)); s.h *= 1 + v + hang * 0.5; s.w /= 1 + v * 0.7; s.r = Math.min(s.w, s.h) / 2; s.y += hang * 10; }
        else if (t < B.swell) { const q = slosh(t - B.land, { hz: 3.4, decay: 8 }) * 0.62; s.w *= 1 + q; s.h *= 1 - q * 0.8; s.y = stop.y + 19 - s.h / 2; s.r = Math.min(s.w, s.h) / 2; }
        if (t < hit + 0.5) { const sink = smooth((t - hit) / 0.3); d += shape({ ...s, y: s.y + 150 * sink }); }
        if (t < B.fall + 0.1) d += shape({ x: stop.x, y: -4, w: 90, h: 34, r: 17 }); // the wet edge it hangs from
        if (t > hit) d += surface(sea(t));
        const at = $("water"); tension(at, Math.max(0.42 * (1 - seg(t, B.fall + 0.02, B.fall + 0.14)), 0.8 * seg(t, hit - 0.12, hit) * (1 - seg(t, hit + 0.35, hit + 0.75))));
        $("glass").innerHTML = $("front").innerHTML = "";
      } else {
        // The camera draws back. It was inside the bottle.
        const u = t - B.back; pull = smooth((u + 0.27) / 1.67); const z = 8.4 ** (1 - pull), X = lerp(960, BOTTLE.x, pull), Y = lerp(540, BOTTLE.y, pull), cy = lerp(260, 0, pull);
        const k = u - 0.7, a = 40 * slosh(k, { hz: 1.15, decay: 1.25 }), b = 11 * slosh(k, { hz: 2.7, decay: 1.9 }), P = (x, y) => `${n(X + x * z)} ${n(Y + (y - cy) * z)}`, top = (x) => -FULL + (a * x) / 142 + b * Math.cos((x / 142) * Math.PI);
        d = `M${P(-142, top(-142))}`; for (let x = -142; x <= 142; x += 4) d += `L${P(x, top(x))}`; d += `L${P(142, 338)}C${P(142, 380)} ${P(118, 402)} ${P(78, 402)}L${P(-78, 402)}C${P(-118, 402)} ${P(-142, 380)} ${P(-142, 338)}Z`;
        const T = `translate(${n(X)} ${n(Y - cy * z)}) scale(${z.toFixed(4)})`;
        $("glass").innerHTML = `<g transform="${T}"><ellipse cx="0" cy="418" rx="170" ry="13" fill="#0b1c2c" opacity=".1" filter="url(#far)"/><path d="${WALL}" fill="#fff"/></g>`;
        $("front").innerHTML = `<g transform="${T}" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-112 -128V318" stroke="#fff" stroke-width="13" opacity="${n(0.3 * smooth((pull - 0.5) / 0.4))}"/><path d="${WALL}" stroke="#0b1c2c" stroke-width="9"/><rect x="-66" y="-424" width="132" height="76" rx="18" fill="#0b1c2c"/></g>`;
        tension($("water"), 0);
      }
      $("water").setAttribute("d", d); $("shade").setAttribute("d", d); $("shade").setAttribute("transform", "translate(0 26)"); $("shade").setAttribute("opacity", n(0.28 * smooth((t - B.swell) / 0.5) * (1 - seg(t, B.pour, hit))));
      // Words are dark in the air and white under water. The water line decides, letter by letter.
      speak(dry, t); speak(wet, t); $("wet").style.display = t > B.join ? "" : "none"; if (t > B.join) $("wet").style.clipPath = `path("${d}")`;
      const s = drop(t), on = smooth((t - B.swell - 0.16) / 0.4) * (1 - seg(t, B.pour + 0.02, B.pour + 0.16)); inside($("label"), s, t < hit ? on : 0);
      const day = smooth((t - hit - 0.5) / 0.4) * (1 - seg(t, B.join - 0.05, B.join + 0.2)); $("days").innerHTML = day > 0.01 ? COL.map((c, i) => { const p = smooth((t - hit - 0.42 - Math.abs(i - 3) * 0.075) / 0.4) * (1 - seg(t, B.join - 0.05, B.join + 0.2)); return `<text x="${c.x}" y="1034" text-anchor="middle" font-size="64" fill="#fff" fill-opacity="${n(p)}">${DAYS[i]}</text>`; }).join("") : "";
    },
  });
});

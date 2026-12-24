// Six things that are wrong on purpose, three seconds each. seamless.mjs has to catch all of them.
const { lerp, seg } = Film, { flow, shape } = Water, $ = (id) => document.getElementById(id), T = 3, box = (x, w = 500, y = 540, h = 400) => shape({ x, y, w, h, r: 60 });
const LEAKS = [
  (t) => box(t < 1.5 ? 500 + t * 60 : 1300 + t * 60), //                                                    a cut
  (t) => box(400 + 500 * seg(t, 0.4, 1.4, (p) => p) + 500 * seg(t, 1.5, 2.5, (p) => p)), //                 a move that stops and starts again
  (t) => box(300 + 1300 * seg(t, 1, 1.5)), //                                                               full speed from the first frame
  (t) => (t < 1.2 ? box(960, 500 * (1 - seg(t, 0.8, 1.2)), 540, 400) : t > 1.6 ? box(960, 500 * seg(t, 1.6, 2)) : ""), // nothing on screen
  (t) => { const p = seg(t, 1, 1.5); $("water").style.opacity = 1 - p; $("over").innerHTML = `<path d="${box(1400, 700, 400, 600)}" fill="#E2572B" opacity="${p}"/>`; return box(520, 800); }, // a crossfade
  (t) => { $("over").innerHTML = `<path d="${box(960, 1500, 900, 200)}" fill="#9DBBE6"/>`; return t > 1.2 && t < 1.6 ? "" : box(600 + 200 * flow(t - 0.2, 0.8), 160, 400, 160); }, // the water goes missing
];
Film.make({ duration: T * LEAKS.length, water: "#water", draw(t) { const k = Math.min(LEAKS.length - 1, Math.floor(t / T + 1e-6)); $("over").innerHTML = ""; $("label").style.display = "none"; $("water").style.opacity = 1; $("water").setAttribute("d", LEAKS[k](t - k * T)); } });

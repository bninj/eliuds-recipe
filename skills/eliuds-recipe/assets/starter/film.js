// A bare film: one thing, two places, one handover. It shows how the parts fit. It is not a look to copy.
const { seg, ease, spring, knock, camera, look, become, put, mix, type, light, change } = Film;
const $ = (id) => document.getElementById(id);

// Colours: two worlds and one accent. These are placeholders, and check.mjs complains until you choose your own.
const DAY = "#cccccc", DARK = "#2a2a2a", INK = "#111111", PALE = "#ffffff", ACCENT = "#ff2fa0";

// Beats, in seconds. Write what causes each one. If nothing causes it, it should not be there.
const B = {
  say: 0.1, //    the film is already moving on the first frame
  go: 2.2, //     the thing leaves, and takes the camera with it
  land: 3.3, //   it lands, and the landing changes the words
};
const DURATION = 6.5;

// Places in the world, one picture apart. { x, y, w, h, r }
const HERE = { x: 260, y: 620, w: 220, h: 220, r: 28 }, THERE = { x: 2700, y: 430, w: 760, h: 460, r: 40 };
const cam = camera([[0, 960, 560, 1], [B.go, 2880, 560, 1, 1.2]]); // [start, x, y, zoom, seconds]

document.fonts.ready.then(() => {
  const first = type($("first")), second = type($("second"));
  Film.make({
    duration: DURATION,
    handovers: [{ at: 2.7, carrier: "#thing", how: "the small tile flies over and is the big panel" }],
    draw(t) {
      look($("world"), cam(t));
      const dark = seg(t, B.go + 0.2, B.go + 0.9, ease.soft), ink = mix(INK, PALE, seg(dark, 0.4, 0.6));
      $("ground").style.background = mix(DAY, DARK, dark); // the whole world changes with the move

      const box = become(HERE, THERE, seg(t, B.go, B.land)), ready = 14 * seg(t, B.go - 0.18, B.go, ease.soft) * (1 - seg(t, B.go, B.go + 0.15));
      put($("thing"), { ...box, y: box.y + ready + 14 * knock(t - B.land, 2.6, 6) }); $("thing").style.background = ACCENT;

      $("words").style.transform = "translate(150px,150px)";
      if (t < B.land) { light(first, t, B.say, { ink, glow: t < B.go ? ACCENT : ink }); $("second").style.display = "none"; }
      else { $("second").style.display = ""; change(first, second, t, B.land, { ink, glow: ACCENT }); }
    },
  });
});

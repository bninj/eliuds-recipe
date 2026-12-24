// A bare film: one body of water, three containers. It shows how the parts fit. It is not a look to copy.
const { seg } = Film, { smooth, body, shape, line, speak, inside } = Water, $ = (id) => document.getElementById(id);

const WATER = "#ff2fa0"; // a placeholder, and check.mjs complains until you choose this film's own colour
// Beats, in seconds. Write what causes each one. If nothing causes it, it should not be there.
const B = {
  open: 1.9, //  the full stop fills up and is the button
  page: 4.0, //  the button is pressed and is the page
};

document.fonts.ready.then(() => {
  const a = line($("a"), { x: 180, y: 260 }), b = line($("b"), { x: 180, y: 260 });
  // Every container the water is poured into. Speed carries over from one to the next.
  const drop = body([
    [0, { x: 180 + a.w + 26, y: 260 + 124, w: 36, h: 36, r: 18, c: WATER }],
    [B.open, { x: 960, y: 700, w: 460, h: 180, r: 90, c: WATER }, { secs: 0.7, bounce: 0.18 }],
    [B.page, { x: 960, y: 540, w: 2200, h: 1300, r: 60, c: WATER }, { secs: 0.8, bounce: 0 }],
  ]);
  Film.make({
    duration: 5.6,
    water: "#water", // the checker follows this one from the first frame to the last
    handovers: [
      { at: B.open + 0.25, carrier: "#water", how: "the full stop fills up and is the button" },
      { at: B.page + 0.3, carrier: "#water", how: "the button is the page" },
    ],
    draw(t) {
      const s = drop(t); $("water").setAttribute("d", shape(s)); $("water").setAttribute("fill", s.c);
      speak([[-1, a], [B.open, b]], t); // the shared words stay, the changed one comes into focus
      inside($("label"), s, smooth((t - B.open - 0.2) / 0.35) * (1 - seg(t, B.page, B.page + 0.15)));
    },
  });
});

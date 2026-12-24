/* One sentence about this film: we follow ___ as it ___, and people remember ___. */
const { seg, ease, spring, knock, glide, curve } = Film;

Stage.make({
  size: [1920, 1080], duration: 6, samples: 32,
  handovers: [], // { at: 2.4, carrier: "hero", how: "the camera rises off it and its world was already there", secs: 1.6 }

  // Build everything once. Units are yours: here a slab is about 3 wide.
  setup(s) {
    s.ground("#e6e8ea");
    s.hero = s.solid(s.slab(3, 1.6, 0.36, { r: 0.24 }), { color: "#ff2fa0", rough: 0.4 }); s.hero.name = "hero"; s.scene.add(s.hero); // placeholder colour
    s.line = s.ink(8, 1.4, (x) => { x.font = "500 1px Film, Georgia"; x.fillStyle = "#1b2334"; x.textAlign = "center"; x.fillText("Your first line.", 4, 1); }, { say: "Your first line.", high: 1 });
    s.line.position.set(0, 0.002, 2.6); s.scene.add(s.line);
  },

  // Put everything where it is at time t. Nothing may remember the frame before.
  draw(t, s) {
    const up = 1.1 * (seg(t, 1, 1.7, ease.travel) - seg(t, 2, 2.6, ease.leave)), hit = knock(t - 2.6, 3, 8);
    s.hero.position.y = up - 0.05 - 0.05 * hit; s.hero.rotation.x = 0.04 * hit;

    s.sun.lift = 26; s.sun.turn = curve([[0, -60], [6, -48]])(t);

    const c = s.camera; c.at = [0, 0.2, 0.9]; c.far = glide([[0, 15], [6, 14.2]])(t); c.turn = glide([[0, 22], [6, 12]])(t); c.lift = 34; c.open = 0.012 * c.far; c.focus = s.hero.position.toArray();
    s.shade.wide = 16;
  },
});

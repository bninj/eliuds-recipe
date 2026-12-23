# The stage: light, lens and material

Use the stage when a film must feel expensive: launch films, product films, logo films. Flat shapes on a flat colour are the quickest way to look generated. What the best films share is not a style. It is **light that comes from somewhere, things made of something, and a camera with a real lens.**

## Contents
- What the best films do
- Start
- Light first
- Lens
- Materials and thickness
- Words in the world
- Water, cloth and other moving surfaces
- Light as a carrier
- Moving things
- Moving the camera
- Quality and time
- Faults to look for

## What the best films do

1. **One light, and it means something.** You can say where the sun is. Shadows fall one way. The light changes because time passes or somebody acts.
2. **Close, then wide.** They open so close to one part that you see its edge and its material, and only then show what it belongs to.
3. **Real things to read.** The small details are true: real names, real times, real menus. "Roast at Mum's, 12:00 to 14:30" does more than ten grey lines.
4. **Few words, set small or set in the scene.** The picture carries the story and the words confirm it.
5. **One saturated colour**, on the thing we follow. Everything else is quiet, so light can colour it.
6. **The camera never quite stops**, and never starts suddenly.

## Start

```bash
cp -r SKILL/assets/stage my-film      # index.html, film.js, kit.js, stage.js, clay.js, three.js
```

`Stage.make({ size, duration, handovers, samples, setup, draw })`. `setup(s)` builds the scene once. `draw(t, s)` puts everything in place for time `t`. The tools from `kit.js` (`Film.seg`, `ease`, `spring`, `curve`) work here too. For a full example, read `assets/sunside/film.js`. Open its `index.html` to watch it.

| Tool | What it makes |
|---|---|
| `s.ground(color)` | A floor with a fine tooth |
| `s.solid(geometry, { color, rough })` | Something that throws and catches shadows |
| `s.slab(w, d, h, { r, edge })` | A flat slab with rounded corners and a rounded rim: cards, keys, tiles, phones |
| `s.solid(geometry, { shadowOnly: true })` | Something nobody sees, that throws a shadow. Sunside writes its name this way |
| `s.ink(w, d, paint, { say, high })` | Type or a picture printed on a surface. `paint(ctx)` is ordinary canvas drawing |
| `ink.shown = p` | The sun prints the words from left to right as `p` goes from 0 to 1. Use it for a line that must wait for its cause |
| `s.letter(path, size, depth)` | A solid letter. Get the path from `scripts/outline.mjs` |
| `Clay.solid(s, { color })` | One solid that melts into any other form: see [clay.md](clay.md) |
| `s.T` | Three.js, for any other shape |
| `s.camera`, `s.sun`, `s.sky`, `s.look`, `s.shade` | Everything `draw` may change. The comments in `stage.js` say what each number is |

Add things with `s.scene.add(...)`. Give a `name` to everything that carries a handover. The checker measures the box round a named thing **and everything inside it**, so name the solid part, not a group with a loose strap or a shadow in it.

## Light first

Light the scene before you animate anything. Make one still that is beautiful with no movement at all. If you cannot, movement will not save it.

- Give the hour. Early or late sun (`lift` 15 to 35) makes long shadows and shape. Sun from above (`lift` over 60) flattens everything.
- Put the sun to the side of the camera or a little behind the subject, never behind the camera.
- Warm sun and blue sky do the colouring. Keep the ground and most things near white, and the light will paint two worlds for you: warm in the sun, blue in the shade.
- Something out of the picture may throw the big shadow. In Sunside a hill we never see is the end of the day.
- `sun.wide` 0.5 to 1.5 is a clear day. Over 6 is a studio lamp. Shadows are hard where they start and soft where they end, by themselves.
- Lit white should land near 235 out of 255, not 255. Shade must still have detail. Fix it with `sun.power` and `sky.power` before you touch `look`.

## Lens

- `lens` 18 to 28 for products. Wide lenses (over 45) look like a game. A very long lens (under 12, from far away) turns the world into a flat graphic, which is a beautiful way to end on a name.
- `open` is how shallow the focus is. Start at 0.01 of the distance. Over 0.03, words behind the subject become noise.
- Point `focus` at the thing we follow, as `[x, y, z]`, and keep it there while it moves.

## Materials and thickness

- Everything has an edge. A card is a slab 0.3 thick with a rounded rim, not a rectangle. The rim is what catches the light.
- `rough` 0.9 is paper, 0.55 is painted wood, 0.3 is resin. Mix two or three in one scene.
- Let things touch the ground: sink them by the size of their rim, or a line of light appears underneath.
- Four quiet colours and one loud one. Take them from the subject.

## Words in the world

- Print them on something. A line on the ground is lit, shaded and passed by the camera, so it needs no entrance at all.
- It can be there from the first frame, out of the picture, until the camera comes to it. But never let an answer be read before its question: hide it with `ink.shown = 0` and let the light print it (0.5 s) when its cause arrives.
- Ink is pulled slightly towards the camera so that it never flickers against its surface. A thin sheet passing over it will let the letters through: set `ink.material.polygonOffset = false` and raise the sheet by 0.01 or more.
- Keep lines near the middle of the picture. Near the sides, perspective makes upright letters lean.
- Changing numbers roll like a counter inside their own window.

## Water, cloth and other moving surfaces

Anything can move if its shape is worked out from `t`. Water is the one people ask for, and the one that looks fake soonest.

- Make a `s.T.PlaneGeometry` with many divisions and set the height of each point in `draw` from three or four sine waves of different lengths and directions. Then call `geometry.computeVertexNormals()`. Divide it more finely near the camera: ten points for each wave, or it goes flat.
- What sells water is reflected light, not blue. Use `rough` 0.1 to 0.25 and a low sun opposite the camera, so that it glints.
- Colour it by depth with vertex colours: sand showing through at the edge, darker further out. No outlines, no white blobs for foam. A thin, soft, broken edge is enough, and a dark wet band on the sand behind it.
- Whatever floats rides the same waves: work out the height at its middle, and tilt it by the slope there.
- If it still looks like a computer made it, go closer, let it fall out of focus, or show only what it does: the wet sand, the shadow, the thing that lifts.

## Light as a carrier

The strongest handovers on the stage are made by light, because light is already everywhere:

- **A shadow's edge crosses the scene.** It changes the colour, the mood and the time in one move.
- **Night.** Let the old scene go dark, keep the followed thing glowing, change everything else in the dark, and bring the sun back on the new scene.
- **A shadow becomes the picture.** Things standing on edge are almost invisible from above. Lower the sun and their shadows write a word.
- **A thing enters the light.** The moment it crosses the edge is the moment the film is about.

## Moving things

- Up, across and down are three movements, not one. It lifts before it travels and arrives before it lands. Its shadow leaves it and comes back: that is what makes it heavy.
- Before a lift, press it down a little for a fifth of a second. Lean it into the direction it travels.
- What is in the way makes room **before** it arrives, on a soft spring, and answers the landing with a small `knock`.

## Moving the camera

- Give each number of the camera (`at`, `far`, `turn`, `lift`) its own `Film.glide`, with keys at the same times. Interpolate `far` through its logarithm, or the zoom will rush at one end.
- Turn 20 to 35 degrees over a whole move. Turning is what shows depth.
- Never hold quite still. While people read, drift 2 to 4% closer. On the last picture 1 to 3%, and nothing else moves. `measure.mjs` may then report too little stillness: that is right for the stage.
- `check.mjs` measures every named thing 60 times a second and tells you when one jerks.

## Quality and time

`samples` is how many quick pictures make one frame. 30 to 40 is clean for wide shots, 60 for close ones with shallow focus, 8 for a rough look. It may be a function of `t`.

```bash
node SKILL/scripts/look.mjs my-film sheet.jpg 0:15:0.6 --samples 8      # quick
node SKILL/scripts/look.mjs my-film still.jpg 4.9 --samples 60    # the real quality, one picture
```

A computer with a graphics card renders this in minutes. Without one, a 15 second film at 60 frames a second can take an hour or more, and a draft (`--draft`) 5 to 20 minutes. Say so before you start, run both in the background, and settle everything you can on sheets of stills first.

## Faults to look for

| You see | Do this |
|---|---|
| Grey, flat, dull | Lower the sun, raise its power, take the ground nearer to white |
| Steps or doubled edges in the blur | More `samples`, or close the lens a little |
| Saw teeth on shadows | Make `shade.wide` smaller: only as wide as what is in the picture |
| Shadow missing far away | `shade.wide` is too small, or `sun.far` is shorter than the way to the thing that throws it |
| A bright line under things | Sink them by the size of the rim |
| Ink is grey on bright paper | Lower `look.bloom` to about 0.03 while the words are read |
| It looks like a toy | The lens is too wide, or the rims are too round for the size of the thing |

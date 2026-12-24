# The kit

`assets/starter/kit.js` puts everything on `Film`. It has no dependencies. Read `film.js` in the starter for how the parts fit together.

## Contents
- The film
- Maths
- Moving things
- Words
- Rules the scripts depend on

## The film

```js
Film.make({
  size: [1920, 1080],                      // the default
  duration: 14.8,                          // seconds
  handovers: [{ at: 2.7, carrier: "#button", how: "the start button opens into the map" }],
                                           // add secs: 1.6 if the move is longer than about a second
  water: "#water",                         // the one body we follow, if there is one. seamless.mjs watches it
  draw(t) { /* set every style from t, and from nothing else */ },
});
```

Call it after the fonts have loaded: `document.fonts.load("600 100px MyFont").then(() => { ... })`.

## Maths

| Tool | What it gives |
|---|---|
| `clamp(v, 0, 1)`, `lerp(a, b, p)` | the usual |
| `seg(t, from, to, ease)` | 0 to 1 between two moments |
| `ease.travel / arrive / leave / soft` | see timing.md |
| `spring(t, hz, z)` | 0 to 1 with weight, from the moment t = 0 |
| `knock(t, hz, decay)` | a hit that dies away, around 0 |
| `curve([[t, v], ...])` | a function of t through all the points |
| `glide([[t, v], ...], soft)` | the same, averaged over `soft` seconds, so that nothing starts or stops suddenly. Use it for cameras |
| `mix("#aabbcc", "#ddeeff", p)` | a colour in between |

## Moving things

| Tool | What it does |
|---|---|
| `camera([[start, x, y, zoom, seconds, drift], ...])` | a function of t. `(x, y)` is the world point in the middle of the picture. `drift` is 0.008 unless you set it |
| `look(el, cam(t))` | points a layer through the camera. Use it on every layer that lives in the world |
| `become(a, b, p)` | the box between two boxes, `{ x, y, w, h, r }` |
| `put(el, box, opacity)` | places an element. Add `turn` to the box to rotate it in degrees |

A layer needs `position: absolute; left: 0; top: 0; transform-origin: 0 0`. A layer above the words lets a thing pass in front of them.

## Words

`type(el)` splits one line into letters without losing the kerning. `light` and `change` are in words.md.

## Rules the scripts depend on

- No timers, no CSS animation, no `Math.random()`. For scatter, use sums on the index: `((i * 53) % 190)`.
- `draw(t)` must be right for any t in any order. The renderer starts in the middle.
- `data-say` goes on each line people must read. Leave it off small print inside a product screen.
- Hide with `opacity: 0` or `display: none`, not by moving things off the picture.
- Swap a big picture for a sharper one, never scale a small one past its real size.

# Clay: one solid that becomes anything

Read this when a thing on the stage must change what it **is**: a ball into a star, a card into a phone, a bar into a letter. For a finished film made this way, read `assets/shapes/film.js`.

## Contents
- Start
- Forms
- Good changes
- Many things at once
- A film made of changes
- Faults to look for

## Start

`clay.js` is part of the stage, and its bare film loads it already.

```js
setup(s) { s.hero = Clay.solid(s, { color: "#ff4a26", rough: 0.4 }); s.hero.mesh.name = "hero"; s.scene.add(s.hero.mesh);
           s.a = Clay.disc(1.2); s.b = Clay.star(5, 1.5); },              // make forms once, here
draw(t, s) { s.hero.form(s.a, s.b, Film.seg(t, 1, 1.5, Film.ease.travel), { tall: 0.5, edge: 0.15 }); s.hero.mesh.position.y = 0.25; }
```

`tall` is the height and `edge` is how round the rim is. The middle of the solid is its origin, so lift it by half of `tall` to stand it on the ground.

## Forms

| Form | Makes |
|---|---|
| `Clay.disc(r)` | A round. With `edge` = `tall / 2` = `r` it is a ball |
| `Clay.box(w, d, r)` | A rounded box |
| `Clay.star(n, r, fat, soft)`, `Clay.flower(n, r, deep)` | Points and petals |
| `Clay.poly(rings, soft)` | Any outline. A ring inside a ring is a hole |
| `Clay.glyph(path, em, cx, cy)` | A letter or a logo. Get the path from `scripts/outline.mjs` |
| `Clay.carve(block, letter, k)` | A block cut away until only the letter is left |
| `solid.box(w, d, r, { tall, edge })` | A rounded box, drawn at once. Use it whenever both ends are boxes, capsules or balls |

## Good changes

- **Change in the air, land finished.** The form changes while it flies or turns over. When it touches the ground it is already the new thing, and it holds still long enough to be named.
- **Go through a shape that has a name.** Letter, capsule, ball is three clean forms. Letter straight to ball is a lemon. If a picture from the middle looks like nothing, put a form there or turn the thing edge-on while it happens.
- **Same number of parts.** Five petals into five points reads as one move. Five into eight looks like a mistake.
- **A block becomes a letter by `carve`.** Mixing a block with a C or an O breaks it into crumbs.
- Take 0.35 to 0.6 seconds. Keep the colour the same through the change: colour is how we know it is the same thing.

## Many things at once

For hundreds of things use one `s.T.InstancedMesh` and work out each place from its distance to the cause: `delay = distance / speed`. That is a wave, and it needs one line. If the tiles are to end as one clean surface, close the gaps completely at the end. A thin dark line across a word is a fault.

## A film made of changes

A film of pure change still needs one thing to follow. In `assets/shapes` one red thing never leaves the picture, and each change is caused by its last landing: it hits the floor and the world floods with a new colour. Speed comes from how close the landings are. Rest comes from three places where nothing changes: the row of formats, the phone and the name.

## Faults to look for

| You see | Do this |
|---|---|
| A lumpy shape in the middle | Put a named form between the two, or use `box` for both ends |
| Steps along a curve | Raise `fine` (110 is normal, 150 for something large) |
| It pops at the end of a change | Both ends must have the same `tall` and `edge` as what comes next |
| Slow to draw | Give a letter that is standing still an `id`, so that it is not worked out again |
| Ink looks grey on bright paper | Lower `s.look.bloom` to about 0.03 while the words are read |

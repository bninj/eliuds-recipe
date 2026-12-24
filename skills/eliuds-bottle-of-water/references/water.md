# Water

How to make one thing flow through a whole film. `assets/water/water.js` puts the tools on `Water`. Load it after `kit.js`. The finished example is `assets/one-drop`: one outline for fifteen seconds.

## Contents
- What water does, and what that means on screen
- One body, many containers
- Splitting and joining
- Water with a floor
- What the body holds
- Words
- Typing, followed
- Under the surface
- When it is not liquid

## What water does, and what that means on screen

| Water | On screen | It breaks when |
|---|---|---|
| There is always the same amount | The thing we follow is never created, deleted or swapped for a copy. It gets wide as it gets short | It fades in, or two of it are visible |
| It takes the shape of its container | A dot, a button, a card and a page are one body in four containers | Each one is a new drawing |
| It keeps its speed when it changes direction | The next move starts before the last has settled, and its speed carries over | It stops, waits, and goes |
| It has a skin | Bodies that part or meet do it with a neck | They pass through each other, or one is just cut in half |
| It has weight | It leaves gently, arrives, gives a little, and settles | It starts at full speed, or bounces like rubber |
| It goes calm | When people read, it is still | It wobbles for ever |

## One body, many containers

```js
const drop = Water.body([
  [0,   { x: 640, y: 420, w: 36,  h: 36,  r: 18, c: "#1668E3" }],                              // x and y are the middle
  [2.3, { x: 960, y: 690, w: 560, h: 190, r: 95, c: "#1668E3" }, { secs: 0.7, bounce: 0.2 }],
  [4.2, { x: 960, y: 540, w: 1200, h: 700, r: 56, c: "#FFFFFF" }, { secs: 0.8, bounce: 0 }],
]);
$("water").setAttribute("d", Water.shape(drop(t)));
```

Each pour adds its change to whatever is still moving. You can start one in the middle of another and nothing jerks. That is the whole trick, so use it: begin the next pour 0.05 to 0.15 s before the last one looks finished.

| Pour | secs | bounce |
|---|---|---|
| A press | 0.18 | 0 |
| A dot or an icon | 0.45 to 0.55 | 0.2 to 0.3 |
| A button or a card | 0.6 to 0.75 | 0.1 to 0.2 |
| A page, a window, anything that fills the picture | 0.75 to 0.9 | 0 |

The outline goes wide a moment before it goes tall, and small bodies stretch along the way they travel. Both are built in. Do not add more squash on top.

## Splitting and joining

Give every part the **same first container**. They start on top of each other, so nobody can see that there are four.

```js
const parts = [0, 1, 2, 3].map((i) => Water.body([[0, pill], [1, { ...tile, x: 400 + i * 380 }, { secs: 0.75, bounce: 0.1 }]], { stretch: 0 }));
Water.tension($("water"), amount);        // 0 to 1. The neck between them
$("water").setAttribute("d", parts.map((b) => Water.shape(b(t))).join(""));   // one path, several outlines
```

- `{ stretch: 0 }` and the same start time keep the top edge level while they are still one.
- Tension goes up just before they part and is back to 0 as soon as they are clear. Left on, it eats small corners.
- To join, send them all to one container and do the same in reverse.

## Water with a floor

`surface(top)` draws everything from the floor up to the height `top(x)`. Columns, puddles and waves are the same outline with a different height, so a chart can melt into a wave without a swap.

- `column(x, box)` is the height of one bar at x.
- To melt steps into a wave, average the height with its neighbours over a distance that grows from 0 to about 200 px, and blend to a sum of two sines.
- Something that lands on the floor makes a puddle first. The bars come up out of the puddle, nearest first, 0.07 s apart.
- `slosh(t)` is a tilt that swings and dies. Use it on the water line when the thing that holds it stops moving.

## What the body holds

`inside(el, drop(t), opacity)` centres a label or a picture on the body, moves it along, and lets it be seen only through the body. Show it when the body has at least half its size. Take it away **before** the next pour, in about 0.15 s, so that no text is ever stretched.

A page inside a growing body is drawn at its final size and uncovered. It is never scaled up from tiny.

## Words

```js
const a = Water.line($("a"), { x: 180, y: 260 }), b = Water.line($("b"), { x: 180, y: 260 });   // after the fonts have loaded
Water.speak([[0.1, a], [2.3, b]], t);
```

A word that is in both lines stays, and glides if its place or size changed. The others go out of focus and come into focus where they stand. So **write lines that share a word**: "One drop", "One button", "One week". The film gets one steady thing to hold on to.

The water should have a job in the words: the full stop, the dot of an i, the line under a word.

## Typing, followed

`typed(text, bursts, t)` says how many letters are there, in rushes with small breaths. `follow(path, edge, t)` gives the camera's offset: it waits until the cursor reaches `edge`, then goes with it. Keep the cursor near 60 to 65% of the width. Go close once and stay close. Draw back once, at the end, to show where we are.

## Under the surface

When water rises over words, draw the words twice, dark below and white above, and clip the white ones with the water's own outline: `el.style.clipPath = "path('" + d + "')"`. They turn letter by letter where the water line is. The same trick handles any change from a light ground to a dark one.

A picture that is completely full of one colour is a door. Whatever it was, the camera can draw back from it and it can be anything of that colour. Go through it in under a third of a second, or it is a pause.

## When it is not liquid

- It looks like jelly: too much bounce, or everything bounces. Only the body that lands may give.
- It looks like a blob: tension left on, or corners rounder than the thing it is becoming.
- It looks like a preset: the same pour three times. Pour, split, rise, uncover, be typed, be wiped away. Never the same one twice running.
- It looks empty: the body carries nothing. Each container must be something real: a control, a day, a line of code, a page.
- It looks like a cartoon: water that splashes and drips. The material is ink or glass. The **movement** is water.

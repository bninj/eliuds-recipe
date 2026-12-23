# Words

The quickest way to look generic is one entrance for every line, usually sliding up from behind an edge. In good films words hardly travel at all.

## Contents
- What the words do
- Tools in the kit
- Writing them
- Rules

## What the words do

| What the line is for | What it does |
|---|---|
| It nearly repeats the last line | The shared words stay where they are and slide along. Only the changed word changes. `change()` |
| It is a normal sentence | A light passes over it, left to right, and the words are there. Nothing slides. `light()` |
| It is a verb | It acts itself out. "Plan" is set down letter by letter. "Fix" stays crooked until the fault is mended. "Build" fills from the ground up |
| It names a thing we can see | It comes off that thing. A label lifts from its row and becomes the title |
| Something passes | The passing thing lays the letters down behind it |
| It is a number | It moves with the thing it counts, and only if it is true |
| It is the name at the end | The last carrier becomes part of it: a dot, a bar, a full stop |

Never use the same trick twice in a row. Always finish well before the line has to be read.

## Tools in the kit

```js
const a = type($("in")), b = type($("out"));          // once, after the fonts have loaded
light(a, t, 0.1, { ink, glow });                       // glow: the accent. ink: the final colour
change(a, b, t, 7.1, { ink, glow });                   // both lines sit at the same place
a.l.forEach((q, i) => { q.el.style.transform = ... }); // any letter can move alone: q.x, q.w, q.word
```

To let a moving thing lay letters down, work out when it passes each letter, once, and give each letter its own spring from that moment.

## Writing them

- Three to five words at a time. One line, sometimes two.
- Say what happens, in words the viewer would use. "It's dark by four." Not "Effortless scheduling, reimagined."
- The first and last lines answer each other: "It's dark by four." "It's light at one."
- Real words from the product, spelled as the product spells them.
- If the picture already says it, delete the line.

## Rules

- `type` lines stay on screen until you hide them. When a line is finished, set its element to `display: none`, or it will sit under the next one.
- The old word is gone before the new one shows in its place.
- Words people must read are still. The movement goes to something else.
- `change` needs shared words. If two lines share none, let the old one be covered or carried off, and use `light` for the new one. An empty corner for a moment is a fault.
- When one sentence is made of two elements, put `data-say` on both. A label that must be read gets it too, or nothing checks what it crosses.
- Never let a line break change while it is on screen.
- Never bend, blur, stretch or outline a brand's own wordmark.

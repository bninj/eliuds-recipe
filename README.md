# ELIUD's bottle of water

**A motion design skill for coding agents. A film is one bottle of water: you pour it from scene to scene, and it never spills.**

![A drop lands as the full stop of a sentence, fills up into a button, pours onto the floor, stands up as a week, runs together into a wave, and turns out to be the water in a bottle.](media/one-drop.webp)

This film is 15 seconds of code and one single outline. The water in the last frame is the drop from the first. No footage, no video editor, no cuts, no fades. [Watch it sharp](media/one-drop.mp4) or [read how it is built](skills/eliuds-bottle-of-water/assets/one-drop/film.js).

## The idea

Generic motion stops, cuts, and starts again. This skill makes the opposite:

| Water | On screen |
|---|---|
| There is always the same amount | One thing is followed from the first frame to the last. It never fades in, and there are never two of it |
| It takes the shape of its container | The full stop is the button, the button is the page |
| It keeps its speed | The next move starts before the last one has settled |
| It has a skin | Things part and join with a neck |
| It goes calm | When people read, the picture is still |

![Four pours from the film, frame by frame](media/pours.jpg)

## Install

The repository is private for now, so sign in to GitHub on your computer first.

```bash
npx skills add bninj/eliuds-bottle-of-water
```

As a Claude Code plugin:

```
/plugin marketplace add bninj/eliuds-bottle-of-water
/plugin install eliuds-bottle-of-water@eliuds-bottle-of-water
```

By hand: copy `skills/eliuds-bottle-of-water` into `~/.claude/skills/`.

To make films it needs Node 20 or newer, ffmpeg, and Playwright:

```bash
npm i playwright && npx playwright install chromium
```

## Use it

Ask for what you want in your own words.

> Make a 20 second launch film for our invoicing app. It is for freelancers who hate chasing money.

> This video feels AI generated. Tell me why, with times, and fix the worst three seconds.

> Turn our logo into a 4 second ending.

> The menus in our app feel cheap when they open. Make the motion better.

You get a plan first, written as one line from container to container. Then each pour is tested alone. Then you get the film.

## What is inside

| | |
|---|---|
| [`SKILL.md`](skills/eliuds-bottle-of-water/SKILL.md) | The six laws and the way of working, from the idea to the three weakest seconds |
| [`references/water.md`](skills/eliuds-bottle-of-water/references/water.md) | How to pour, split, join, follow and go under water |
| [`references/`](skills/eliuds-bottle-of-water/references) | Short guides, read only when needed: handovers, look, timing, words, products, characters, formats, interfaces, light and lens |
| [`assets/water/`](skills/eliuds-bottle-of-water/assets/water) | The liquid kit and a bare film to start from |
| [`assets/one-drop/`](skills/eliuds-bottle-of-water/assets/one-drop) | The film above, complete |
| [`assets/stage/`](skills/eliuds-bottle-of-water/assets/stage) | A small 3D set with sun, soft shadows and a lens, for films that need a real place. [Sunside](media/sunside.mp4) was made on it |
| [`scripts/seamless.mjs`](skills/eliuds-bottle-of-water/scripts/seamless.mjs) | Finds every moment where the water breaks, in a film or in any video |
| [`scripts/check.mjs`](skills/eliuds-bottle-of-water/scripts/check.mjs) | Reads the words and the handovers for you before you render |
| [`scripts/render.mjs`](skills/eliuds-bottle-of-water/scripts/render.mjs) | Renders with real motion blur: every frame is many quick pictures, averaged |

## Is it seamless?

`seamless.mjs` watches a film 60 frames a second and gives the time of every break:

```
LOOK No cuts and no pops
       1.50 s: the picture jumps
LOOK No stop and start in the middle of a move
       4.27 s: it stops for 0.03 s and starts again. Overlap the two moves
ok   Nothing starts at full speed
ok   Never an empty picture
ok   Never two pictures at once
ok   The water never vanishes: on screen from the first frame to the last
```

It is tested both ways. [`tests/`](tests) holds six small liquid moves that must all pass, and six small films that are wrong on purpose and must all be caught:

```bash
node tests/run.mjs
```

## Good to know

- The agent sees stills and measurements, not playback. Watch the film yourself before you post it.
- A clean outline is not the same as a good idea. The skill makes the agent look at the pictures as well.
- A flat film renders in a few minutes on a small computer. A film on the stage takes much longer without a graphics card.
- It is made for films from code. It does not edit footage or generate video with AI.

## Licence

[MIT](LICENSE). The stage includes [three.js](https://threejs.org), also MIT. The films use Host Grotesk, under the [Open Font License](skills/eliuds-bottle-of-water/assets/one-drop/FONT-LICENSE.txt). No footage or artwork from other films is in this repository.

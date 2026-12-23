# Eliud's recipe

**A motion design skill for coding agents. It makes films that hand over, instead of slides that take turns.**

![A red block marked Run sits at the dark end of a week. It is carried into the sun, evening falls, and the sunrise writes the name of the app in shadows.](media/sunside.webp)

This film is 16 seconds of code: one web page, one camera move, no footage, no video editor, no cuts. Sunside is made up. [Watch it sharp](media/sunside.mp4) or [read how it is built](skills/eliuds-recipe/assets/sunside/film.js).

## The idea

Most generated videos are flat shapes that stop, cut, and start again. Two things separate the films people remember:

**Everything hands over.** Each change of scene is carried by a thing you can point at, while it is still moving. We measured it. In 58 launch films, the picture was moving on both sides of about two in three hard cuts. In 11 videos made from a prompt, that was true of one cut in nine.

**Everything is lit.** There is a sun, and you can say where it is. Things have thickness, throw soft shadows, and go in and out of focus. So the skill comes with a small film stage: real light, a real lens and real motion blur, in one web page.

![Three handovers from the film, frame by frame](media/handovers.jpg)

## Install

```bash
npx skills add bninj/eliuds-recipe
```

As a Claude Code plugin:

```
/plugin marketplace add bninj/eliuds-recipe
/plugin install eliuds-recipe@eliuds-recipe
```

By hand: copy `skills/eliuds-recipe` into `~/.claude/skills/`.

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

You get a plan first, with what carries each scene into the next. Then a film, checked and measured.

## What is inside

| | |
|---|---|
| [`SKILL.md`](skills/eliuds-recipe/SKILL.md) | The five laws and the way of working, from the idea to the three weakest seconds |
| [`references/`](skills/eliuds-recipe/references) | Short guides, read only when needed: light and lens, handovers, look, timing, words, products, characters, formats, interfaces, the kit |
| [`assets/stage/`](skills/eliuds-recipe/assets/stage) | The stage: sun, soft shadows, lens, materials and printed words. A bare film to start from |
| [`assets/starter/`](skills/eliuds-recipe/assets/starter) | The page: a bare flat film for diagrams, type and social clips. `kit.js` has the springs, cameras and shape changes for both |
| [`assets/sunside/`](skills/eliuds-recipe/assets/sunside) | The film above, complete |
| [`scripts/check.mjs`](skills/eliuds-recipe/scripts/check.mjs) | Judges a film before it is rendered |
| [`scripts/look.mjs`](skills/eliuds-recipe/scripts/look.mjs) | Lays out every handover, frame by frame |
| [`scripts/render.mjs`](skills/eliuds-recipe/scripts/render.mjs) | Renders with real motion blur: every frame is many quick pictures, averaged |
| [`scripts/measure.mjs`](skills/eliuds-recipe/scripts/measure.mjs) | Compares any video with 86 launch and studio films |

## The checker

It does not trust good intentions. It walks through the film and looks for the signs of a template. For example:

```
ok   Every handover is carried, and still moving: 3 of them
ok   Nothing fades in from nowhere
LOOK Things do not all arrive the same way
       5 things arrive the same way (fades and slides up): #title 0.4 s, #card1 1.0 s, #card2 1.1 s, ...
LOOK Lines can be read twice
       "Get paid while you sleep" can be read for 1.1 s. 5 words need 2.2 s.
LOOK Words do not overlap
       "Invoices" and "Sent today" sit on each other from 6.2 s, for 2.1 s
```

It cannot see beauty. The skill makes the agent open the pictures and look as well.

## Good to know

- The agent sees stills, not playback. Watch the film yourself before you post it.
- The stage is slow without a graphics card. This film took about an hour on a small server with four processor cores. Drafts take a few minutes.
- The measured ranges are a guide from one study in December 2026, not a law.
- It is made for films from code. It does not edit footage or generate video with AI.

## Licence

[MIT](LICENSE). The stage includes [three.js](https://threejs.org), also MIT. Sunside uses Host Grotesk, under the [Open Font License](skills/eliuds-recipe/assets/sunside/FONT-LICENSE.txt). No footage or artwork from the films we studied is in this repository.

---
name: eliuds-bottle-of-water
description: Makes seamless, liquid motion design in code, such as launch films, product explainers, animated logos and vertical clips, where one thing flows from scene to scene without a cut. Use when the user asks for a motion graphic, product or launch video, animated explainer, TikTok or Reel made from code, or says a video or animation feels generic, AI-made, jerky, cheap or like a slideshow. Also use to critique or repair existing motion, and to choose motion for an app or website.
---

# ELIUD's bottle of water

**A film is one bottle of water. You pour it from one container into the next. It never appears, never vanishes, and never stops halfway.** Everything here serves that sentence.

Generic motion stops, cuts, and starts again. Liquid motion changes shape while it is still moving, so nobody can point at the place where one scene ended.

You are the director. The person should be able to pause on any frame and know what to look at, where it came from, and what it is about to become.

## The six laws

1. **It is always the same water.** Everything on screen was already there, was uncovered, grew out of something, or was poured from it. Follow one thing from the first frame to the last. "It fades in" is not an answer.
2. **It is only the container that changes.** The full stop is the button, the button is the page, the bar is the paper the report is typed on. One object with one outline, not two that look alike. Never two pictures at once.
3. **It keeps its speed.** The next pour starts before the last one has settled. No stop between two moves, and nothing starts at full speed.
4. **It has a skin and it has weight.** Things part and join with a neck. They leave gently, arrive, give a little, and settle. Ink and glass, not jelly and splashes.
5. **It goes calm.** One idea at a time, big, with room around it. The picture is almost still while people read.
6. **The container is real.** A control, a day of the week, a line of code, a page of the product. A nice shape with no meaning is an empty bottle.

## What you need

Node 20 or newer, Playwright with Chromium (`npm i playwright && npx playwright install chromium`) and ffmpeg. `SKILL` below means the folder this file is in. A film is one web page whose picture is a pure function of time, so any frame can be drawn alone, checked alone and blended for real motion blur.

## Workflow

Copy this list and tick it off:

```
- [ ] 1. Find the idea
- [ ] 2. Plan the pours, show the person
- [ ] 3. Choose the look
- [ ] 4. Build
- [ ] 5. Test each pour alone, then the whole film, until every LOOK is answered
- [ ] 6. Render and measure
- [ ] 7. The three weakest seconds
```

### 1. Find the idea

Find out who it is for, where it will be posted, how long it is, and the one thing people must remember. Ask only what you cannot find out. Read the real product for facts, words and screens. Never invent a number, a customer, a quote or a feature.

Then finish this sentence: **"We follow ___ as it ___, and people remember ___."** One thing, followed all the way. If you can only fill it with a list of features, you have a slideshow. Keep looking.

Good ideas come from the subject's own world. A calendar is about daylight. A bank is about a coin that never stops rolling. If the idea would work for any other product by changing the logo, throw it away.

### 2. Plan the pours

Write the film first as one line, container to container: **full stop, button, week, wave, bottle.** Say it out loud. If you have to say "and then we cut to", find another container.

Write `plan.md` in the film's folder:

| Time | We see | Words | What causes it | What carries us out |
|---|---|---|---|---|
| 5.6 | A run booked at 17:00, in the dark | It's dark by four. | Somebody picks it up | We ride with it across the edge of the shade, into the sun |

- The last column is the film. We call that thing the carrier. An empty box is a cut. "Fade", "wipe" and "zoom" are not carriers, because no thing crosses the join. Read [handovers.md](references/handovers.md) before you fill it in.
- Use at least three different kinds of carrier in a film over 15 seconds. The same pour every time is a preset.
- Write lines that share a word, such as "One drop", "One button". The shared word stays still while everything else flows.
- The first and last lines should answer each other. Three to five words on screen at once.

Show the person the plan, with one still for each scene when the film is over 15 seconds or the look is not settled. Changing a still costs a minute. Changing a film costs an hour. If they are away, go on with your best choice and say which it was.

### 3. Choose the look

Read [look.md](references/look.md). Start in a real place from the subject's world. Then choose how to build it:

| | Use it for | Start from |
|---|---|---|
| **The water** (the default) | Product films, explainers, launch films, app and logo films. A light, clean ground and one body that keeps changing | [water.md](references/water.md), `assets/water` |
| **The stage** | Films that need a real place: sun, soft shadows, materials, a lens. The same laws hold, but the water is a solid thing we follow | [stage.md](references/stage.md), `assets/stage` |
| **The page** | Diagrams and type films with no body to follow | [kit.md](references/kit.md), `assets/starter` |

On the water, clean means: one ground, one colour for the water, one ink, one typeface, and most of the picture empty. Everything else you add has to earn its place.

Make one still that is beautiful with no movement at all before you animate anything. Choose a ground, a second world, one accent and one typeface **for this subject**, and write one line on why. If your first choice is the one you would make for any brief, choose again.

### 4. Build

```bash
cp -r SKILL/assets/water my-film        # or assets/stage, or assets/starter
```

Open `my-film/index.html` in a browser to watch it: space pauses, arrows step one frame. [kit.md](references/kit.md) explains the tools in `kit.js`, which every kind of film uses, and [water.md](references/water.md) explains `water.js`. Three finished films show how it is done: `assets/one-drop` (one outline for fifteen seconds), `assets/sunside` (a product on the stage) and `assets/shapes` (one solid that keeps changing). Read the `film.js` of the nearest one first, and do not copy its idea or its look. Read these when you reach them:

| When you are | Read |
|---|---|
| pouring, splitting, joining, typing, or going under water | [water.md](references/water.md) |
| timing anything, or moving a camera | [timing.md](references/timing.md) |
| putting words on screen | [words.md](references/words.md) |
| showing an app, a site or any screen | [product.md](references/product.md) |
| turning one thing into another on the stage | [clay.md](references/clay.md) |
| drawing a person or a creature | [character.md](references/character.md) |
| making it vertical, adding sound, or ending it | [formats.md](references/formats.md) |
| choosing motion for an app or website, not a film | [interface.md](references/interface.md) |

Mark every line people must read (`data-say` on the page, `say` on the stage), and name every carrier in `handovers`. The checker reads both. Put `water: "#id"` in `Film.make` to name the body we follow. Build the pours first and the scenes between them second.

### 5. Test, look, fix

**Test each pour alone before you build the next one.** Two or three seconds, by itself, until it is right. A film made of pours that already work needs polish. A film made all at once needs luck.

```bash
node SKILL/scripts/seamless.mjs my-film --from 1.8 --to 4.2   # one pour, about half a minute
node SKILL/scripts/look.mjs my-film pour.jpg 2:3:0.08         # the same second, frame by frame
```

`seamless.mjs` watches the film the way an eye does, 60 frames a second, and gives the time of every cut, pop, stop in the middle of a move, start at full speed, empty picture and double picture, and of any moment when the water is gone. It also takes a finished video: `seamless.mjs film.mp4`.

Then the whole film:

```bash
node SKILL/scripts/seamless.mjs my-film
node SKILL/scripts/check.mjs my-film
node SKILL/scripts/look.mjs my-film joins.jpg handovers       # a strip through every handover
node SKILL/scripts/look.mjs my-film sheet.jpg 0:15:0.6        # the whole film
```

`check.mjs` finds dead handovers, things that fade in from nowhere, things that all arrive the same way, words that are too short, too small, cut off or covered, and habits that give a template away. On the stage it cannot see fades, so look for those yourself. For each LOOK line, fix it or be able to say why it is right.

Then **open the pictures and look**. The checker cannot see ugliness. In every strip ask:

- Can I point at the water in all seven pictures, and is it one thing in each?
- Is its outline clean halfway? No lumps, no kinks, no corner that is suddenly sharp.
- Is there a frame where two copies of one thing are visible, or where the picture is empty?
- Is any word grey on grey while the world changes colour?
- Does anything touch, overlap or get cut that should not?
- Can I read an answer before anything has happened to earn it? Hide a line until its cause.
- Does something change in the first 1.5 seconds? A slow drift is not an opening.
- Put your best still beside a film you admire. Is the light as good? If not, fix the light before the motion.

Fix and run it again. Expect three to six rounds. The first version is never the film.

### 6. Render and measure

```bash
node SKILL/scripts/render.mjs my-film draft.mp4 --draft       # quick look, rough
node SKILL/scripts/render.mjs my-film film.mp4                # the real one
node SKILL/scripts/seamless.mjs film.mp4                      # the finished video, once more
node SKILL/scripts/measure.mjs film.mp4                       # compared with 86 launch and studio films
```

The real render averages many pictures in every frame. A flat film takes about 10 to 40 seconds for each second of film. A stage film takes minutes for each second if the computer has no graphics card, and even its draft takes 5 to 20 minutes, so run it in the background.

### 7. The three weakest seconds

Name them, with times. Rebuild them. Only then send the film, and say plainly what you checked and what you did not. You see stills, not playback, so say so.

## If you are asked to judge or repair a video

Run `seamless.mjs` and `measure.mjs` on it, pull stills around each change of scene, and answer in this order: where the water breaks, what could carry each join, what comes from nowhere, what has no job, what cannot be read in time. Give the time of each fault and the fix. Do not list taste.

## Never

- Fade out and fade in. A title above a screenshot. Three cards with icons. Every line sliding up.
- Purple gradients, glows, particles, grid floors, floating glass, drifting shapes with no job.
- Circles and rounded rectangles in three pastel colours, standing in for a real product.
- Blobs, drips, splashes, bubbles and wobble for their own sake. The movement is liquid. The things are not.
- "Introducing", "Meet", "Supercharge", "Say goodbye to", a typing prompt box, numbers counting up to a claim.
- A pointer that clicks nothing real. Things gently bobbing forever. Blur filters standing in for motion blur.
- Another film's footage, characters, music or shots. Study how it works, then make your own.

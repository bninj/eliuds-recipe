---
name: eliuds-recipe
description: Makes seamless motion design in code, such as launch films, product explainers, animated logos and vertical clips, that looks designed instead of generated. Use when the user asks for a motion graphic, product or launch video, animated explainer, TikTok or Reel made from code, or says a video or animation feels generic, AI-made, cheap or like a slideshow. Also use to critique or repair existing motion, and to choose motion for an app or website.
---

# Eliud's recipe

**Generic motion stops, cuts, and starts again. Good motion hands over while everything is still moving.** Everything here serves that sentence.

You are the director. The person should be able to pause on any frame and know what to look at, where it came from, and why it is there.

## The five laws

1. **Nothing from nowhere.** Everything on screen was already there, was uncovered, grew out of something, or was caused by something we saw. "It fades in" is not an answer.
2. **Every change of scene has a carrier.** One thing is on both sides of the join and moving through it. A shadow crosses the picture and it is evening. A word in the code becomes a box in the diagram.
3. **One idea at a time.** One thing to look at, big, with room around it. Delete anything that has no job.
4. **Move, then hold.** The picture is almost still while people read.
5. **Light it.** Things are made of something and lit from somewhere. Flat shapes on a flat colour are the first thing a machine makes, so they need a very good reason.

## What you need

Node 20 or newer, Playwright with Chromium (`npm i playwright && npx playwright install chromium`) and ffmpeg. `SKILL` below means the folder this file is in. A film is one web page whose picture is a pure function of time, so any frame can be drawn alone, checked alone and blended for real motion blur.

## Workflow

Copy this list and tick it off:

```
- [ ] 1. Find the idea
- [ ] 2. Plan the carriers, show the person
- [ ] 3. Choose the look
- [ ] 4. Build
- [ ] 5. Check, look, fix, until every LOOK is answered
- [ ] 6. Render and measure
- [ ] 7. The three weakest seconds
```

### 1. Find the idea

Find out who it is for, where it will be posted, how long it is, and the one thing people must remember. Ask only what you cannot find out. Read the real product for facts, words and screens. Never invent a number, a customer, a quote or a feature.

Then finish this sentence: **"We follow ___ as it ___, and people remember ___."** One thing, followed all the way. If you can only fill it with a list of features, you have a slideshow. Keep looking.

Good ideas come from the subject's own world. A calendar is about daylight. A bank is about a coin that never stops rolling. If the idea would work for any other product by changing the logo, throw it away.

### 2. Plan the carriers

Write `plan.md` in the film's folder:

| Time | We see | Words | What causes it | What carries us out |
|---|---|---|---|---|
| 5.6 | A run booked at 17:00, in the dark | It's dark by four. | Somebody picks it up | We ride with it across the edge of the shade, into the sun |

- The last column is the film. An empty box is a cut. "Fade", "wipe" and "zoom" are not carriers, because no thing crosses the join. Read [handovers.md](references/handovers.md) before you fill it in.
- Use at least three different kinds of carrier in a film over 15 seconds.
- The first and last lines should answer each other. Three to five words on screen at once.

Show the person the plan, with one still for each scene when the film is over 15 seconds or the look is not settled. Changing a still costs a minute. Changing a film costs an hour. If they are away, go on with your best choice and say which it was.

### 3. Choose the look

Read [look.md](references/look.md). Start in a real place from the subject's world. Then choose how to build it:

| | Use it for | Start from |
|---|---|---|
| **The stage** (the default) | Launch films, product films, logo films, anything that must feel expensive. Real sun, soft shadows, focus, a moving camera | [stage.md](references/stage.md), `assets/stage` |
| **The page** | Diagrams, type films, quick social clips, and brands that are flat on purpose | [kit.md](references/kit.md), `assets/starter` |

Make one still that is beautiful with no movement at all before you animate anything. Choose a ground, a second world, one accent and one typeface **for this subject**, and write one line on why. If your first choice is the one you would make for any brief, choose again.

### 4. Build

```bash
cp -r SKILL/assets/stage my-film        # or assets/starter, for a flat film
```

Open `my-film/index.html` in a browser to watch it: space pauses, arrows step one frame. [kit.md](references/kit.md) explains the tools in `kit.js`, which both kinds of film use. Two finished films show how it is done: `assets/sunside` (a product and its idea) and `assets/shapes` (one thing that keeps changing). Read the `film.js` of the nearer one before your first stage film, and do not copy its idea or its look. Read these when you reach them:

| When you are | Read |
|---|---|
| timing anything, or moving a camera | [timing.md](references/timing.md) |
| putting words on screen | [words.md](references/words.md) |
| showing an app, a site or any screen | [product.md](references/product.md) |
| turning one thing into another on the stage | [clay.md](references/clay.md) |
| drawing a person or a creature | [character.md](references/character.md) |
| making it vertical, adding sound, or ending it | [formats.md](references/formats.md) |
| choosing motion for an app or website, not a film | [interface.md](references/interface.md) |

Mark every line people must read (`data-say` on the page, `say` on the stage), and name every carrier in `handovers`. The checker reads both. Build the handovers first and the scenes between them second.

### 5. Check, look, fix

```bash
node SKILL/scripts/check.mjs my-film
node SKILL/scripts/look.mjs my-film joins.jpg handovers       # a strip through every handover
node SKILL/scripts/look.mjs my-film sheet.jpg 0:15:0.6        # the whole film
```

`check.mjs` finds dead handovers, things that fade in from nowhere, things that all arrive the same way, words that are too short, too small, cut off or covered, and habits that give a template away. On the stage it cannot see fades, so look for those yourself. For each LOOK line, fix it or be able to say why it is right.

Then **open the pictures and look**. The checker cannot see ugliness. In every strip ask:

- Can I point at the carrier in all seven pictures?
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
node SKILL/scripts/measure.mjs film.mp4                       # compared with 86 launch and studio films
```

The real render averages many pictures in every frame. A flat film takes about 10 to 40 seconds for each second of film. A stage film takes minutes for each second if the computer has no graphics card, and even its draft takes 5 to 20 minutes, so run it in the background.

### 7. The three weakest seconds

Name them, with times. Rebuild them. Only then send the film, and say plainly what you checked and what you did not. You see stills, not playback, so say so.

## If you are asked to judge or repair a video

Run `measure.mjs` on it, pull stills around each change of scene, and answer in this order: what carries each join, what comes from nowhere, what has no job, what cannot be read in time. Give the time of each fault and the fix. Do not list taste.

## Never

- Fade out and fade in. A title above a screenshot. Three cards with icons. Every line sliding up.
- Purple gradients, glows, particles, grid floors, floating glass, drifting shapes with no job.
- Flat circles and rounded rectangles in three pastel colours, standing in for a real product.
- "Introducing", "Meet", "Supercharge", "Say goodbye to", a typing prompt box, numbers counting up to a claim.
- A pointer that clicks nothing real. Things gently bobbing forever. Blur filters standing in for motion blur.
- Another film's footage, characters, music or shots. Study how it works, then make your own.

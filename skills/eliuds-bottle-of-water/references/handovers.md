# Handovers

How one scene becomes the next. This is the part that decides whether a film looks designed.

## Contents
- The test
- Carriers that work
- The strongest one for software
- The world changes too
- Building one
- Faults and fixes

## The test

Freeze the film a tenth of a second before and after the join. **Point at the thing that is in both pictures.** It must be the same object, not two that look alike, and it must be moving in both. If you cannot point at it, there is no handover.

## Carriers that work

| Carrier | How it goes | Good for |
|---|---|---|
| Poured | One body changes its container: a dot, a button, a card, a page. It splits into seven days and runs together again. See [water.md](water.md). | Almost everything |
| A part becomes the whole | A button, a cell or a letter grows until it is the next place. What is inside shows only once it is big. | Opening a feature |
| The whole becomes a part | The camera pulls back, and the full picture was one card on a wall, one window in a street. | Scale, endings |
| Thrown | A thing leaves one scene at speed and lands in the next. The landing sets the next scene off. | Energy, cause and effect |
| Becomes | One shape turns into another with the same job. A ring that counts down is the rim of a cup. | Clever links |
| Covers | Something passes close to us and fills the picture. When it opens, we are elsewhere. | A complete change of world |
| Uncovers | A thing moves away, and the next was behind it all along. | Reveals |
| One line | A single line draws the ground, rises into a chart, underlines a word, and signs the name. | Calm explainers |
| Followed | The camera goes with someone or something from one place to the next. | Stories |
| A word stays | Most of the sentence stays where it is. One word changes, and the picture changes with it. | Comparing, before and after |

Mix them. The same carrier three times in a row is a transition preset.

## The strongest one for software

**The next screen grows out of a thing inside the last one.** The highlighted line in a brief flies off and is the first bar of the plan. The word "Start" in the terminal is the Start shape of the flowchart. A box in the flowchart opens into the code that runs it. It explains how the product fits together while it moves, which no cut can do.

Look for it in the real product: what does a click, a row, a word or a number lead to? That link is your carrier.

## The world changes too

Let the ground, the light and the colours change with the carrier: day for paper work, night for code, a customer's own colour for their page. Do it **while** the camera moves, over 0.6 to 0.9 s. Not before, and not after.

## Building one

1. One element all the way through. Never fade between two copies. If you must swap one drawing for a sharper one, do it while it is moving fast, and compare the frames on each side.
2. Find both boxes: where it sits in the old scene, and where it sits in the new one. Use `become(a, b, p)`. It shrinks first, travels, and grows at the end.
3. Empty the old place at once. A lifted word that is still in its sentence, even for three frames, looks like a ghost.
4. Let the camera leave with the thing, a few frames later, and arrive after it.
5. Something in the new place reacts when it lands: water, a neighbour, the words. Use `knock`.
6. Declare it, so that the checker can follow it: `{ at: 2.7, carrier: "#button", how: "the start button opens into the map" }`. `at` is the middle of the move. Add `secs` if it takes much more than a second, so that `look.mjs` shows all of it.

## Faults and fixes

| You see | It is | Do this |
|---|---|---|
| A blob halfway | Many boxes change size and place together | Shrink first, travel second. Start each 0.03 to 0.07 s after the last |
| An empty picture between scenes | The new scene starts too late | Start it when the old one is 30 to 50% gone |
| Two of the same thing | A crossfade between copies | One element, or swap in a single frame at top speed |
| Tiny contents inside a shape we are about to enter | It shows early | Hide the inside until the shape fills a third of the picture |
| It stops, then goes | Two moves, one after the other | Overlap them. The second begins before the first settles |
| The join works but feels like a trick | The carrier has no meaning | Choose the thing the story is about |

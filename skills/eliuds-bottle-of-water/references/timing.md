# Timing

## Contents
- Numbers to start from
- Which ease
- Overlap
- Camera
- Reading time
- Rhythm

## Numbers to start from

| Move | Seconds |
|---|---|
| A press, a tick, a switch | 0.10 to 0.18 |
| A thing arriving | 0.35 to 0.6 |
| A thing leaving | half of its arrival |
| A handover | 0.8 to 1.2 |
| A camera move | 0.9 to 1.4 |
| The world changing colour | 0.6 to 0.9 |
| Items in a list, one after another | 0.03 to 0.07 apart |
| A hold while people read | see below |
| The last picture | 1.5 to 3, completely still (on the stage, a creep of 1 to 3%) |

## Which ease

| What is moving | Use | Why |
|---|---|---|
| A camera, a thing in flight | `ease.travel` | Fastest at 44% of the way, then a long settle. In template films moves are fastest at about 27%, which feels like being shoved |
| Anything poured from one shape into another | `Water.body`, or `Water.flow(t, secs, bounce)` | It leaves gently and its speed carries over into the next pour |
| A thing that lands | `spring(t, 3, 0.75)` | Weight |
| A thing leaving | `ease.leave` | It speeds up. Nothing slows down on its way out |
| Colour and light | `ease.soft` | No weight |
| A neighbour of a landing | `knock(t, 3, 9)` | It is hit, and it settles |
| A value with many stops | `curve([[t, v], ...])` | No sudden change of speed |

Do not put the same spring on everything. Heavy things are slow and do not bounce. Small things are quick and may.

## Overlap

Start the next move when the last is 30 to 50% done. Before a big move, a small one the other way: the tile sinks 14 px and then flies. After a landing, things nearby answer 0.03 s later for each step away.

## Camera

- One world, one camera, no cuts. Put the scenes a picture or more apart and travel.
- Most of a push happens in three or four frames. Then it settles for a second.
- A slow drift of about 0.8% a second while it holds keeps the picture alive. More than 2.5% is restless.
- Zoom in log space (`camera` does this), or it rushes at one end.
- The camera moves because something moved. Never on its own.

## Reading time

0.3 s for each word plus 0.7, and never less than 1.5 s, counted from when the last letter is solid. Then read it aloud twice at a normal speed. If you cannot, hold longer. If the film gets too long, cut words, not time.

## Rhythm

Three or four calm beats, then one big one: a pull-back, a flood of colour, a thing filling the picture. About one second in ten should be a big moment, when more than half of the picture changes within a quarter of a second. A slow flood is calm, not big. If everything is big, nothing is.

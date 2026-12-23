# Motion in an app or website

People see a film once. They see an interface a hundred times a day. The laws are the same, and the amounts are much smaller.

- **What you opened grows from what you clicked**, in 0.2 to 0.3 s, and goes back there when it closes. What arrives by itself only fades.
- **The more often it happens, the less it moves.** Keyboard actions and typing: nothing at all. Hovers and small switches: under 0.15 s. A rare, big change may take its time.
- **A big change may be a moment.** Finishing a course or switching accounts can fill the screen and show what is really happening. Start it only after the server has said yes. Failures come back at once, with no show.
- **Nothing pulses, sparkles or bounces without a reason.** A thing that moves by itself is asking for attention. Be sure that it deserves it.
- Presses answer in the first frame: scale to 0.97, not a ripple.
- Anything a person can interrupt must turn round from where it is. Use springs or transitions, not fixed keyframes.
- Move `transform` and `opacity` only. Reserve the space first, so that nothing jumps.
- **Always respect reduced motion.** With `prefers-reduced-motion`, keep the fades and drop the travel. Nothing may be lost.
- Loading: show the shape of what is coming within 0.1 s. If it takes less than 0.3 s, show nothing.

Check it on a slow phone, with the system text size at its largest, and with one hand.

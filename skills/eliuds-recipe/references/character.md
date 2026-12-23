# Characters

Swapping between poses looks like a puppet. Move the body the way a body moves.

- **Feet first.** Plan each footstep: where, and when. A foot on the ground never slides. The body follows from the feet.
- **The hip** travels smoothly between the feet, only as high as a straight leg allows. The bounce of a walk then comes by itself.
- **Limbs keep their length in every frame.** Lower the hip until both legs reach. If a hand cannot reach, step closer. A stretched limb looks like a dislocated joint, and people see it at once.
- **Everything else is late.** The lean follows the speed, the head follows the body, the hands follow last. Give each its own spring. Run the springs once at the start in small steps, store the result, and read from it in `draw(t)`, so that any frame can still be drawn alone.
- **Arms swing against the legs** only while walking. Standing still: breathing, blinking, and looking at what matters.
- **Hands really touch.** Pin the hand to the exact point for the moment of contact. The thing moves because the hand moves.
- **Reach with the whole body.** Bend the knees, lean, then reach.
- Leave a thin gap in the ground colour around the figure, so that its lines never tangle with what is behind. Check it against dark things that pass behind it.
- Match the character's first drawing exactly: head, line weight, face, proportions. Ask for it.
- A character needs a job in the film. If it only stands beside the words and waves, take it out.

Before rendering, step through every frame and print the longest each limb gets (more than 1% over its length is a fault) and the biggest sudden change of speed at the head, hip, hands and feet. Each one should be a landing. If it is not, it is a bug.

# Showing a product

## Contents
- Real or simplified
- Capturing the real thing
- A screen is never a still picture
- Going close
- Pointers and clicks

## Real or simplified

**To explain, simplify.** Look at the real screen, choose the one to three things that matter, and draw those big. Drop the menus, side bars and small print. Keep the real words, names and order, so that it is still true. Use the same few blocks all through: five tasks become five bars, then five lines of code, then five buttons.

**To launch or to prove, show the real thing**, cropped to the part that matters.

**If you were given no screens**, ask for them. If nobody can answer, do not make up an interface. Show the one thing the product gives its user, true to the brief, as a real object in the scene: the booked time, the finished invoice, the answer. In your reply, say that no real screen is in the film.

## Capturing the real thing

1. Run the product with demo data. Never a real person's.
2. Use Playwright to put it in each state you need, and screenshot the element at `deviceScaleFactor: 3` or 4, so that it stays sharp in close-ups. Save as WebP at quality 90.
3. In the same script, save where things are: `getBoundingClientRect()` of the button, the row, the word, measured from the window's corner. The film needs them for handovers and clicks.
4. Keep the script. The product will change, and you will film it again.
5. Turn off the product's own animation first: `*{animation:none!important;transition:none!important}`.
6. Show only states a real user can reach.

## A screen is never a still picture

Film each state, then build the change from its parts. Bars appear in order. Lines of writing arrive one by one. A caret blinks. A clock counts. One thing at a time, each caused by the last.

To grow a list or a chart from one full screenshot, lay the finished picture on top of the empty one and open it with `clip-path: inset()`, one part after another.

## Going close

Show the whole window with room around it for a moment, so that people know where they are. Then push until one line fills the picture. Words in the window that people must read should be at least 28 px high in the final picture. If they are not, go closer or leave them out.

## Pointers and clicks

A pointer is fine when it does a real click on a real button. It travels on `ease.travel`, slows before the target, presses for 0.1 s, and the thing answers in the next frame. No rings, no ripples. When it has no more work, it leaves.

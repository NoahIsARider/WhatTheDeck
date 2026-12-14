Rival portraits now share one on-screen height and nothing is cropped.

**Fixed**

- every rival is drawn from its own source aspect at a common 180px height with the feet on the table line, instead of a hardcoded per-boss width against a fixed height with a cropping fit, which cut the top of the head on the wide frames and pushed the figure down into the hand row
- the rival's speech bubble used to sit permanently over his head; it is now a tooltip on hover or keyboard focus, and the portrait itself is focusable and labelled
- the boss select poster uses the same rule, so no portrait is cropped there either
- all seven room screenshots in the README are re-shot

**Checks**

`node tests.js` → 26 checks passed. `node scripts/harness.mjs` → 164 atlas entries over 33 sheets, all rects inside their sheets.

**Known gaps**

Card pool is roughly half the design sheet, the card-removal screen is still plain text, the result screen does not report damage or turn counts, and the build has not had a full human playtest. See TODO.md.

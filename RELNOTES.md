Every battle room is now composited from layers cut out of its own concept sheet.

**What changed**

- five rooms (wrestler, witch, scientist, outpost, warden) ship three separate plates: the room with no table and no character, the rival alone with the torso running past the bottom edge, and the table alone keyed out of a flat backdrop. Draw order is background, rival, table, player, cards, so the table's own curved silhouette hides the rival's waist — no masks, no straight cuts, no floating busts
- hands are generated fully inside the frame on every rival
- the factory room gets a background plate and a table plate, and keeps its original Experiment portrait, shrunk and raised so the table no longer swallows him
- the default duel's dog and rabbit are smaller and seated lower, and the DECK/BIN plate is straight and out of the cards' way
- every screenshot in the README is re-taken; the hero image is now the dog-and-rabbit duel

**Checks**

`node tests.js` → 28 checks passed. `node scripts/harness.mjs` → 232 atlas entries over 55 sheets, all rects inside their sheets.

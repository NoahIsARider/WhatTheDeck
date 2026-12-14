Demo build. A complete, playable run from the main menu to the final rival. The paid version will add the rest of the card pool and more content on top of this build.

**In this build**

- eight rooms, each with its own art, table and themed card spread, one per rival
- 118 cards, deck building, collection browser with filters
- seven-page opening comic on torn paper plates
- five Reality Breaker mini-games plus 35 themed challenges, every one implemented
- options with save export and import

**What changed in this pass**

- five battle rooms are composited from three plates cut out of their own concept sheets: the room with no table and no character, the rival alone with the torso running past the frame, and the table alone on transparency. The table's own silhouette hides the rival's waist, so there are no masks, straight cuts or floating busts
- the factory keeps its original Experiment portrait, shrunk and raised, on a new background plate and a lower steel table
- the default duel's dog and rabbit are smaller, and the dog and rabbit are drawn in front of the boss select panel
- comic captions sit on generated white torn paper with ink smudges and cracks

**Downloads**

- `WhatTheDeck-1.0.0-portable.exe` — Windows, single file, double-click, nothing to install
- `WhatTheDeck-v1.0.0-demo.zip` — the same build as a plain web folder (`python -m http.server 8099`)

**Run it (web build)**

```sh
python -m http.server 8099
# open http://127.0.0.1:8099/
```

**Checks**

`node tests.js` -> 28 checks passed. `node scripts/harness.mjs` -> 232 atlas entries over 55 sheets, all rects inside their sheets.

**Not in this build**

The card pool is roughly half the design sheet, the card-removal screen is still plain text, the result screen does not report damage or turn counts, and the build has not had a full human playtest. See TODO.md.

The demo build, now with the Cold War DLC. A complete, playable run from the main menu through all eight base rooms and the four DLC stations to the ending.

**New in this build**

- Cold War DLC: four rooms (Dead Air FM, Station Polar, Midnight Video, The Black Vault), four rivals, twenty cards in their own cold palette, and a hub that unlocks them in order
- the Cold War rooms are drawn as wall + desk plates, and the desk now composites in front of the rival, so the table's own rim cuts him off instead of a straight sprite edge sitting on the felt
- Capt. Riegel sits lower in the vault; Mr. Tracking is pushed left and scaled so his cell edge stays off frame
- the opening comic is published as the repo's GitHub Pages site: https://noahisarider.github.io/WhatTheDeck/
- the zine's crimson sky is painted into a canvas at load: posterised fBm clouds, noise-driven hatching, halftone that varies per cell, scratches, spatter and grain

**Downloads**

- `WhatTheDeck-ColdWar-1.1.0-portable.exe` — Windows, single file, double-click, nothing to install
- `WhatTheDeck-v1.1.0.zip` — the same build as a plain web folder (`python -m http.server 8099`)

**Checks**

`node tests.js` -> 28 checks passed. `node coldwar-tests.js` -> all seeded paths passed.

**Not in this build**

The card-removal screen is still plain text, the result screen does not report damage or turn counts, and the build has not had a full human playtest. See TODO.md.

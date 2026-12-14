Screenshot pass. Nothing about the rules changed; this release fixes the art that the previous build shipped without.

**Since v0.9.0**

- YOU LOSE, DRAW and OFF THE AIR hand-lettered banners, so no result or quit panel falls back to system text
- every screen in the README re-shot from the current build; the old shots still showed the card cost badge hidden behind the name plate, which was already fixed in code
- atlas now 164 entries over 33 sheets, all rects verified inside their sheets

**Run it**

```sh
python -m http.server 8099
# open http://127.0.0.1:8099/
```

The zip contains the whole game, art included. No build step, no dependencies.

**Checks**

`node tests.js` → 26 checks passed. `node scripts/harness.mjs` → atlas, asset and TODO integrity.

**Known gaps**

Card pool is roughly half the design sheet, the card-removal screen is still plain text, the result screen does not report damage or turn counts, and the build has not had a full human playtest. See TODO.md.

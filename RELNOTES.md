A browser card duel: eight themed rooms, 118 cards and five Reality Breaker mini-games. Plain HTML/CSS/JS, no build step, no dependencies.

**Included**

- Eight rooms, each with its own art, table and themed card spread, one per rival
- 118 cards, deck building, collection browser with filters
- Five Reality Breaker mini-games: match-three, dice, rhythm, pawn duel, negotiation
- Seven-page opening comic, per-room props and themed hands
- Options with save export/import, configurable end-turn key

**Run it**

```sh
python -m http.server 8099
# open http://127.0.0.1:8099/
```

The zip contains the whole game, art included.

**Checks**

`node tests.js` → 26 checks passed. `node scripts/harness.mjs` → 164 atlas entries over 33 sheets, all rects inside their sheets.

**Known gaps**

Card pool is roughly half the size of the design sheet, the card-removal screen is still plain text, the result screen does not report damage or turn counts, and the build has not had a full human playtest. See TODO.md.

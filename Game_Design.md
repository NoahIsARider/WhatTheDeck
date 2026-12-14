# WHAT THE DECK?!

![Concept](Concepts/01_Approved_Battle.png)

## Game design proposal | v0.1

A competitive card game that refuses to remain a card game. Original adult-animation-inspired IP. PC-first, English-only. Proposed for prototype approval; not a finished or tested product.

## The pitch

Build a deck, attack your rival, then rewrite reality when the odds turn against you. A single card can transform the entire match into a dice duel, a match-three puzzle or a ridiculous negotiation. The strategy is choosing when to stop playing the current game.

# 01 / Product vision

## Audience and positioning

For adult indie-game players who enjoy tactical deckbuilding, absurd comedy, camp, queer-friendly characters and unpredictable party games. The creative reference is late-night alternative animation, including the genre-mixing and surreal comedy associated with Adult Swim; no affiliation, licensed characters or copied branding is implied.

## Design pillars

Controlled chaos: every surprise has a readable rule. Genre warfare: changing the game is a strategic action, not a random cutscene. Persistent consequences: choices in one mode matter in the next. Immersive presentation: a physical cartoon world, never a dashboard. Comedy through mechanics: the rules themselves deliver the punchline.

## Product format

Proposed initial release: offline single-player versus AI, plus a short roguelite campaign. Local versus is a stretch goal; online multiplayer is deferred until deterministic simulation is proven. Target 10–20 minutes per match and 45–75 minutes per run. Premium purchase without paid randomized packs is the proposed business model.

## Language requirement

All visible text, cards, menus, tutorials, dialogue, subtitles, errors, accessibility labels, credits and store-facing copy must be in English. Use concise, idiomatic adult comedy; avoid placeholder text and untranslated strings.

# 02 / The normal battle

## Starting state

Each player starts with 30 HP, a 30-card deck and five cards. One opening mulligan is allowed. Maximum two copies per card. Each side has three unit slots; hand limit eight. Starting energy is three, increasing by one each own turn to a cap of six; refill at turn start. First player skips the first draw.

## Turn sequence

Start: refill energy, draw one, resolve start triggers. Main: play units, actions or Reality Breakers; each ready unit can attack once. Units cannot attack on their summon turn unless they have Rush. Attacks target an enemy unit or the rival if no enemy units remain. Unit combat deals simultaneous attack damage. End: resolve end triggers, expire modifiers, pass control.

## Victory and limits

A player loses at zero HP; simultaneous lethal is a draw. Empty deck draws deal escalating fatigue damage starting at one. At 30 full rounds, higher HP wins, equal HP draws. A full round is one turn for each player. These values are provisional balance targets.

## Card anatomy

Cost, title, category, illustration, concise effect, attack and HP for units. Units stay on the table; actions and Reality Breakers enter discard after resolution. No hidden rule changes without an explicit reveal.

# 03 / Reality is a resource

## Switch protocol

A Genre Breaker costs 2–4 energy and consumes the initiating player’s remaining main phase. Save the canonical battle state after paying cost and discarding the card. Reveal the new rules and projected stakes. Both players then participate in a bounded challenge. Resolve its outcome as a validated battle-state delta, restore the table, check lethal and end the initiating turn.

## Continuity

HP, deck order, hand, unit damage, remaining energy and statuses persist. Battle-turn timers pause during challenges. Mode-specific tokens are temporary projections, not duplicated cards. No nested genre switches in the MVP. One full round of global cooldown after a switch prevents lockouts. A counter card can cancel a switch before the challenge starts; its cost is reserved when played.

## Strategic conversion

Each mode uses a capped projection of existing units or resources. For example, total ready attack of six or more grants one reroll in Dice Duel; two surviving units grant one optional shuffle in Match-3. Caps prevent a winning board from automatically winning every mode.

## Example

Dog has 18 HP and a strong board; Rabbit has 12 HP and a weak board. Rabbit spends three energy on Nice Dice, Bro. Dog earns a reroll from board strength, but Rabbit wins the dice contest and deals six damage. Dog returns at 12 HP; Rabbit retains his original units. The battle continues with Dog’s turn.

# 04 / Genre modules: launch set

## Dice Duel | Nice Dice, Bro!

Each side rolls two six-sided dice. Each may keep or reroll one die once; a board bonus grants one additional reroll. Higher final sum deals six damage to the loser; tie deals none. Both choices are locked before reveal. Target 20 seconds.

## Higher or Lower | Trust Me, Bro

Each side predicts whether the next value in a shared seeded 1–13 sequence is higher or lower. Three predictions per side; equal values count as pushes. Most correct predictions wins four damage; tie no damage. Target 25 seconds.

## Match-3 | Match My Balls

Both sides receive identical seeded 6 by 6 boards with five symbol types. Each gets three valid swaps; invalid swaps are free. Each cleared tile earns one point, cascades count, and dead boards reshuffle deterministically. Higher score deals six damage; tie no damage. Target 45 seconds.

## Rock Paper Scissors | Hands Off

Best of three decisive rounds, maximum five total rounds. Choices are committed before reveal. Winner deals four damage. If tied at the cap, no damage. Target 20 seconds.

## Negotiation | Let’s Get Divorced

Each side secretly allocates three tokens across three shared assets: cash, dignity and the couch. Highest allocation claims each asset; ties leave it unclaimed. Most assets wins: draw one and deal three damage. Target 30 seconds.

# 05 / Beyond the launch set

## Expansion modules

Dance or Die: eight-note rhythm duel with untimed accessibility alternative. Suddenly, Chess: small 4 by 4 tactical board, four moves each. The Floor Is Lava: alternating movement across collapsing tiles. Tower of Idiots: turn-based block placement rather than expensive physics simulation.

## More absurd experiments

Tax Season: classify absurd expenses under three fictional tax rules. Corporate Takeover: allocate a tiny budget across three competing markets. Dating Sim: choose dialogue for an adult NPC with disclosed personality clues. Commercial Break: choose a fictional sponsor offer with an explicit trade-off. Wrong Channel: swap to a seeded unlocked challenge.

## Production boundary

These are proposed post-MVP modules, not promises. Each needs a short rules card, deterministic scoring, AI policy, accessible input, outcome cap and automated tests before integration. Avoid full platformers, open worlds or complex real-time simulations until the core game proves fun.

## Why players return

Deck archetypes can specialize in prediction, board conversion, negotiation or disruption. Campaign opponents introduce unusual house rules. Unlocks broaden strategy rather than permanently raising combat stats.

# 06 / Sample card catalogue

## Units

Gym Bro (2): 3/3. Captain Beef (3): 4/4. Beach Daddy (4): 5/6. Bunny Intern (1): 1/2; draw one when defeated. Retired Demon (3): 3/5; heal one at own turn end. These are initial test values, not final balance.

## Actions

Cheap Shot (1): deal two to a unit. First Aid (2): heal four. Bad Advice (1): draw two, discard one. Not Today (2): reserve a counter to cancel the next Genre Breaker before your next turn.

## Genre Breakers

Nice Dice, Bro! (3), Match My Balls (3), Trust Me, Bro (2), Hands Off (2), Let’s Get Divorced (3). Each invokes its named module and ends the initiating main phase.

## Rule Breakers

Opposite Day (3): swap ordinary damage and healing for one full round; fatigue is exempt. Math Is Cancelled (2): unit attack becomes one for one full round. Communism (2): redistribute combined remaining energy evenly, odd point to non-initiator, subject to caps. Inflation (2): actions cost one more for one full round.

## Interface Breakers

Budget Cuts (1): replace art with crude sketches for one round, retain readable stats. Commercial Break (2): choose heal two or draw one and take one damage. Wrong Channel (3): choose one of two seeded unlocked modules. Interface effects must never obscure required controls.

# 07 / Art direction: non-negotiable

## Approved visual anchor

The supplied battle image is the primary visual authority. Preserve its physical tabletop, orange muscular dog, dry white rabbit, CRT television, purple and dusty pink palette, dirty cream card stock and thick irregular outlines. Do not replace it with a clean digital card dashboard.

## Drawing language

Rough hand-inked 2D adult animation: imperfect silhouettes, uneven line weight, exaggerated anatomy, awkward expressions, limited flat shadows and restrained photocopy grain. Characters should look like flawed adults, not polished mascots. Camp and muscular male imagery are welcome; avoid explicit content in the base game.

## Composition and palette

Use the table as the interaction surface. Reserve the upper corners for HP, the center for active play and the lower edge for hand cards. Suggested colors: charcoal #201820, plum #51344F, dusty pink #D76C91, warm cream #E9C39D, ochre #E5A34E. Keep functional text high contrast.

## Asset pipeline

Generate or commission original background plates, transparent character poses, card illustrations, frames, props and transition overlays. Separate static art from live text and hitboxes. Use 2–4 pose swaps, simple sprite motion and limited frame loops rather than full animation. No programmatically drawn decorative art; engine controls and text are permitted for functionality.

## Quality gate

Every screen must feel like the same late-night cartoon episode. No generic rounded SaaS panels, gradients, stock icons, excessive grain over text, or poster-like explanatory layouts inside the actual game.

# 08 / Interaction and screen studies

![Concept](Concepts/02_Interaction_Study.png)

## Battle interaction

Click or drag cards, highlight valid targets, show a readable hover preview and confirm expensive switches. Keep End Turn in a fixed location. The CRT displays current rules and character reactions rather than a permanent title. Concept-board numbers and text are illustrative; the written rules take precedence.

# 09 / Alternate game screens

![Concept](Concepts/03_Mode_and_Card_Study.png)

## Mode transition and results

A torn-paper title card announces the new genre, then the table physically transforms. Preserve HP and character anchors. The result screen shows the exact damage or resource delta before returning to the table. Commercial breaks use original fictional advertisements, never external ads.

# 10 / Collection and deck construction

![Concept](Concepts/04_Additional_Screens.png)

## Screen family

Collection uses a physical binder or CRT catalogue; deck construction uses a tabletop card tray with count, filters and legality checks. Genre selection uses large cards with clear stakes. Dice and match-three occupy the central play area. These are concept thumbnails, not final production-ready screens; rebuild each as an independent 16:9 scene.

# 11 / Progression, UX and sound

## Campaign

A run comprises five rival encounters, with a choice of one of three cards after each victory, optional card removal after encounter two, and a final boss with a disclosed special rule. Start each encounter at full HP; deck changes persist across the run. Unlock new starter decks through achievements. No paid power.

## Opponents

The Dog: aggressive units and dice. The Rabbit: counters and rule manipulation. The Producer: commercial interruptions. The Accountant: resource redistribution. The Final Boss: rotates disclosed house rules each round. Characters are original, with distinct silhouettes and short reaction lines.

## Accessibility

Mouse and keyboard parity; remappable controls; scalable text; symbols as well as colors; reduced motion and flashing options; no mandatory audio cues; untimed mode for timed challenges. Pause offline play and save between encounters. Keep core controls stable even during interface jokes.

## Sound

Original low-fi cable-TV jingles, tape clicks, hand-drawn impact sounds and deadpan voice barks. Each genre has a brief musical sting, not an entirely new soundtrack. Separate music, effects and voice volume. No unlicensed samples.

# 12 / Technical design

## Architecture

Proposed Godot 4, 2D, desktop at 1920×1080 reference resolution with responsive safe areas. MatchState is the sole authority for HP, decks, hands, units, energy, modifiers, phase and RNG state. Card definitions are data resources with stable IDs, costs, targets and effect identifiers. UI observes state and submits commands; it never directly mutates combat values.

## Module contract

Each challenge implements enter(snapshot, seed), legal_actions(), apply(action), is_complete(), result() and exit(). Result returns bounded damage, healing, draws or approved modifiers. Validate all deltas before committing. State machine: Battle → SwitchReveal → Challenge → Resolve → Battle or MatchEnd. Store snapshots and action logs for replay and debugging.

## AI

Start with heuristic card valuation, lethal detection and mode-specific policies. AI sees only public state and its own hand. Use seeded decisions for reproducibility. Difficulty changes planning depth, not hidden information or manipulated dice.

## Failure handling

If a module fails to initialize, roll back the transaction including cost and discard. If interrupted, resume from the saved seed and action log. Cap trigger chains at 64 events; abort invalid transactions with an English error. No real OS changes, fake system dialogs outside the game, or external network dependency.

# 13 / Production and approval

## Vertical slice | proposed scope

One room, Dog and Rabbit, 24 unique cards, normal combat, Dice Duel, Match-3 and one rule modifier. One playable AI match, tutorial, settings and results. Expand to 60 unique cards and five genre modules only after the slice is validated.

## Indicative schedule

Weeks 1–2: combat simulator and card data. Weeks 3–4: two modules and state conversion. Weeks 5–6: approved art pipeline, UI, sound and AI. Weeks 7–8: tutorial, accessibility, QA and internal playtest. This is a planning assumption for a small experienced team, not a committed estimate; staffing and budget require approval.

## Acceptance tests

Deterministic replay produces identical state hashes; mode transitions preserve all non-targeted state; no negative energy, duplicated cards or illegal targets; simultaneous lethal resolves correctly; every challenge terminates; keyboard-only completion; readable English at 1280×720; reduced-motion setting respected. Test 1,000 seeded simulated matches before external playtest.

## Playtest gates

Proposed targets: at least 80% of 15–20 testers understand the first switch without assistance; median match 10–20 minutes; at least 70% choose a rematch. Collect perceived fairness, clarity and enjoyment by mode. These are success criteria, not measured results.

## Decision requested

Approve a bounded vertical slice, art direction and prototype staffing. Validate title availability, content rating, commercial art rights and market positioning before public release. No implementation, external market validation or independent reviewer sign-off has yet occurred.
## Rights and reuse

禁止抄袭。未经权利人事先书面授权，禁止将本项目或其中的素材、代码及其他内容用于商业用途或盈利。详见 [权利声明](RIGHTS.md)。

All rights reserved. Plagiarism and unauthorized commercial use or monetization are prohibited. See [Rights notice](RIGHTS.md).

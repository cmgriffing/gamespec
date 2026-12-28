# Card Battler (`card-battler`)

- **Family:** Puzzle, Card, Dice & Board (`puzzle-card-dice-board`)
- **Roles:** `primary`, `mini-game`
- **Example Games:** Inscryption, Marvel Snap, Gwent
- **Pairs Well With:** `deckbuilder`, `roguelike-roguelite`, `turn-based-rpg`, `visual-novel`
- **Suggested Mini-Games:** `dice-slot-engine`, `haggling-shop`, `crafting-forging`
- **Schema:** `schemas/genres/card-battler.schema.json`

## Stage 1: Core Loop Questions

Define the battlefield geometry, tempo economy, and resolution rule before authoring cards:

1. **What is the battlefield layout (`boardLayout`)?**
   - `fixed-lanes` — Discrete opposing slots (e.g., 4 columns where units strike directly across, Inscryption style).
   - `free-battlefield-row` — Open side-by-side unit row without strict lane pairing (Hearthstone style).
   - `frontline-backline-rows` — Separate melee/ranged or vanguard/support rows (Gwent style).
   - `multi-location-zones` — 3–4 contested arenas each with unique location modifiers (Marvel Snap style).
   - `grid-tactical-board` — 2D board where summoned units also move and flank.
2. **How do players pay for card tempo (`costCurveModel`)?**
   - `escalating-mana-per-turn` — Gain +1 max mana each turn up to a cap.
   - `sacrifice-blood-or-bones` — Sacrifice deployed fodder units or death tokens to play stronger creatures.
   - `resource-cards-in-deck` — Play dedicated land/energy cards from hand to expand resource capacity.
   - `shared-pool-draft` — Both players pay from or tug a shared momentum/memory gauge.
   - `zero-cost-one-card-per-turn` — No mana bar; pacing comes from 1 play per turn and round-pass economy (Gwent style).
3. **How does combat resolve (`combatResolution`)?**
   - `manual-target-attackers` — Player drags/clicks each ready unit to choose targets or go face.
   - `auto-lane-clash` — Pressing End Turn resolves lanes left-to-right automatically.
   - `simultaneous-reveal-and-resolve` — Both sides lock plays secretly, then reveal and trigger effects in priority order.
   - `pass-and-round-power-sum` — Units accumulate zone power rather than trading HP; round ends when both players pass.
4. **How is a match won (`winCondition`)?**
   - `reduce-leader-hp-to-zero` — Drop opponent health bar to 0.
   - `tip-damage-scale` — Tug-of-war balance scale; pushing excess damage to `+5` wins immediately (Inscryption style).
   - `win-majority-of-locations` — Hold higher power in at least 2 of 3 contested zones at final turn.
   - `best-of-three-rounds` — Win two rounds by out-scoring opponent while managing hand conservation across rounds.
   - `mill-opponent-deck` — Force opponent to run out of cards or board resources.

## Stage 2: Tuning & Feel Knobs

- **`laneCount`** (`integer`, `1..7`, default `4`): `3` works great for multi-location battles; `4` is ideal for auto-lane clashes (`Inscryption`-like readability on 16:9 screens).
- **`startingHandSize`** (`integer`, `1..10`, default `4`): Larger opening hands (`5–6`) increase tactical agency in short 6-turn matches.
- **`mulliganRule`** (`none` | `replace-selected-once` | `full-hand-redraw` | `guaranteed-low-cost-opener`, default `replace-selected-once`): Prevents bricked opening hands in Slice 1 playtests.
- **`keywordVocabularySize`** (`integer`, `2..16`, default `5`): Keep Slice 1 crisp at **4–5 keywords** (e.g., *Airborne*, *Guard*, *Thorns*, *Bifurcated*, *Deathtouch*).
- **`turnLengthCap`** (`integer`, `0..30`, default `0`): Setting `turnLengthCap: 6` (Marvel Snap style) guarantees brisk 2-minute games with dramatic final-turn swings.
- **`opponentIntentVisibility`** (`hidden-hand-reactive` | `telegraphed-next-lane-play` | `open-board-simultaneous`, default `telegraphed-next-lane-play`): Showing next-turn enemy spawns (`telegraphed-next-lane-play`) dramatically elevates single-player tactical clarity.
- **`uniqueTwist`** (`string`): Signature hook (e.g., "separate squirrel/fodder side-deck", "double-down snap wager", "cards age and evolve after 2 turns on board").
- **`notes`** (`string`): Tie-breaker rules, summoning sickness policy, and AI scoring heuristics.

## Quick Presets

### 1. Sacrifice-Lane Tug-of-War Battler (Inscryption Style)
```json
{
  "boardLayout": "fixed-lanes",
  "costCurveModel": "sacrifice-blood-or-bones",
  "combatResolution": "auto-lane-clash",
  "winCondition": "tip-damage-scale",
  "laneCount": 4,
  "startingHandSize": 4,
  "mulliganRule": "guaranteed-low-cost-opener",
  "keywordVocabularySize": 5,
  "turnLengthCap": 0,
  "opponentIntentVisibility": "telegraphed-next-lane-play",
  "uniqueTwist": "Players choose each draw from either their main beast deck or an unlimited 0-cost sacrifice deck."
}
```

### 2. Six-Turn Simultaneous Location Battler (Marvel Snap Style)
```json
{
  "boardLayout": "multi-location-zones",
  "costCurveModel": "escalating-mana-per-turn",
  "combatResolution": "simultaneous-reveal-and-resolve",
  "winCondition": "win-majority-of-locations",
  "laneCount": 3,
  "startingHandSize": 3,
  "mulliganRule": "none",
  "keywordVocabularySize": 4,
  "turnLengthCap": 6,
  "opponentIntentVisibility": "open-board-simultaneous",
  "uniqueTwist": "Each of the three locations flips a rule-bending modifier on Turns 1, 2, and 3."
}
```

## One-Shot Guardrails

- Cap Slice 1 to **15–20 distinct cards**, **4–5 clear keywords**, and **1 well-tuned AI opponent** (deterministic or utility-scoring heuristic) so matches play cleanly solo.
- Animate combat resolution **one lane or trigger at a time** (`220–350ms` beat per strike with floating damage popups) so players can actually follow why the scale tipped or a unit died.
- Keep card anatomy ultra-readable: **Cost (top-left)**, **Power/Attack (bottom-left)**, **Health (bottom-right)**, **Name + 1–2 keyword badges**.
- Always show valid placement highlights when hovering or dragging a card, plus a hover preview of exact combat trade outcomes where possible.

## Common AI Prototyping Pitfalls

1. **Instant un-animated board wipes:** Resolving all 4 lanes in a single synchronous loop leaves players mystified about what killed their unit or triggered Deathrattle. *Fix:* Emit an ordered `ResolutionEvent[]` queue (`ATTACK`, `DAMAGE`, `DEATH`, `ON_DEATH_TRIGGER`, `SCALE_TIP`) and play it sequentially on a crisp timeline.
2. **Broken sacrifice/targeting cancellation:** Letting a player sacrifice a creature and then cancel the card play without refunding the sacrificed unit corrupts board state. *Fix:* Stage sacrifices in a pending selection array; only destroy sacrificed units atomically once the target deployment slot is confirmed.
3. **Passively dumb or illegally cheating AI:** Random lane placement makes matches feel hollow, while peeking at the player's hidden hand feels unfair. *Fix:* Give the AI a lightweight utility evaluator (block lethal unopposed lanes, maximize power-per-mana, respect lane capacities) that sees only legal public board state.
4. **Trigger infinite loops:** Two cards with *"When an ally takes damage, deal 1 damage to all units"* can freeze the browser tab. *Fix:* Enforce a strict trigger stack depth cap (e.g., `maxTriggersPerAction = 32`) and resolve deaths in clean state-based passes after each event.

# Dice & Slot Engine (`dice-slot-engine`)

- **Family:** Puzzle, Card, Dice & Board (`puzzle-card-dice-board`)
- **Roles:** `primary`, `overlay`, `mini-game`
- **Example Games:** Dicey Dungeons, Luck Be a Landlord, Slice & Dice
- **Pairs Well With:** `roguelike-roguelite`, `deckbuilder`, `turn-based-rpg`, `interactive-fiction`
- **Suggested Mini-Games:** `haggling-shop`, `inventory-packing`, `timing-bar-qte`
- **Schema:** `schemas/genres/dice-slot-engine.schema.json`

## Stage 1: Core Loop Questions

Lock the randomization engine, player agency levers, and risk curve before tuning payouts:

1. **What randomization apparatus drives each turn (`engineType`)?**
   - `dice-allocation-pool` — Roll dice and drag/slot individual die values into equipment or ability cards (Dicey Dungeons style).
   - `slot-machine-reels` — Spin a grid of symbols from an editable inventory pool that trigger adjacency synergies (Luck Be a Landlord style).
   - `yahtzee-combo-builder` — Roll dice, lock keepers, reroll remainders to hit escalating poker/set combinations.
   - `dice-deck-bag-builder` — Draw custom-faced dice from a bag each turn, roll them, and resolve their faces (Slice & Dice / Quarriors style).
   - `wheel-roulette-engine` — Spin a segmented wedge wheel whose sectors can be upgraded, split, or locked.
2. **Which RNG-mitigation mechanics give players tactical agency (`mitigationMechanics`)?**
   - Select `1..7` unique values: `reroll-charges`, `lock-and-hold`, `nudge-plus-minus-one`, `flip-opposite-face`, `split-or-combine-dice`, `wild-joker-slot`, `banish-symbol`.
   - Great dice/slot games live or die here—always include **at least 2 mitigation tools** in Slice 1!
3. **How do players customize their probability engine across a run (`symbolCustomization`)?**
   - `none-standard-faces` — Standard 1–6 dice; progression comes from equipment slots or modifiers instead.
   - `add-remove-pool-symbols` — Draft new symbols into the reel pool and remove weak filler symbols.
   - `paint-or-forge-die-faces` — Replace individual faces on specific dice with stronger/special icons.
   - `upgrade-symbol-tiers` — Level up symbol multipliers or merge 3 copies into a golden tier.
   - `adjacency-synergy-symbols` — Draft symbols that destroy, buff, or multiply specific orthogonal neighbors.
4. **What push-your-luck downside creates tension (`pushYourLuckPenalty`)?**
   - `none` — Pure optimization puzzle with fixed turn limits.
   - `bust-loses-turn-score` — Rolling duplicate hazards or empty combos forfeits banked turn gains.
   - `cursed-face-trigger` — Negative faces (skulls, tax, jam) activate immediately when rolled.
   - `rent-or-quota-escalator` — Must pay rising rent/tribute every `N` spins or the run ends.
   - `escalating-damage-risk` — Each extra reroll deals increasing self-damage or empowers the enemy.

## Stage 2: Tuning & Feel Knobs

- **`reelOrDiceCount`** (`integer`, `1..25`, default `5`): `4–6` for dice allocation/Yahtzee pools; `12–20` (e.g., `4x3` or `5x4` grid) for slot-machine synergy engines.
- **`rerollsPerTurn`** (`integer`, `0..10`, default `2`): `2` free rerolls is the classic Yahtzee/Slice & Dice rhythm; `0–1` fits slot engines where pool sculpting replaces rerolling.
- **`scoringTopology`** (`sum-and-sets` | `slot-paylines` | `adjacency-grid-triggers` | `equipment-slot-activation` | `threshold-quota-payout`, default `adjacency-grid-triggers`): Defines how raw outcomes become points, coins, or combat damage.
- **`dieFaceCount`** (`integer`, `2..20`, default `6`): Standard `d6` is instantly legible; `d4`/`d8`/`d12` unlock polyhedral fantasy hooks.
- **`synergyTriggerOrder`** (`left-to-right-top-to-bottom` | `player-ordered-activation` | `simultaneous-snapshot` | `priority-tier-queue`, default `left-to-right-top-to-bottom`): Must be deterministic and visually highlighted so players learn combo chaining.
- **`entropyGuarantee`** (`pure-rng` | `pity-bad-luck-protection` | `bag-shuffled-distribution` | `seeded-deterministic-run`, default `pure-rng`): Seeded PRNG (`mulberry32`) enables shareable daily runs and reproducible debugging.
- **`uniqueTwist`** (`string`): The standout hook (e.g., "dice can be fused together by dragging one onto another, summing faces up to 6 and overflowing excess as shield").
- **`notes`** (`string`): Rent/quota curve table, symbol rarity weights, and fast-spin toggle details.

## Quick Presets

### 1. Adjacency Slot-Pool Builder (Luck Be a Landlord Style)
```json
{
  "engineType": "slot-machine-reels",
  "mitigationMechanics": ["reroll-charges", "banish-symbol", "wild-joker-slot"],
  "symbolCustomization": "adjacency-synergy-symbols",
  "pushYourLuckPenalty": "rent-or-quota-escalator",
  "reelOrDiceCount": 20,
  "rerollsPerTurn": 0,
  "scoringTopology": "adjacency-grid-triggers",
  "dieFaceCount": 6,
  "synergyTriggerOrder": "left-to-right-top-to-bottom",
  "entropyGuarantee": "seeded-deterministic-run",
  "uniqueTwist": "Every third spin lets the player freeze one entire column in place to lock an adjacency cluster."
}
```

### 2. Dice-Allocation Combat Tactician (Dicey Dungeons Style)
```json
{
  "engineType": "dice-allocation-pool",
  "mitigationMechanics": ["reroll-charges", "nudge-plus-minus-one", "split-or-combine-dice"],
  "symbolCustomization": "paint-or-forge-die-faces",
  "pushYourLuckPenalty": "cursed-face-trigger",
  "reelOrDiceCount": 4,
  "rerollsPerTurn": 2,
  "scoringTopology": "equipment-slot-activation",
  "dieFaceCount": 6,
  "synergyTriggerOrder": "player-ordered-activation",
  "entropyGuarantee": "pure-rng",
  "uniqueTwist": "Slotting an exact-match die into an equipment card sparks a bonus +1 die that can chain into a second card."
}
```

## One-Shot Guardrails

- Cap Slice 1 to **15–20 distinct symbols or 8–12 equipment cards**, **3–4 rent/combat milestones**, and **a clear draft-after-every-spin or post-battle reward screen** with a Skip button.
- Include a **live preview / tooltip breakdown** showing exact odds (e.g., all 6 faces of any custom die on hover) and exact synergy math during evaluation.
- Make roll/spin animations **punchy (`300–500ms`) with a `2x` / Instant Skip toggle**—dice and slot games live on rapid dopamine loops!
- Build a **seeded PRNG** from frame 1 so playtesters can replay busted runs and you can reproduce edge-case synergy triggers.

## Common AI Prototyping Pitfalls

1. **Pure RNG slot/dice loops with zero player agency:** Forgetting `mitigationMechanics` or making outcomes purely random turns the prototype into a passive button clicker. *Fix:* Guarantee players always have an active tactical decision each turn (lock/reroll/nudge/allocate OR draft/remove/position) before finalizing payout.
2. **Unreadable simultaneous synergy math:** Summing 20 adjacency triggers instantaneously without showing *which* symbol buffed *which* kills the joy of building combos. *Fix:* Animate triggers sequentially in `synergyTriggerOrder` with a brief pulse/line connecting interacting cells and ascending pitch synth tones.
3. **Broken exponential economy math:** Rent/enemy HP scaling either falls trivially behind multiplicative combos or becomes mathematically impossible by round 3. *Fix:* Run a quick headless Monte Carlo check (or hand-verify expected coin/damage per spin across 5 milestones) before finalizing Slice 1 numbers.
4. **Mutating the symbol grid mid-evaluation without safe guards:** A symbol that destroys an adjacent symbol while iterating row-by-row can skip neighbors or crash on `null` cells. *Fix:* Guard all cell lookups against destroyed/empty slots and run evaluation in clean phases (`PRE_SPIN -> SYNERGY_PASS -> DESTROY_AND_SPAWN -> BASE_PAYOUT`).

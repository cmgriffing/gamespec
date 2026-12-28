# Deckbuilder (`deckbuilder`)

- **Family:** Puzzle, Card, Dice & Board (`puzzle-card-dice-board`)
- **Roles:** `primary`, `overlay`, `mini-game`
- **Example Games:** Slay the Spire, Balatro, Wildfrost
- **Pairs Well With:** `roguelike-roguelite`, `turn-based-tactics`, `board-tabletop`, `auto-battler`
- **Suggested Mini-Games:** `dice-slot-engine`, `haggling-shop`, `crafting-forging`, `inventory-packing`
- **Schema:** `schemas/genres/deckbuilder.schema.json`

## Stage 1: Core Loop Questions

Lock these four load-bearing deck-engine rules before authoring cards:

1. **How do players acquire new cards into their deck (`acquisitionModel`)?**
   - `post-combat-draft` — Choose 1 of 3 offered cards (or skip!) after clearing an encounter (Slay the Spire style).
   - `market-row` — Buy from a shared replenishing river of face-up cards during turns (Star Realms / Dominion style).
   - `shop-buy` — Spend gold earned from rounds in an intermission merchant shop.
   - `booster-packs` — Open themed multi-card packs and draft picks between rounds (Balatro style).
   - `event-rewards` — Gain cards via narrative nodes, shrines, or risk/reward events.
   - `hybrid` — Combine two models (e.g., post-combat drafts plus merchant shops).
2. **What resource limits card plays each turn (`resourceSystem`)?**
   - `per-turn-energy` — Fixed energy pool refilled every turn (e.g., 3 Energy).
   - `card-play-limit` — Fixed number of hands/plays allowed per round regardless of card cost.
   - `mana-ramp-pool` — Growing maximum resource across turns inside a battle.
   - `combo-action-points` — Cards refund or generate action points/momentum on play.
   - `discard-as-cost` — Playing strong cards requires discarding other cards from hand.
   - `free-with-cooldowns` — Cards have zero resource cost but enter turn-based cooldown tracks.
3. **What happens to unplayed cards at end of turn (`discardPolicy`)?**
   - `discard-all-at-turn-end` — Entire remaining hand sweeps to discard; fresh hand drawn next turn.
   - `retain-all-hand` — Unplayed cards stay in hand up to hand cap, drawing only to refill.
   - `retain-up-to-limit` — Player chooses a fixed number of cards to hold over.
   - `explicit-retain-keyword-only` — Default discard-all unless a card explicitly has the Retain keyword.
4. **What happens when the draw pile runs empty (`deckCycleBehavior`)?**
   - `reshuffle-discard-unlimited` — Shuffle discard pile immediately into a fresh draw pile.
   - `reshuffle-with-fatigue-penalty` — Reshuffle triggers escalating HP loss, enemy buff, or junk card injection.
   - `one-pass-per-encounter` — Finite deck per fight; exhausting your deck triggers defeat or forced round end.
   - `auto-cycle-top-card` — Continuous conveyor cycling played cards back to the bottom of the deck.

## Stage 2: Tuning & Feel Knobs

- **`handSize`** (`integer`, `1..12`, default `5`): Classic sweet spot is `5` for energy deckbuilders or `7–8` for hand-forming poker/combo builders.
- **`starterDeckSize`** (`integer`, `4..40`, default `10`): Smaller starter decks (`8–10`) make early card drafts immediately impactful in a 5-minute Slice 1 run.
- **`deckThinningAvailable`** (`boolean`, default `true`): Letting players skip drafts and remove starter cards is what makes deckbuilding a strategic *sculpting* loop rather than pile bloat.
- **`exhaustMechanics`** (`none` | `single-use-exhaust` | `burn-and-curse-bloat` | `transform-on-play`, default `single-use-exhaust`): Adds tactical timing decisions for once-per-combat spikes and enemy status disruption.
- **`relicsOrModifiers`** (`none` | `passive-relic-bar` | `consumable-potions` | `passive-relics-and-consumables` | `card-socket-enhancements`, default `passive-relics-and-consumables`): Passive rule-bending relics/jokers multiply build identity exponentially.
- **`cardUpgradePath`** (`none` | `single-plus-upgrade` | `branching-upgrade-tree` | `merge-duplicate-cards` | `sticker-affixes`, default `single-plus-upgrade`): Keeps rest nodes and shops compelling even when the player refuses new cards.
- **`uniqueTwist`** (`string`): The headline hook separating your deckbuilder from standard Attack/Block clones (e.g., "cards have facing arrows that combo with adjacent hand positions").
- **`notes`** (`string`): Archetype synergy list (2–3 distinct build paths for Slice 1), enemy intent rules, and numeric damage/block scaling.

## Quick Presets

### 1. Classic Spire-Style Roguelite Deckbuilder
```json
{
  "acquisitionModel": "post-combat-draft",
  "resourceSystem": "per-turn-energy",
  "discardPolicy": "discard-all-at-turn-end",
  "deckCycleBehavior": "reshuffle-discard-unlimited",
  "handSize": 5,
  "starterDeckSize": 10,
  "deckThinningAvailable": true,
  "exhaustMechanics": "single-use-exhaust",
  "relicsOrModifiers": "passive-relics-and-consumables",
  "cardUpgradePath": "single-plus-upgrade",
  "uniqueTwist": "Playing three cards of the same suit in a turn overcharges the next card played for free."
}
```

### 2. Score-Attack Combo Engine (Balatro Style)
```json
{
  "acquisitionModel": "hybrid",
  "resourceSystem": "card-play-limit",
  "discardPolicy": "retain-all-hand",
  "deckCycleBehavior": "one-pass-per-encounter",
  "handSize": 8,
  "starterDeckSize": 24,
  "deckThinningAvailable": true,
  "exhaustMechanics": "transform-on-play",
  "relicsOrModifiers": "passive-relic-bar",
  "cardUpgradePath": "sticker-affixes",
  "uniqueTwist": "Unplayed cards left in hand trigger multiplicative chip bonuses when matching the played suit."
}
```

## One-Shot Guardrails

- Cap Slice 1 to **1 playable hero**, **12–18 unique cards** spanning **2 clear synergy archetypes**, **3–5 passive relics**, and **3 escalating encounters** (trash mob → elite → boss) with **1 draft/shop intermission** between fights.
- Always display **explicit enemy intent** (exact incoming damage, block, or buff icon) above enemies so every turn is an engaging tactical puzzle.
- Include a **Skip Card** button on every draft screen and visible **Draw Pile / Discard Pile / Exhaust Pile** counters (clickable to inspect unsorted contents).
- Express cards as **declarative effect data** (e.g., `{ cost, effects: [{ type: "damage", amount: 6 }, { type: "applyStatus", status: "vulnerable", stacks: 2 }] }`) rather than tangled switch statements.

## Common AI Prototyping Pitfalls

1. **Shuffling cards currently in hand back into the draw pile:** When drawing mid-turn empties the draw pile, naive code reshuffles `deck` instead of only `discardPile`, duplicating cards currently held in hand. *Fix:* Maintain strictly disjoint arrays (`drawPile`, `hand`, `discardPile`, `exhaustPile`), and assert total card count invariant after every zone transfer.
2. **Infinite draw loop when both draw and discard piles are empty:** Drawing 5 cards when all cards are already in hand or exhausted causes a `while (drawn < count)` freeze. *Fix:* Break immediately if `drawPile.length === 0 && discardPile.length === 0` or if `hand.length >= maxHandCap`.
3. **Unresolved status effects and order-of-operations bugs:** Applying Vulnerable/Strength after Block or forgetting to decay turn-based statuses creates inconsistent combat math. *Fix:* Centralize damage calculation in one pure `computeCardDamage(card, source, target)` helper used by *both* live card text tooltips and actual combat execution so displayed numbers never lie.
4. **Cluttered unreadable card layouts:** Stuffing tiny paragraphs onto narrow cards makes browser playtests exhausting. *Fix:* Limit Slice 1 card descriptions to `<= 12` words with bold dynamic numbers and hover tooltips for keywords.

# Auto-Battler (`auto-battler`)

- **Family:** Strategy & Tactics (`strategy-tactics`)
- **Roles:** `primary`, `overlay`, `mini-game`
- **Example Games:** Super Auto Pets, Backpack Battles, Teamfight Tactics
- **Pairs Well With:** `roguelike-roguelite`, `inventory-packing`, `deckbuilder`, `creature-collector`
- **Suggested Mini-Games:** `dice-slot-engine`, `haggling-shop`, `inventory-packing`, `crafting-forging`
- **Schema:** `schemas/genres/auto-battler.schema.json`

Shop or draft preparation alternating with automated squad resolution driven by unit synergies and board placement.

## Stage 1: Core Loop Questions

Ask these four load-bearing questions to lock down the `required` fields for Stage 1:

1. **Prep Shop Model (`prepShopModel`)** — How do players draft and upgrade their build between fights?
   - `rolling-gold-shop`: Spend round gold to buy units, reroll offers, and freeze favorites (Super Auto Pets, Teamfight Tactics).
   - `draft-pick-pack`: Pick 1 of 3–4 curated unit/relic offers after each battle without a gold economy.
   - `grid-backpack-shop`: Buy variably shaped items and rotate/pack them into limited spatial bag cells (Backpack Battles).
   - `carousel-plus-shop`: Rotating shared-draft rounds mixed with standard gold shop phases.

2. **Board Topology (`boardTopology`)** — How are units arranged during automated combat?
   - `line-order-queue`: 1D front-to-back row where frontliners clash first and order dictates trigger cascades (Super Auto Pets).
   - `square-formation-grid`: 2D front/mid/back formation grid governing melee reach, tanking, and AoE shapes.
   - `hex-arena-board`: Hexagonal chess arena where units move, flank, and cast abilities in real time (Teamfight Tactics).
   - `spatial-bag-adjacency`: Static item grid whose adjacency stars trigger buffs, attacks, and cooldown acceleration (Backpack Battles).

3. **Synergy Architecture (`synergyArchitecture`)** — What turns individual buys into an explosive build engine?
   - `trait-threshold-tags`: Fielding `2/4/6` units sharing a faction or class tag unlocks escalating team bonuses.
   - `spatial-adjacency-triggers`: Placing compatible units or items on highlighted neighbor slots creates directional combo chains.
   - `merge-tier-triples`: Combining `mergeCopyRequirement` duplicates upgrades stats and supercharges passive triggers.
   - `equipment-slot-combos`: Equipping recipes/items onto core carry units transforms their attack patterns.
   - `hybrid-traits-and-merges`: Combines trait thresholds with copy-merging for classic autobattler depth.

4. **Match Progression (`matchProgression`)** — How do rounds escalate toward victory or elimination?
   - `hearts-vs-async-ghosts`: Reach N wins (e.g., 10 trophies) before losing 3–5 hearts against turn-matched player/AI snapshots (Super Auto Pets).
   - `hp-pool-8-player-lobby`: Shared lobby where losing a round deals damage scaled by surviving enemy units until one tactician stands.
   - `pve-gauntlet-waves`: Fixed run of escalating curated enemy squads culminating in a boss battle.
   - `endless-streak-ladder`: Infinite scaling gauntlet chasing maximum win-streak score.

## Stage 2: Tuning & Feel Knobs

Use these optional properties in Stage 2 to balance economic choices, build pivots, and combat clarity:

- **`maxActiveUnits`** (`integer`, `2`–`12`, default `6`): Board size limit (`5–6` units keeps every trigger visually trackable).
- **`shopOfferSize`** (`integer`, `2`–`8`, default `5`): Cards shown per refresh.
- **`rerollCost`** (`integer`, `0`–`10`, default `2`): Gold needed to cycle shop offerings (`1–2` gold feels snappy on a 10-gold round budget).
- **`interestEconomy`** (`boolean`, default `true`): Enables saving vs. rolling tension (e.g., +1 gold per 10 saved, max +5). Set to `false` for crisp fixed-budget rounds like Super Auto Pets.
- **`mergeCopyRequirement`** (`integer`, `2`–`4`, default `3`): Copies needed to star-up a unit (`3` is genre standard; `2` accelerates short prototypes).
- **`freezeShopSlots`** (`boolean`, default `true`): Lets players lock an exciting unit they are 1 gold short of buying until next turn.
- **`tiebreakerOrFatigueRule`** (`sudden-death-damage-ramp` | `draw-no-damage` | `highest-hp-wins` | `defender-wins-draw`, default `sudden-death-damage-ramp`): Breaks shield/heal stalemates after ~25 seconds so rounds always conclude decisively.
- **`uniqueTwist`** (`string`): Signature twist (e.g., units trigger on ally faint cascades, shop offers mutate if frozen for 2 turns, items combine dynamically when touching).
- **`notes`** (`string`): Shop tier unlock curves, combat log UX, or async ghost pool notes.

## Quick Presets

### 1D Trigger-Cascade Line Battler (Super Auto Pets-Inspired)

```json
{
  "prepShopModel": "rolling-gold-shop",
  "boardTopology": "line-order-queue",
  "synergyArchitecture": "merge-tier-triples",
  "matchProgression": "hearts-vs-async-ghosts",
  "maxActiveUnits": 5,
  "shopOfferSize": 4,
  "rerollCost": 1,
  "interestEconomy": false,
  "mergeCopyRequirement": 3,
  "freezeShopSlots": true,
  "tiebreakerOrFatigueRule": "draw-no-damage",
  "uniqueTwist": "Start-of-battle and on-faint triggers resolve left-to-right with visible lightning arcs so positioning controls chain-reaction order."
}
```

### Compact 2D Trait & Merge Tactics Arena (TFT-Lite)

```json
{
  "prepShopModel": "rolling-gold-shop",
  "boardTopology": "square-formation-grid",
  "synergyArchitecture": "hybrid-traits-and-merges",
  "matchProgression": "pve-gauntlet-waves",
  "maxActiveUnits": 6,
  "shopOfferSize": 5,
  "rerollCost": 2,
  "interestEconomy": true,
  "mergeCopyRequirement": 3,
  "freezeShopSlots": true,
  "tiebreakerOrFatigueRule": "sudden-death-damage-ramp",
  "uniqueTwist": "Winning a round with zero unit deaths awards a free trait-wildcard token that adds any synergy tag to a chosen unit."
}
```

## One-Shot Guardrails

- Scope Slice 1 to **10–14 distinct units**, **4–5 synergy traits** (with crisp `2 / 4` thresholds), **1 compact 5-slot line or 4x4 grid board**, and an **8-round PvE gauntlet** (using deterministic or tiered AI rosters instead of networking).
- Keep the combat simulation **100% deterministic from a seed** and cleanly separated from visual animation playback so `1x / 2x / 4x` speed toggles work effortlessly.
- Render unmistakable **unit attack/HP badges, mana/cooldown bars, floating stat-buff numbers, and glowing trait-synergy links** when hovering a shop card.
- Defer 8-player networked lobbies, multi-page item crafting trees, and cosmetic arenas until drafting, merging, and watching a synergy snowball pop off feels irresistible.

## Common AI Prototyping Pitfalls

1. **Unreadable combat chaos where everything dies in 0.5 seconds:** Resolving triggers instantaneously without visual beats makes players have no idea *why* they won or lost.
   - *Fix:* Queue combat events (start-of-battle triggers, strikes, ability casts, faint cascades) into an explicit visual timeline with `180–300ms` lunges, trigger highlights, and floating numbers — plus a post-round damage breakdown meter.
2. **Broken drag-and-drop merging or accidental unit selling:** Sloppy pointer hit-testing lets dropped units vanish or fail to merge onto bench duplicates.
   - *Fix:* Highlight valid drop targets (green for open slot, gold pulse for merge match, red zone for sell with refund preview) whenever dragging a unit, and snap cleanly back to origin on invalid drop.
3. **Infinite stall loops in tank/healer matchups:** Two healing units with low attack battle forever and soft-lock the game.
   - *Fix:* Always implement `tiebreakerOrFatigueRule` (e.g., after 20 seconds of combat, escalate all damage +50% every 3 seconds and disable healing).
4. **Shop pool dead-ends preventing merges:** Purely uniform random rolls across 40 units make hitting 3-of-a-kind feel impossible.
   - *Fix:* Keep the Slice 1 unit pool lean (`10–14` units across 3 shop tiers) and weight early rounds strictly toward Tier 1–2 units so upgrades happen organically by Round 3.

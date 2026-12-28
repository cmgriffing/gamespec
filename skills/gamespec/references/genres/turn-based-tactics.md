# Turn-Based Tactics (`turn-based-tactics`)

- **Family:** Strategy & Tactics (`strategy-tactics`)
- **Roles:** `primary`, `mini-game`
- **Example Games:** Into the Breach, XCOM 2, Tactical Breach Wizards
- **Pairs Well With:** `roguelike-roguelite`, `deckbuilder`, `stealth`, `turn-based-rpg`
- **Suggested Mini-Games:** `lockpicking-hacking`, `inventory-packing`, `haggling-shop`, `inspection-paperwork`
- **Schema:** `schemas/genres/turn-based-tactics.schema.json`

Grid positioning, action points, enemy telegraphs, deterministic or probabilistic combat, and environmental combos.

## Stage 1: Core Loop Questions

Ask these four load-bearing questions to lock down the `required` fields for Stage 1:

1. **Grid Topology (`gridTopology`)** — What spatial geometry governs range, facing, and movement?
   - `square-orthogonal`: 4-direction Manhattan grid — clean push/pull lines and crisp puzzle clarity (Into the Breach).
   - `square-8-way`: Square grid permitting diagonal movement and flanking angles (XCOM 2).
   - `hex-grid`: Six equidistant neighbors eliminating diagonal distance distortion.
   - `node-graph-zones`: Abstract room or cover nodes connected by tactical links.

2. **Action Economy (`actionEconomy`)** — How much can each unit do on its activation?
   - `move-plus-action-two-ap`: Classic 2-AP system (Move + Action, or Dash twice; attacking ends activation).
   - `flexible-ap-pool`: Granular AP budget (e.g., 4–6 AP) spent freely on steps, attacks, reloads, or stance changes.
   - `one-move-one-attack-strict`: Exactly one movement and one ability per unit per turn, usable in either order or fixed order (Into the Breach).
   - `initiative-ct-bar`: Speed-charged timeline where lighter abilities recover faster than heavy ones.
   - `card-hand-driven`: Shared squad energy spent playing drawn movement and ability cards.

3. **Hit Resolution (`hitResolution`)** — Is combat a deterministic puzzle or a probabilistic risk calculation?
   - `deterministic-100-percent`: Zero RNG misses; every attack deals exact previewed damage and displacement (Into the Breach, Tactical Breach Wizards).
   - `percentage-to-hit-cover`: Classic chance-to-hit modified by range, half/full cover, flanking, and high ground (XCOM 2).
   - `dice-pool-mitigation`: Visible rolled dice pools manipulated via skills, rerolls, or defense shields.
   - `grazing-partial-damage`: Attacks always connect, rolling between graze, normal hit, and crit to avoid frustrating whiff chains.

4. **Turn Order Model (`turnOrderModel`)** — How do allied and enemy actions interleave?
   - `player-phase-enemy-phase`: Player activates their entire squad in any order, then all enemies act (maximizes squad combo chains).
   - `interleaved-unit-initiative`: Individual units act along a visible speed/initiative track.
   - `simultaneous-resolve`: Both sides commit orders, then movement and attacks resolve together in timed phases.
   - `alternating-single-unit`: Player activates one unit, enemy activates one unit, back and forth.

## Stage 2: Tuning & Feel Knobs

Use these optional properties in Stage 2 to sharpen puzzle readability, tension, and responsiveness:

- **`telegraphedEnemyIntent`** (`boolean`, default `true`): Shows exact enemy attack lanes, target tiles, and resolution order before the player moves. Essential for deterministic puzzle-tactics.
- **`friendlyFire`** (`boolean`, default `false`): Forces careful line-of-fire and AoE placement (or enables intentional ally-push tech).
- **`environmentalInteractions`** (`array` of `knockback-collision` | `elevation-bonus` | `directional-cover` | `destructible-obstacles` | `elemental-tile-hazards` | `line-of-sight-blocking`, default `["knockback-collision", "directional-cover"]`): Pick **1–2 signature interactions** for Slice 1 rather than all six.
- **`undoPolicy`** (`unlimited-turn-rewind` | `single-move-undo` | `once-per-battle-reset` | `ironman-no-undo`, default `single-move-undo`): Generous move-undo or turn-rewind transforms experimentation into joy (especially in deterministic tactics).
- **`squadSize`** (`integer`, `1`–`12`, default `4`): Number of player units per encounter (`3–4` is ideal for snappy turns and zero tedium).
- **`overwatchOrReactionFire`** (`boolean`, default `false`): Enables ambush zones that interrupt enemy movement during their turn.
- **`elevationTiers`** (`integer`, `1`–`6`, default `2`): Number of distinct terrain height levels (`1` for flat boards).
- **`uniqueTwist`** (`string`): Signature tactical hook (e.g., pushing enemies into their own telegraphed laser beams, infinite rewind previews like Tactical Breach Wizards).
- **`notes`** (`string`): Notes on objective variety (defend tiles, escort, survive 4 turns) or preview UI.

## Quick Presets

### Deterministic Displacement Puzzle Tactics (Into the Breach-Inspired)

```json
{
  "gridTopology": "square-orthogonal",
  "actionEconomy": "one-move-one-attack-strict",
  "hitResolution": "deterministic-100-percent",
  "turnOrderModel": "player-phase-enemy-phase",
  "telegraphedEnemyIntent": true,
  "friendlyFire": true,
  "environmentalInteractions": ["knockback-collision", "elemental-tile-hazards"],
  "undoPolicy": "once-per-battle-reset",
  "squadSize": 3,
  "overwatchOrReactionFire": false,
  "elevationTiers": 1,
  "uniqueTwist": "Every enemy telegraphs exact target tiles a turn early, and knocking enemies into each other or into chasms redirects their attacks."
}
```

### Cover & Flanking Squad Combat (XCOM-Inspired)

```json
{
  "gridTopology": "square-8-way",
  "actionEconomy": "move-plus-action-two-ap",
  "hitResolution": "percentage-to-hit-cover",
  "turnOrderModel": "player-phase-enemy-phase",
  "telegraphedEnemyIntent": false,
  "friendlyFire": false,
  "environmentalInteractions": ["directional-cover", "elevation-bonus", "destructible-obstacles", "line-of-sight-blocking"],
  "undoPolicy": "single-move-undo",
  "squadSize": 4,
  "overwatchOrReactionFire": true,
  "elevationTiers": 2,
  "uniqueTwist": "Destroying an enemy's cover mid-turn exposes them for immediate bonus-crit flank shots from teammates."
}
```

## One-Shot Guardrails

- Cap Slice 1 at an **8x8 to 10x10 grid**, **3 player units** with distinct complementary kits (e.g., melee pusher, ranged sniper, utility/AoE), and **3 enemy archetypes** across **1–2 encounters**.
- Render **live hover previews** for reachable tiles, attack AoE, knockback destination arrows, and predicted HP loss (flashing segment on the target's HP bar) *before* clicking confirm.
- Keep animations brisk (`150–280ms` movement slides, `200ms` attack impacts) so turns never feel sluggish.
- Defer strategic base layers, soldier permadeath rosters, and procedural multi-floor buildings until one 4-turn tactical skirmish feels razor-sharp.

## Common AI Prototyping Pitfalls

1. **Missing or misleading outcome previews:** Forcing players to guess push direction, line-of-sight blocking, or exact damage turns tactics into frustration.
   - *Fix:* Run the exact combat resolution logic in a pure `simulateAction(state, action)` function and render its diff (damage pips, bump collisions, lethal skull icon, cover shields) live on tile hover.
2. **Broken line-of-sight asymmetry:** Letting enemies shoot through corner tiles that block the player destroys tactical trust.
   - *Fix:* Use one symmetric Bresenham / supercover grid raycast helper for both preview highlights and AI target evaluation.
3. **Slow, indecisive enemy phases:** Waiting 2 seconds per enemy unit with serial blocking delays drags turn cadence.
   - *Fix:* Step enemies cleanly with crisp `350–500ms` highlight-move-strike beats, or animate non-overlapping enemy movements in parallel while resolving attacks sequentially.
4. **Irreversible misclicks without undo:** Clicking an adjacent tile instead of attacking ruins deterministic puzzles.
   - *Fix:* Store immutable turn state snapshots on a stack so "Undo Move" (at minimum before any RNG reveal or damage) is always one keypress (`Z`) away.

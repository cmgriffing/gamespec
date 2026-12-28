# Roguelike / Roguelite (`roguelike-roguelite`)

- **Family:** RPG, Runs & Risk (`rpg-runs-risk`)
- **Roles:** `primary`, `overlay`
- **Example Games:** Hades, Slay the Spire, Spelunky 2
- **Pairs Well With:** `top-down-action`, `platformer-2d`, `deckbuilder`, `twin-stick-shooter`, `turn-based-tactics`
- **Suggested Mini-Games:** `dice-slot-engine`, `lockpicking-hacking`, `haggling-shop`, `fishing-foraging`
- **Schema:** `schemas/genres/roguelike-roguelite.schema.json`

## Stage 1: Core Loop Questions

Ask these 4 questions to lock down the load-bearing run architecture:

1. **Run Structure (`runStructure`)**: How are encounters sequenced across a single attempt?
   - `branching-node-map` — Slay the Spire-style DAG where players pick paths between combat, shops, events, and elites.
   - `room-chain-floors` — Hades/Isaac-style connected rooms per floor culminating in a floor boss.
   - `wave-arena` — Single-arena wave progression punctuated by draft screens between waves.
   - `open-zone-descent` — Explorable vertical or sprawling procedural stages leading to an exit hatch.
   - `seamless-biomes` — Continuous biome traversal where portals or exits escalate difficulty without hard floor resets.

2. **Meta-Progression (`metaProgression`)**: What carries over after a run ends?
   - `none-pure-roguelike` — Pure player skill and knowledge only; every run starts on identical footing.
   - `unlock-pool-only` — New items, characters, or biomes unlock into the RNG pool without raw stat inflation.
   - `permanent-stat-upgrades` — Currency earned mid-run buys permanent HP, damage, or economy boosts.
   - `hub-facility-upgrades` — Unlocks persistent hub stations (reroll altar, shop discount, extra revive).
   - `hybrid-unlocks-and-stats` — Combines permanent power smoothing with expanding draft variety.

3. **Reward Draft Model (`rewardDraftModel`)**: How do players assemble synergies mid-run?
   - `pick-one-of-three` — Classic post-encounter card/boon draft presenting 3 distinct choices.
   - `shop-buy-draft` — Spend earned gold in curated shops between fights (with lock/reroll hooks).
   - `weighted-drop-loot` — Enemies and chests drop gear or relics skewed toward current build tags.
   - `risk-cursed-altars` — Powerful upgrades paired with tangible curses, HP taxes, or enemy buffs.
   - `draft-and-shop-hybrid` — Free room drafts complemented by periodic merchant spending rooms.

4. **Permadeath Scope (`permadeathScope`)**: What actually resets when the player dies?
   - `full-run-reset` — Total loss of run gear, build, and unspent run currency.
   - `keep-banked-currency` — Run build resets, but meta-currency or banked gold survives.
   - `keep-one-heirloom-item` — Player carries over a single favored relic or weapon into the next run.
   - `checkpoint-biome-retry` — Soft permadeath allowing limited retries from the start of the current biome.

## Stage 2: Tuning & Feel Knobs

- **`targetRunMinutes`** (`integer`, `3..120`, default `20`): Ideal full-run completion time. Keep Slice 1 runs under 5–10 minutes so playtesters experience the full build arc and boss payoff quickly.
- **`floorsOrZones`** (`integer`, `1..20`, default `3`): Number of acts or biome tiers in a complete run.
- **`synergyAxes`** (`string[]`, 1–8 unique tags): Explicit build keywords that cross-reference across upgrades (e.g., `["burn", "dash-triggers", "crit-chain"]`). Defining 3 explicit axes prevents flat "+10% damage" filler.
- **`rerollEconomy`** (`none` | `limited-charges-per-run` | `escalating-gold-cost` | `hp-sacrifice` | `earn-from-streaks`, default `limited-charges-per-run`): Controls how much agency players have to steer a build out of bad RNG.
- **`difficultyScaling`** (`linear-per-floor` | `time-based-escalation` | `ascension-modifiers` | `adaptive-director` | `risk-node-opt-in`, default `linear-per-floor`): Dictates whether urgency comes from a ticking clock, floor depth, or optional cursed nodes.
- **`seedDeterministic`** (`boolean`, default `true`): Enables reproducible PRNG seeds for daily runs, bug reports, and automated balance testing.
- **`uniqueTwist`** (`string`): The run-level subversion (e.g., "Drafted relics also grant enemies a matching counter-trait").
- **`notes`** (`string`): Extra notes on boss telegraphing, shop pricing curves, or synergy triggers.

## Quick Presets

### Preset 1: Snappy Action-Draft Roguelite (Hades-style)

```json
{
  "runStructure": "room-chain-floors",
  "metaProgression": "hub-facility-upgrades",
  "rewardDraftModel": "pick-one-of-three",
  "permadeathScope": "keep-banked-currency",
  "targetRunMinutes": 18,
  "floorsOrZones": 3,
  "synergyAxes": ["dash-triggers", "chain-lightning", "mark-detonate"],
  "rerollEconomy": "limited-charges-per-run",
  "difficultyScaling": "risk-node-opt-in",
  "seedDeterministic": true,
  "uniqueTwist": "Previewing the next room's reward also previews the room hazard modifier attached to it."
}
```

### Preset 2: Pure Tactical Node-Map Roguelike (Slay the Spire-style)

```json
{
  "runStructure": "branching-node-map",
  "metaProgression": "unlock-pool-only",
  "rewardDraftModel": "draft-and-shop-hybrid",
  "permadeathScope": "full-run-reset",
  "targetRunMinutes": 30,
  "floorsOrZones": 3,
  "synergyAxes": ["poison-stack", "block-convert", "exhaust-cycle"],
  "rerollEconomy": "escalating-gold-cost",
  "difficultyScaling": "ascension-modifiers",
  "seedDeterministic": true,
  "uniqueTwist": "Skipping a reward increases the rarity odds of the next two draft nodes."
}
```

## One-Shot Guardrails

- **Cap Slice 1 to 1 floor (5–7 encounters + 1 mini-boss)** so a complete winning or losing run plays out in 3–5 minutes.
- **Author 12–18 genuinely synergistic upgrades across 2–3 `synergyAxes`** instead of 60 generic flat-stat bumps (`+5% HP`, `+5% ATK`).
- **Defer full meta-progression hubs and ascension ladders** to Slice 2+; in Slice 1, stub a single "Run Again / New Seed" summary screen showing final build synergies.
- **Use a deterministic seeded PRNG** (e.g., Mulberry32) from line 1 instead of `Math.random()` so broken room layouts or busted combos can be replayed.

## Common AI Prototyping Pitfalls

1. **Flat stat soup instead of build identity** — AI generators default to "+10% damage / +10% speed" upgrades that never change how the player plays. *Fix:* Require every drafted upgrade to reference a trigger-effect hook (e.g., "On Dash -> spawn Nova", "On Kill -> refund cooldown") tied to `synergyAxes`.
2. **Unreachable or broken procedural layouts** — Naive random room or node-map generators produce disconnected edges or soft-locked doors. *Fix:* Generate a guaranteed-connected spine path first, then layer optional branches and validate graph reachability from start to boss.
3. **Snowball vs. brick-wall balance cliff** — Exponential enemy HP scaling makes mediocre drafts unwinnable by Room 4 while synergistic drafts one-shot everything. *Fix:* Scale enemy HP modestly per room (15–25%) and rely on new enemy behaviors or room hazard modifiers for tension.
4. **Slow death-to-restart friction** — Multi-screen victory/defeat modals kill the "one more run" compulsion. *Fix:* Keep restart reachable in a single keypress or click with instant state teardown and clean entity/timer reset.

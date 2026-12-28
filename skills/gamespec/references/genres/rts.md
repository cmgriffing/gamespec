# Real-Time Strategy (`rts`)

- **Family:** Strategy & Tactics (`strategy-tactics`)
- **Roles:** `primary`
- **Example Games:** StarCraft II, Tooth and Tail, Bad North
- **Pairs Well With:** `roguelike-roguelite`, `tower-defense`, `city-base-builder`
- **Suggested Mini-Games:** `lockpicking-hacking`, `haggling-shop`, `timing-bar-qte`
- **Schema:** `schemas/genres/rts.schema.json`

Simultaneous resource harvesting, unit production, multi-unit selection and micro, and map control.

## Stage 1: Core Loop Questions

Ask these four load-bearing questions to lock down the `required` fields for Stage 1:

1. **Command Model (`commandModel`)** — How does the player issue orders to armies in real time?
   - `classic-box-select-micro`: Drag-box selection, control groups, right-click move/attack-move (StarCraft II).
   - `squad-card-command`: Select discrete pre-grouped squads (3–6 cards) and click tiles/zones to reposition (Bad North).
   - `commander-avatar-rally`: Pilot a physical flag-bearing commander on the field who rallies nearby troops to their position (Tooth and Tail).
   - `indirect-flag-bounty`: Place attack/defend priority flags or gold bounties that autonomous units pursue.

2. **Economy Model (`economyModel`)** — How are resources earned to fuel production?
   - `worker-harvest-nodes`: Harvesters shuttle back and forth between resource patches and drop-off depots.
   - `captured-territory-income`: Holding map nodes, farms, or control beacons generates steady income per second.
   - `kill-and-salvage-bounty`: Destroying enemy units and wrecks funds immediate reinforcements.
   - `passive-energy-generator`: Constructed power/generator structures tick income continuously without worker micro.
   - `zero-eco-fixed-reinforcements`: Pure tactical RTT with fixed starting forces or timed wave drops.

3. **Production Model (`productionModel`)** — How do new combat units reach the field?
   - `base-buildings-queues`: Dedicated production structures (barracks, factory) train units onto a rally point.
   - `mobile-mothership-fabricator`: A single movable flagship or crawler fabricates units directly near the front.
   - `off-map-drop-cooldowns`: Spend resources to air-drop or warp squads onto controlled sectors.
   - `captured-barracks-spawners`: Capturing map structures automatically spawns unit waves on fixed timers.

4. **Map Control Objective (`mapControlObjective`)** — What wins the match?
   - `destroy-enemy-hq`: Push through defenses to raze the rival command center.
   - `capture-victory-points`: Hold a majority of strategic beacons to drain the opponent's ticket pool.
   - `survive-timed-assault`: Defend key holdings against escalating enemy attack waves until evacuation or dawn (Bad North).
   - `escort-or-extract-convoy`: Protect moving payload units across contested lanes.

## Stage 2: Tuning & Feel Knobs

Use these optional properties in Stage 2 to balance macro clarity, army readability, and prototype feasibility:

- **`fogOfWar`** (`none-full-vision` | `explored-shroud-plus-fog` | `dynamic-line-of-sight`, default `explored-shroud-plus-fog`): Adds scouting tension; start with `none-full-vision` or simple radial reveal circles in Slice 1 if debugging AI behavior.
- **`populationCap`** (`integer`, `5`–`400`, default `60`): Hard unit cap keeping steering, rendering, and combat readable (`20–40` is ideal for Slice 1).
- **`resourceTypesCount`** (`integer`, `0`–`4`, default `2`): Distinct strategic currencies. Use **`1` resource** in Slice 1 (e.g., Ore or Energy) to avoid complex dual-bottleneck UI.
- **`techTierDepth`** (`integer`, `1`–`4`, default `2`): Number of unlock tiers (`1–2` for Slice 1).
- **`combatCounterTriangle`** (`hard-rps-counters` | `soft-armor-type-multipliers` | `positioning-and-flank-driven` | `ability-micro-driven`, default `soft-armor-type-multipliers`): Gives players a crisp reason to mix unit compositions instead of spamming one unit.
- **`automationAssists`** (`array` of `auto-harvest-rally` | `attack-move-default` | `auto-cast-abilities` | `unit-stance-toggles` | `rally-point-chaining`, default `["auto-harvest-rally", "attack-move-default"]`): Cuts high-APM chores so prototypes feel immediately playable.
- **`buildingPlacementRule`** (`anywhere-in-power-radius` | `free-terrain-build` | `fixed-base-slots` | `territory-zone-only`, default `free-terrain-build`): Constrains expansion footprint (`fixed-base-slots` or `territory-zone-only` drastically simplifies Slice 1 AI).
- **`uniqueTwist`** (`string`): Signature RTS hook (e.g., single-command avatar rally, units merge into higher-tier mechs on the field, supply lines break if disconnected).
- **`notes`** (`string`): Minimap ping cues, selection rings, or skirmish AI state-machine notes.

## Quick Presets

### Streamlined Territory Skirmish (Tooth & Tail / Modern Indie RTS)

```json
{
  "commandModel": "classic-box-select-micro",
  "economyModel": "captured-territory-income",
  "productionModel": "base-buildings-queues",
  "mapControlObjective": "capture-victory-points",
  "fogOfWar": "explored-shroud-plus-fog",
  "populationCap": 40,
  "resourceTypesCount": 1,
  "techTierDepth": 2,
  "combatCounterTriangle": "hard-rps-counters",
  "automationAssists": ["attack-move-default", "rally-point-chaining"],
  "buildingPlacementRule": "territory-zone-only",
  "uniqueTwist": "Every captured energy beacon immediately lets you warp reinforcements directly onto the front line while you hold it."
}
```

### Tactical Island Squad Defense (Bad North-Inspired)

```json
{
  "commandModel": "squad-card-command",
  "economyModel": "zero-eco-fixed-reinforcements",
  "productionModel": "off-map-drop-cooldowns",
  "mapControlObjective": "survive-timed-assault",
  "fogOfWar": "none-full-vision",
  "populationCap": 32,
  "resourceTypesCount": 0,
  "techTierDepth": 1,
  "combatCounterTriangle": "positioning-and-flank-driven",
  "automationAssists": ["attack-move-default", "unit-stance-toggles"],
  "buildingPlacementRule": "fixed-base-slots",
  "uniqueTwist": "Squads automatically brace downhill against incoming landing boats; issuing orders slows time to 25% for crisp tactical repositioning."
}
```

## One-Shot Guardrails

- Cap Slice 1 at **1 symmetrical skirmish map** (fits 1–2 screen pans with a live clickable minimap), **1 resource**, **3 combat unit types in a clear counter triangle** (e.g., melee skirmisher > ranged archer > armored brute > melee skirmisher), and **2–3 buildings** (HQ, Barracks, Resource/Beacon node).
- Keep the AI opponent on a crisp **3-state macro script** (`expand/build -> amass wave -> attack-move nearest objective`) rather than an over-engineered planner.
- Make selection and intent unmistakable: green selection rings, right-click move/attack pulse indicators, HP bars shown on damaged/selected units, and distinct team color silhouettes.
- Defer multi-faction asymmetric tech trees, naval/air layers, and wall-building editors until box-select, steering, and 15v15 skirmishes feel smooth.

## Common AI Prototyping Pitfalls

1. **Units stacking on a single pixel or deadlocking at chokepoints:** Pure point-seek movement collapses every unit onto the exact click coordinate.
   - *Fix:* Combine flow-field or A* waypoint pathing with **boids local separation forces** and formation slot offsets around the destination point; stop arrival jitter with an arrival radius proportional to squad count.
2. **Passive units ignoring enemies walking right past them:** Units with a plain `move` order walk straight through gunfire without retaliating.
   - *Fix:* Make **attack-move** the effortless default (or auto-acquire enemies within `aggroRadius` whenever idle) and distinguish explicit retreat clicks from engagement moves.
3. **Unresponsive box-select and camera panning:** Missing drag-box threshold checks causes tiny mouse jitters to deselect the army instead of issuing clicks.
   - *Fix:* Only open a drag-select marquee after pointer movement exceeds `6px`; support edge-pan or WASD camera pan cleanly separated from unit hotkeys.
4. **Invisible off-screen attacks:** Players lose half their base without noticing when camera focus is elsewhere.
   - *Fix:* Add a compact corner minimap showing team dots, camera viewport rectangle, and pulsing red alert rings whenever an allied unit or structure takes damage.

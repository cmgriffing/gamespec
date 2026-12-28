# Tower Defense (`tower-defense`)

- **Family:** Strategy & Tactics (`strategy-tactics`)
- **Roles:** `primary`, `overlay`, `mini-game`
- **Example Games:** Kingdom Rush, Thronefall, Defense Grid
- **Pairs Well With:** `roguelike-roguelite`, `deckbuilder`, `city-base-builder`, `top-down-action`
- **Suggested Mini-Games:** `crafting-forging`, `inventory-packing`, `dice-slot-engine`, `timing-bar-qte`
- **Schema:** `schemas/genres/tower-defense.schema.json`

Spatial turret placement, enemy pathing or mazing, wave escalation, and resource reinvestment.

## Stage 1: Core Loop Questions

Ask these four load-bearing questions to lock down the `required` fields for Stage 1:

1. **Pathing Model (`pathingModel`)** — How do enemies move from spawn portals to the defended core?
   - `fixed-single-lane`: One authored winding path with clear choke points and sightline corners.
   - `fixed-multi-lane`: Two or more converging or splitting routes forcing split defensive coverage (Kingdom Rush).
   - `open-grid-mazing`: Open tile field where built towers physically block tiles and lengthen enemy A* / flow-field routes (Defense Grid).
   - `dynamic-barricade-reroute`: Mostly open lanes with toggleable gates or destructible walls that reroute waves mid-siege.
   - `radial-center-defense`: 360-degree enemy approaches closing on a central stronghold or dome.

2. **Tower Placement (`towerPlacement`)** — Where can the player build structures?
   - `fixed-build-pads`: Pre-authored tactical build pads around bends and chokepoints (cleanest UI and balance).
   - `tile-grid-freeform`: Any buildable ground tile on a grid (required for open-grid mazing).
   - `terrain-elevation-slots`: High-ground cliffs granting range bonuses paired with low-ground roadblock slots.
   - `mobile-hero-plus-pads`: Fixed pads augmented by a player-controlled commander who rides between build sites (Thronefall).

3. **Economy Loop (`economyLoop`)** — How does the player fund new towers and upgrades?
   - `kill-bounty-plus-wave-clear`: Every enemy kill pays gold immediately plus a wave-completion bonus.
   - `interest-compounding-bank`: Unspent gold pays percentage interest each wave, rewarding greedy minimal defenses.
   - `harvester-buildings-income`: Players balance spending on defensive turrets vs. economy structures (mills, mines).
   - `card-or-energy-drip`: Steadily regenerating energy bar spent on tower deployments or card plays.
   - `scrap-pickup-collect`: Fallen enemies drop physical currency that must be collected or vacuumed.

4. **Wave Pacing (`wavePacing`)** — What sets the rhythm between planning and combat?
   - `manual-ready-send`: Zero timer stress; the next wave begins only when the player clicks Start Wave.
   - `countdown-with-early-call-bonus`: Automatic timer between waves, plus bonus gold for summoning the next wave early.
   - `continuous-trickle-escalation`: Uninterrupted stream of escalating squads requiring live mid-combat spending.
   - `day-build-night-siege`: Peaceful daytime building phase alternating with intense nocturnal assaults (Thronefall).

## Stage 2: Tuning & Feel Knobs

Use these optional properties in Stage 2 to dial in strategic depth and forgiveness:

- **`sellRefundRatio`** (`number`, `0.0`–`1.0`, default `0.75`): Refund percentage when demolishing a tower. Higher values (`0.8–1.0`) encourage reactive counter-building; lower values (`0.5–0.7`) reward long-term planning.
- **`targetingPriorities`** (`array` of `first` | `last` | `strongest` | `weakest` | `closest` | `aerial-priority` | `unarmored`, default `["first", "strongest", "closest"]`): Player-selectable targeting modes per tower.
- **`upgradeTreeDepth`** (`integer`, `1`–`5`, default `3`): Number of upgrade tiers per archetype. `3` tiers (base + upgrade + specialization) is the sweet spot for prototypes.
- **`upgradeBranching`** (`linear-stat-tiers` | `two-way-specialization` | `modular-socket-mods` | `merge-combine`, default `two-way-specialization`): Defines whether upgrades simply boost numbers or transform turret roles.
- **`startingLives`** (`integer`, `1`–`100`, default `20`): Leak tolerance before defeat.
- **`waveCountPerMap`** (`integer`, `3`–`100`, default `15`): Total waves in a Slice 1 map run (`8–12` waves gives a tight 5-minute playtest).
- **`playerDirectIntervention`** (`none-pure-towers` | `global-cooldown-spells` | `controllable-hero-unit` | `manual-turret-overcharge`, default `global-cooldown-spells`): Gives players active agency during tense leaks.
- **`uniqueTwist`** (`string`): Signature hook (e.g., towers fire in beat sync, enemies carry stolen cores back out the exit like Defense Grid, towers overheat if placed adjacent).
- **`notes`** (`string`): Damage-type resist matrix, range preview UX, or wave telegraph notes.

## Quick Presets

### Choke-Point Specialist Defense (Kingdom Rush-Inspired)

```json
{
  "pathingModel": "fixed-multi-lane",
  "towerPlacement": "fixed-build-pads",
  "economyLoop": "kill-bounty-plus-wave-clear",
  "wavePacing": "countdown-with-early-call-bonus",
  "sellRefundRatio": 0.75,
  "targetingPriorities": ["first", "strongest", "closest"],
  "upgradeTreeDepth": 3,
  "upgradeBranching": "two-way-specialization",
  "startingLives": 20,
  "waveCountPerMap": 10,
  "playerDirectIntervention": "global-cooldown-spells",
  "uniqueTwist": "Calling a wave early supercharges all towers' fire rate by 20% for 6 seconds in addition to granting bonus gold."
}
```

### Open-Grid Flow-Field Mazer (Defense Grid-Inspired)

```json
{
  "pathingModel": "open-grid-mazing",
  "towerPlacement": "tile-grid-freeform",
  "economyLoop": "interest-compounding-bank",
  "wavePacing": "manual-ready-send",
  "sellRefundRatio": 0.85,
  "targetingPriorities": ["first", "last", "strongest", "weakest", "closest"],
  "upgradeTreeDepth": 3,
  "upgradeBranching": "linear-stat-tiers",
  "startingLives": 15,
  "waveCountPerMap": 12,
  "playerDirectIntervention": "manual-turret-overcharge",
  "uniqueTwist": "Enemies that reach the reactor grab a power core and must march back out along your maze to steal it."
}
```

## One-Shot Guardrails

- Scope Slice 1 to **1 readable map**, **4 distinct tower archetypes** covering classic tactical roles (fast single-target, AoE splash, slow/debuff, long-range sniper/armor-pierce), and **4 enemy types** (standard, fast swarm, armored brute, wave boss).
- Cap Slice 1 at **8–10 handcrafted waves** with a visible **next-wave preview badge** and a **1x / 2x speed toggle**.
- Always preview **tower placement footprint, exact attack radius ring, and updated enemy path spline** before confirming placement.
- Defer multi-map campaigns, meta-skill trees, and complex 10-element resist tables until the 4-tower economy curve creates meaningful Wave 5–8 pressure.

## Common AI Prototyping Pitfalls

1. **Blocking the entire map in open-grid mazing:** Allowing a tower to seal off the last valid path causes pathfinders to return empty arrays, freezing or teleporting enemies.
   - *Fix:* Run a dry-run BFS/A* reachability check from every spawn portal (and active enemy tile) to the goal before permitting placement; reject with a red flash if blocked.
2. **Projectiles constantly missing fast enemies:** Aiming slow cannonballs at an enemy's current position causes shots to land harmlessly behind fast runners.
   - *Fix:* Either use homing/hitscan projectiles for reliable turrets or solve linear intercept prediction using target velocity along the path spline.
3. **Unreadable economy snowballs or unwinnable Wave 3 spikes:** Arbitrary enemy HP scaling either makes the map trivial or mathematically impossible.
   - *Fix:* Anchor wave total HP against expected cumulative player gold (`~1.25x` compounding curve) and display each wave's enemy icons and count ahead of time.
4. **Slow mid-wave downtime:** Waiting 15 seconds for one crippled straggler drags down playtesting.
   - *Fix:* Provide both an instant `2x` fast-forward toggle and an "Early Call Next Wave (+Gold)" button that remains clickable as soon as the current wave finishes spawning.

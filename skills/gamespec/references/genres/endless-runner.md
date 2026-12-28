# Endless Runner (`endless-runner`)

- **Family:** Arcade, Vehicle & Sports (`arcade-vehicle-sports`)
- **Roles:** `primary`, `mini-game`
- **Example Games:** Canabalt, Alto's Odyssey, Subway Surfers
- **Pairs Well With:** `rhythm`, `roguelike-roguelite`, `arcade-bounce-pinball`
- **Suggested Mini-Games:** `timing-bar-qte`, `dice-slot-engine`, `party-microgames`
- **Schema:** `schemas/genres/endless-runner.schema.json`

Auto-advancing obstacle courses with escalating speed curves, lane or jump reflexes, and risk-reward score multipliers.

## Stage 1: Core Loop Questions

Ask these four load-bearing questions to lock down the `required` fields for Stage 1:

1. **Movement Axis (`movementAxis`)** — What is the runner's core evasion verb along the scrolling course?
   - `side-jump-slide`: Classic side-view jump, double-jump, or duck/slide over oncoming gaps and overhead barriers (Canabalt).
   - `three-lane-dodge`: Discrete left/center/right lane snapping combined with hop and roll (Subway Surfers).
   - `free-lateral-steer`: Smooth analog steering across a corridor or tunnel.
   - `gravity-flip`: Instant ceiling-to-floor gravity inversion to thread alternating hazards.
   - `slope-momentum-trick`: Downhill carving with jump holds for backflips and grind boosts (Alto's Odyssey).

2. **Speed Progression (`speedProgression`)** — How does forward pace evolve across a run?
   - `linear-ramp`: Smooth continuous acceleration toward `maxSpeedMultiplier`.
   - `stepped-zones`: Discrete speed jumps paired with new visual biomes or obstacle tiers.
   - `rubber-band-on-stumble`: Speed dips slightly on glancing hits to grant recovery room while raising pursuer pressure.
   - `trick-fueled-boost`: Stunts, combos, or perfect dodges surge speed up; passive coasting decays back to cruise.
   - `constant-pace`: Fixed tempo (ideal for beat-synced runners or tight mini-games).

3. **Obstacle Generation (`obstacleGeneration`)** — How are solvable obstacle runs constructed?
   - `handcrafted-chunks`: Pre-authored mini-segments stitched by entry/exit height and lane compatibility.
   - `parametric-procedural`: Distance-scaled gap and hazard spawning governed by reachability math.
   - `beat-patterned-waves`: Rhythmic obstacle phrases synced to a bar/measure grid.
   - `hybrid-chunk-modifiers`: Curated chunks decorated dynamically with coins, powerups, or moving hazards.

4. **Failure Model (`failureModel`)** — What ends a run when the player misses a beat?
   - `instant-one-hit`: Single lethal impact ends the run immediately for snappy restart cadence.
   - `stumble-then-caught`: A first clip slows the runner and brings a chaser onto screen; a second mistake soon after ends the run.
   - `shield-or-hp-pips`: Discrete hit points or rechargeable armor charges absorb mistakes.
   - `distance-timer-drain`: Collisions cost time or fuel while checkpoints refill the countdown.

## Stage 2: Tuning & Feel Knobs

Use these optional properties in Stage 2 to dial in flow, forgiveness, and mastery:

- **`maxSpeedMultiplier`** (`number`, `1.0`–`6.0`, default `2.4`): Top forward velocity relative to starting speed. Keep below `3.0` for side-scrolling jump math so reaction windows stay humanly readable.
- **`laneCount`** (`integer`, `1`–`7`, default `3`): Discrete lanes for corridor runners; set to `1` for pure side-scrolling jump/slide runners.
- **`nearMissReward`** (`none` | `score-multiplier` | `boost-meter` | `slow-mo-pulse` | `shield-charge`, default `score-multiplier`): Incentives for skimming close to hazards rather than playing passively.
- **`collectibleRole`** (`pure-score` | `currency-meta` | `meter-fuel` | `risk-line-guide` | `magnet-combo`, default `risk-line-guide`): Treat collectible arcs as sightline breadcrumbs showing safe jump trajectories or tempting risk lines.
- **`powerupSlots`** (`integer`, `0`–`4`, default `2`): Cap active temporary buffs (magnet, shield, dash) so HUD icons stay readable at high velocity.
- **`obstacleDifficultyTiers`** (`integer`, `1`–`10`, default `4`): Number of progressively nastier pattern pools introduced over distance.
- **`trickOrComboSystem`** (`boolean`, default `false`): Enables flip/grind chains and decaying combo multipliers for mastery-focused runners.
- **`uniqueTwist`** (`string`): Signature hook (e.g., rewinding 1 second on double-tap, phase-shifting colors to pass matching walls).
- **`notes`** (`string`): Freeform notes on biome transitions, camera lead, or restart cadence.

## Quick Presets

### Rooftop Velocity Sprint (Canabalt-Inspired)

```json
{
  "movementAxis": "side-jump-slide",
  "speedProgression": "rubber-band-on-stumble",
  "obstacleGeneration": "parametric-procedural",
  "failureModel": "instant-one-hit",
  "maxSpeedMultiplier": 2.6,
  "laneCount": 1,
  "nearMissReward": "score-multiplier",
  "collectibleRole": "risk-line-guide",
  "powerupSlots": 0,
  "obstacleDifficultyTiers": 4,
  "trickOrComboSystem": false,
  "uniqueTwist": "Smashing through glass skylight obstacles trades 15% speed for a clean landing instead of instant death."
}
```

### Neon Three-Lane Trick Rush (Subway-Inspired)

```json
{
  "movementAxis": "three-lane-dodge",
  "speedProgression": "stepped-zones",
  "obstacleGeneration": "hybrid-chunk-modifiers",
  "failureModel": "stumble-then-caught",
  "maxSpeedMultiplier": 2.8,
  "laneCount": 3,
  "nearMissReward": "boost-meter",
  "collectibleRole": "magnet-combo",
  "powerupSlots": 2,
  "obstacleDifficultyTiers": 5,
  "trickOrComboSystem": true,
  "uniqueTwist": "Switching lanes at the exact frame before impact triggers a phase-graze dash that banks 2x multiplier."
}
```

## One-Shot Guardrails

- Cap Slice 1 at **3 obstacle archetypes** (e.g., low barrier to jump, overhead beam to slide, pit/blocker to dodge) and **12–16 handcrafted or validated chunks** across 3 difficulty tiers.
- Keep restarts **under 300ms** with a single keypress/tap — skip multi-screen death animations or shop popups in Slice 1.
- Limit HUD to **distance/score, current multiplier, and failure state** (lives/shield or pursuer warning).
- Represent geometry with clean silhouette primitives and parallax speed-lines so obstacles read instantly at `2.5x` speed.
- Defer persistent meta-upgrade stores, cosmetics, and daily missions until the base 60-second run feels addictive.

## Common AI Prototyping Pitfalls

1. **Impossible procedural obstacle layouts:** Pure random spawning places a jump-required barrier immediately underneath an overhead slide hazard or leaves a pit wider than the player's max jump arc at current speed.
   - *Fix:* Validate gap widths dynamically against `currentSpeed * airTime * 0.75` or assemble authored chunks tagged with guaranteed-safe lane exits.
2. **Unforgiving sprite-box collisions:** Using full visual bounding boxes causes phantom hits on corners and kills flow state.
   - *Fix:* Shrink the player hurtbox to 65–75% of the visual silhouette and give collectible pickups a generous 120% hitbox.
3. **Scroll speed tied to frame rate instead of delta time:** Running at 120Hz doubles scroll speed and breaks jump arcs.
   - *Fix:* Integrate horizontal distance, gravity, and speed ramps strictly with clamped `dt` (e.g., `Math.min(dt, 0.05)`).
4. **Slow or modal game-over flows:** Requiring a mouse click on a delayed modal breaks the "one more run" reflex loop.
   - *Fix:* Bind Space/Enter/Tap to instant state reset (clearing pools, resetting speed/chunks, zero page reload) within 250ms of death.

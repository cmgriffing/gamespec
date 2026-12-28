# Racing (`racing`)

- **Family:** Arcade, Vehicle & Sports (`arcade-vehicle-sports`)
- **Roles:** `primary`, `mini-game`
- **Example Games:** Art of Rally, Trackmania, Mario Kart
- **Pairs Well With:** `roguelike-roguelite`, `arcade-bounce-pinball`, `rhythm`, `extraction`
- **Suggested Mini-Games:** `crafting-forging`, `timing-bar-qte`, `haggling-shop`, `inventory-packing`
- **Schema:** `schemas/genres/racing.schema.json`

Speed, drift grip curves, track flow, boost economy, and lap or checkpoint competition.

## Stage 1: Core Loop Questions

Ask these four load-bearing questions to lock down the `required` fields for Stage 1:

1. **Handling Model (`handlingModel`)** — How should the vehicle grip, slide, and steer through corners?
   - `arcade-grip-drift`: Responsive steering with forgiving brake-to-drift entry and snappy exit snap.
   - `simcade-weight-transfer`: Noticeable throttle lift, braking pitch, and oversteer recovery requiring countersteering (Art of Rally).
   - `top-down-micro-steer`: High-visibility overhead arcade handling tuned for tight hairpins and instant direction reads.
   - `kart-hop-powerslide`: Hop button locks a drift arc that players widen or tighten while charging a boost (Mario Kart).
   - `anti-gravity-airbrake`: High-velocity floating craft using left/right airbrakes to carve wide apexes.

2. **Track Format (`trackFormat`)** — How is a race structured from start lights to finish line?
   - `circuit-laps`: Closed loop raced over `lapCount` laps against rivals or clocks.
   - `point-to-point-sprint`: Linear A-to-B stage with varied sectors and a single finish gate.
   - `time-trial-medal-ghost`: Solo precision run chasing Bronze/Silver/Gold/Author ghost times with instant reset (Trackmania).
   - `checkpoint-arcade-countdown`: Extend an expiring clock by reaching sequential sector gates before zero.
   - `elimination-knockout`: Last-place vehicle is eliminated each lap or interval until one winner remains.

3. **Boost Mechanic (`boostMechanic`)** — How do players earn and spend bursts of speed?
   - `none`: Pure racing line and momentum mastery without artificial speed surges.
   - `drift-charge-mini-turbo`: Holding clean drifts charges tiered boost bursts triggered on exit.
   - `recharge-nitro-bar`: Hold-to-boost gauge replenished by near misses, jumps, or clean sectors.
   - `pickup-pads-and-items`: Track boost strips and randomized item crates inject bursts and disruption.
   - `slipstream-draft-fuel`: Tailing rivals fills a manual overtake boost meter.

4. **Collision Penalty (`collisionPenalty`)** — What happens when a vehicle clips walls, hazards, or rivals?
   - `speed-scrub-bounce`: Elastic deflection with a sharp velocity drop while preserving steering control.
   - `wall-grind-spark`: Scraping outer walls slows the car gradually without dead stops, rewarding smooth saves.
   - `spinout-or-wreck-respawn`: Heavy impacts spin or wreck the vehicle and reset it onto the centerline.
   - `hull-damage-bar`: Cumulative collisions drain integrity toward a DNF unless repaired at pit/boost gates.
   - `ghost-no-contact`: Non-colliding ghosts keep pure time-trial runs uninterrupted.

## Stage 2: Tuning & Feel Knobs

Use these optional properties in Stage 2 to fine-tune cornering satisfaction and race tension:

- **`driftAssist`** (`none` | `countersteer-damping` | `snap-angle-drift` | `auto-drift-corners`, default `countersteer-damping`): Helps players hold sweeping slides without uncontrollably spinning out.
- **`lapCount`** (`integer`, `1`–`10`, default `3`): Number of laps per circuit race; use `1` for point-to-point sprints.
- **`aiRubberBanding`** (`none` | `subtle-pack-tension` | `strong-arcade-catchup` | `ghost-only`, default `subtle-pack-tension`): Controls whether AI paces stay near the player for close finishes or run pure deterministic lap times.
- **`surfaceTractionVariance`** (`boolean`, default `true`): Differentiates paved apexes from punishing grass/gravel runoff so staying on-line matters.
- **`offTrackRecovery`** (`manual-rejoin` | `auto-respawn-track` | `instant-reset-hotkey` | `speed-capped-rough`, default `auto-respawn-track`): Prevents players from getting stranded off-course.
- **`racerFieldSize`** (`integer`, `1`–`24`, default `8`): Total cars on track including the player (`1` for pure time trials).
- **`slipstreamBonusRatio`** (`number`, `0.0`–`0.5`, default `0.12`): Extra fractional top speed gained when drafting behind another racer (`0.0` disables drafting).
- **`uniqueTwist`** (`string`): Signature racing hook (e.g., splitting track layers on beat, trading boost fuel directly for shield charge, shrinking track edges each lap).
- **`notes`** (`string`): Notes on camera FOV surge, skidmark rendering, or split-sector timing HUD.

## Quick Presets

### Top-Down Drift Sprint (Art of Rally-Inspired)

```json
{
  "handlingModel": "top-down-micro-steer",
  "trackFormat": "circuit-laps",
  "boostMechanic": "drift-charge-mini-turbo",
  "collisionPenalty": "wall-grind-spark",
  "driftAssist": "countersteer-damping",
  "lapCount": 3,
  "aiRubberBanding": "subtle-pack-tension",
  "surfaceTractionVariance": true,
  "offTrackRecovery": "speed-capped-rough",
  "racerFieldSize": 6,
  "slipstreamBonusRatio": 0.1,
  "uniqueTwist": "Chaining opposing left-right drifts without straightening carries mini-turbo charge into a higher tier."
}
```

### Ghost Medal Precision Time Trial (Trackmania-Inspired)

```json
{
  "handlingModel": "arcade-grip-drift",
  "trackFormat": "time-trial-medal-ghost",
  "boostMechanic": "pickup-pads-and-items",
  "collisionPenalty": "speed-scrub-bounce",
  "driftAssist": "snap-angle-drift",
  "lapCount": 1,
  "aiRubberBanding": "ghost-only",
  "surfaceTractionVariance": true,
  "offTrackRecovery": "instant-reset-hotkey",
  "racerFieldSize": 1,
  "slipstreamBonusRatio": 0.0,
  "uniqueTwist": "Pressing R resets to the start gate in 50ms while keeping your personal-best ghost and live +/- split delta on screen."
}
```

## One-Shot Guardrails

- Scope Slice 1 to **1 playable track** (25–45 seconds per lap) with **3–5 distinct corners** (1 hairpin, 1 sweeping drift bend, 1 chicane, 1 boost straight) and **1 player vehicle class**.
- Cap AI opponents at **3–5 spline-following racers** (or **1 recorded ghost** for time trials) so pathing bugs do not stall prototype feel testing.
- Render clear **curb stripes, directional corner chevrons, tire skidmarks, and a minimap track outline** using procedural vectors.
- Defer multi-cup championships, car tuning garages, and complex item inventories until steering and drift physics feel joyful on lap 1.

## Common AI Prototyping Pitfalls

1. **Vehicle feels like an ice cube or rotates on a pin:** Applying raw rotation without separating forward velocity and lateral velocity makes cars either overly twitchy or hopelessly slippery.
   - *Fix:* Decompose velocity into `forwardVel` and `lateralVel` each step, damping `lateralVel` strongly when gripping (`0.85–0.92`) and moderately while drifting (`0.95–0.97`).
2. **Broken lap counting via checkpoint skipping:** Counting laps strictly on finish-line crossings lets players reverse across the start line to cheat laps.
   - *Fix:* Track sequential ordered checkpoint indices (`0 -> 1 -> ... -> N-1`) along the track spline and only increment the lap counter when crossing finish with all prior checkpoints cleared.
3. **AI cars clump into a permanent pileup on Turn 1:** Pure waypoint-seek AI steers identically into the same apex and locks bumpers.
   - *Fix:* Assign each AI a slight lateral lane offset along the spline, add soft separation steering forces, and slow AI proportionally ahead of high-curvature spline segments.
4. **Hard dead-stop wall collisions killing flow:** Zeroing velocity on wall touch makes minor scrapes infuriating.
   - *Fix:* Project velocity along the wall tangent with a `0.75–0.85` retention factor and push the chassis cleanly out along the surface normal.

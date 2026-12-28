# Physics Puzzle (`physics-puzzle`)

- **Family:** Puzzle, Card, Dice & Board (`puzzle-card-dice-board`)
- **Roles:** `primary`, `mini-game`
- **Example Games:** Poly Bridge, World of Goo, Cut the Rope
- **Pairs Well With:** `sandbox-physics-toy`, `arcade-bounce-pinball`, `platformer-2d`
- **Suggested Mini-Games:** `arcade-bounce-pinball`, `crafting-forging`, `timing-bar-qte`
- **Schema:** `schemas/genres/physics-puzzle.schema.json`

## Stage 1: Core Loop Questions

Define the physics loop and failure boundaries clearly before picking a solver:

1. **What physical simulation subsystem carries the puzzle (`simulationFocus`)?**
   - `rigid-body-stacking` — Balancing, toppling, or wedging solid bodies under gravity.
   - `bridge-truss-joints` — Connecting nodes with struts, cables, or hydraulics that break under tension/compression.
   - `projectile-trajectory` — Launching balls, bombs, or payloads through obstacles and bounce surfaces.
   - `rope-cut-pendulum` — Severing tethers, springs, or pins in sequence to swing payloads home.
   - `fluid-granular` — Routing water, sand, or particle streams via channels and gates.
   - `contraption-rube-goldberg` — Placing gears, ramps, springs, and fans into chain-reaction machines.
   - `magnetic-force-fields` — Steering ferrous bodies using attractors, repulsors, or gravity wells.
2. **When does the player interact relative to physics stepping (`playerInteractionPhase`)?**
   - `build-then-simulate` — Construct calmly in edit mode, press Play to test, edit again with instant reset.
   - `real-time-direct-manipulation` — Cut ropes, toggle thrusters, or drag parts live while physics runs.
   - `aim-and-release-turn` — Adjust vector/power, fire, watch simulation settle, repeat.
   - `hybrid-build-and-trigger` — Pre-build a contraption, then trigger timed switches/pistons during simulation.
3. **What prevents brute-force solutions (`budgetConstraint`)?**
   - `material-cost-cap` — Spending limit across cheap/strong materials (e.g., wood vs. steel).
   - `piece-count-limit` — Fixed inventory of placed parts per stage.
   - `shot-or-cut-limit` — Par or hard cap on launches, cuts, or impulses.
   - `unconstrained-sandbox` — Open experimentation where only physics stability gates victory.
4. **What observable physical state clears the level (`goalCriteria`)?**
   - `deliver-payload-to-zone` — Object enters and stays inside a goal trigger.
   - `vehicle-crosses-gap` — Driven cart or convoy reaches the far flag without falling.
   - `stack-survives-timer` — Built tower stays above a height line without collapsing.
   - `knock-down-targets` — All designated structures/pins drop below a threshold or leave bounds.
   - `fill-vessel-volume` — Target percentage of fluid/particles settles inside a container.

## Stage 2: Tuning & Feel Knobs

- **`determinismMode`** (`fixed-timestep-deterministic` | `seeded-minor-variance` | `loose-emergent`, default `fixed-timestep-deterministic`): Deterministic fixed-dt simulation is crucial so identical builds behave identically on replay.
- **`stressTelemetry`** (`none` | `color-heatmap-joints` | `numeric-load-percent` | `snap-spark-preview`, default `color-heatmap-joints`): Visually turning struts green → yellow → red teaches players *why* a structure failed without tutorials.
- **`gravityScale`** (`number`, `-2.0..3.0`, default `1.0`): Slightly heavier gravity (`1.2–1.5`) often feels snappier and less floaty in 2D web prototypes.
- **`stabilityHoldSeconds`** (`number`, `0..15`, default `3.0`): Countdown timer ensuring the payload actually settled rather than grazing the goal at 90mph.
- **`trajectoryPreview`** (`none` | `short-arc-dots` | `full-predicted-path` | `previous-attempt-ghost`, default `previous-attempt-ghost`): Showing the prior launch vector or build ghost dramatically reduces trial-and-error tedium.
- **`snapToGrid`** (`boolean`, default `true`): Essential for bridge trusses and contraptions so accidental 1-pixel offsets don't break symmetry.
- **`uniqueTwist`** (`string`): One memorable physical property (e.g., "materials shift weight when wet", "portals conserve momentum").
- **`notes`** (`string`): Recommended physics library (Matter.js, Planck.js/Box2D, custom Verlet), friction/restitution baselines, and solver iteration counts.

## Quick Presets

### 1. Truss Bridge Builder (Poly Bridge Style)
```json
{
  "simulationFocus": "bridge-truss-joints",
  "playerInteractionPhase": "build-then-simulate",
  "budgetConstraint": "material-cost-cap",
  "goalCriteria": "vehicle-crosses-gap",
  "determinismMode": "fixed-timestep-deterministic",
  "stressTelemetry": "color-heatmap-joints",
  "gravityScale": 1.2,
  "stabilityHoldSeconds": 1.0,
  "trajectoryPreview": "none",
  "snapToGrid": true,
  "uniqueTwist": "Bridges can include one spring-loaded jump ramp segment to launch light vehicles over unbuildable hazards."
}
```

### 2. Pendulum Rope-Cutter (Cut the Rope Style)
```json
{
  "simulationFocus": "rope-cut-pendulum",
  "playerInteractionPhase": "real-time-direct-manipulation",
  "budgetConstraint": "shot-or-cut-limit",
  "goalCriteria": "deliver-payload-to-zone",
  "determinismMode": "fixed-timestep-deterministic",
  "stressTelemetry": "snap-spark-preview",
  "gravityScale": 1.1,
  "stabilityHoldSeconds": 0.5,
  "trajectoryPreview": "previous-attempt-ghost",
  "snapToGrid": false,
  "uniqueTwist": "Cutting a glowing red tether reverses gravity on the attached payload for two seconds."
}
```

## One-Shot Guardrails

- Cap Slice 1 to **1 physics focus**, **2–3 buildable material/part types**, and **4–6 escalating stages**.
- Preserve the player's last build state automatically when clicking **Stop / Edit**—never wipe their work on failure!
- Prefer proven 2D physics solvers (e.g., Matter.js or a tight fixed-step Verlet constraint solver for trusses/ropes) over ad-hoc raw Euler impulse hacks.
- Add a **2x Fast-Forward** toggle during simulation and a **1-click Instant Reset** button (`Space` / `R`).

## Common AI Prototyping Pitfalls

1. **Variable `requestAnimationFrame` delta-time causing physics explosions:** Passing raw `dt` into physics integration causes bridges to shatter or balls to tunnel whenever a browser tab stutters. *Fix:* Use a strict fixed-timestep accumulator (`1 / 60` or `1 / 120` sec) and clamp frame delta to `<= 50ms`.
2. **Wiping player constructions on reset:** Resetting the whole level scene instead of restoring the pre-simulation blueprint forces players to rebuild from scratch after every failed test. *Fix:* Keep an immutable `blueprint` data structure separate from live physics bodies; pressing Edit simply tears down dynamic bodies and redraws the blueprint.
3. **Unreadable failure causes:** Structures collapse in a single frame with no clue which joint failed first. *Fix:* Render live joint strain colors (`stressTelemetry`) and briefly flash/freeze the first snapped joint or highlight peak load percentage.
4. **Over-jittering stacks or tunneling fast bodies:** Low constraint iterations make stacked boxes vibrate endlessly and break `stabilityHoldSeconds`. *Fix:* Increase solver position/velocity iterations (`8–12`), enable body sleeping for low-velocity contacts, and sweep-test fast projectiles against thin walls.

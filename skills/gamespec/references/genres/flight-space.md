# Flight & Space (`flight-space`)

- **Family:** Arcade, Vehicle & Sports (`arcade-vehicle-sports`)
- **Roles:** `primary`, `mini-game`
- **Example Games:** Luftrausers, FTL: Faster Than Light, Chorus
- **Pairs Well With:** `extraction`, `roguelike-roguelite`, `bullet-hell-shmup`, `management-tycoon`
- **Suggested Mini-Games:** `lockpicking-hacking`, `haggling-shop`, `inventory-packing`, `timing-bar-qte`
- **Schema:** `schemas/genres/flight-space.schema.json`

Six-degree or thruster-momentum craft control, dogfighting or docking, and orbital or aerial navigation.

## Stage 1: Core Loop Questions

Ask these four load-bearing questions to lock down the `required` fields for Stage 1:

1. **Flight Physics Model (`flightPhysicsModel`)** — How does the craft move through air or space?
   - `newtonian-thruster-drift`: Thrust accelerates along facing while velocity persists with inertia and drift arcs (Luftrausers, Asteroids-evolved).
   - `arcade-atmospheric-lift`: Constant forward cruise speed with banking turns, dive acceleration, and stall pull at low speed.
   - `six-dof-coupled-dampers`: Full pitch/yaw/roll plus directional strafe thrusters stabilized by flight-assist damping (Chorus).
   - `orbital-gravity-slingshot`: Planetary gravity wells curve trajectories; thrust burns shape ellipses and transfers.
   - `rail-corridor-bank`: Forward corridor flight where the player weaves, rolls, and targets waves within a bounded channel.

2. **Primary Activity (`primaryActivity`)** — What is the pilot's moment-to-moment job?
   - `dogfight-combat`: Out-turning interceptors, strafing capital ships, and dodging missile locks.
   - `cargo-docking-delivery`: Precision thruster landings, fragile cargo hauling, and narrow hangar approaches.
   - `exploration-salvage`: Scanning wrecks, tractoring debris, and dodging environmental hazards before escaping.
   - `canyon-or-ring-stunt-run`: High-speed precision threading through boost rings, asteroids, or canyon gates.
   - `fleet-subsystem-command`: Tactical bridge or flagship command routing power, volleys, and boarding defense (FTL).

3. **Energy or Fuel Model (`energyOrFuelModel`)** — What resource tension governs flying and firing?
   - `infinite-arcade`: No fuel attrition; flow is governed purely by heat, cooldowns, or positioning.
   - `power-pip-triangle`: Dynamic allocation between Engines, Weapons, and Shields (or reactor bars).
   - `regenerating-boost-heat`: Shared heat or capacitor bar that rewards burst management and brief cool-offs.
   - `finite-fuel-tank`: Burn budgeting where efficient coasting and refuel pads are core survival puzzles.
   - `stall-and-momentum-energy`: Altitude and airspeed act as convertible potential/kinetic energy (dive to gain speed, climb to trade it).

4. **Targeting System (`targetingSystem`)** — How do weapons or tools lock onto moving targets?
   - `fixed-forward-boresight`: Nose-mounted fire requiring the pilot to line up the ship's vector directly.
   - `gimbal-lead-reticle`: Slight auto-tracking cone paired with predictive velocity lead indicators.
   - `lock-on-missile-cone`: Hold target inside a forward reticle ring to lock homing ordnance.
   - `turret-cursor-aim`: Independent pointer/stick turret decoupled from ship thrust heading.
   - `none-noncombat`: Pure flight, docking, or stunt loop without offensive weaponry.

## Stage 2: Tuning & Feel Knobs

Use these optional properties in Stage 2 to balance drift satisfaction against spatial control:

- **`linearDamping`** (`number`, `0.0`–`1.0`, default `0.35`): Drag stabilizing coasting velocity. Use `0.05–0.2` for classic space drift and `0.5–0.8` for tight combat agility.
- **`stallAndGravityFactor`** (`number`, `0.0`–`2.0`, default `0.4`): Downward gravitational pull and low-speed nose drop. Set to `0.0` in deep space; `0.5–1.2` for atmospheric dogfighters or lunar landers.
- **`weaponLoadoutSlots`** (`integer`, `0`–`6`, default `2`): Distinct active weapons or tools (e.g., primary cannon + secondary missile/tractor). Keep to `1–2` for Slice 1.
- **`shieldAndHullModel`** (`single-hull-bar` | `regenerating-shield-over-hull` | `directional-shield-arcs` | `one-hit-ace` | `subsystem-component-damage`, default `regenerating-shield-over-hull`): Governs risk/reward aggression and disengage windows.
- **`maneuverAbility`** (`none` | `afterburner-boost` | `barrel-roll-evade` | `flight-assist-toggle-drift` | `micro-warp-blink`, default `afterburner-boost`): High-skill burst move for breaking pursuit or pulling sharp 180-degree drift turns.
- **`radarPresentation`** (`none` | `edge-screen-chevrons` | `2d-minimap-blip` | `3d-holo-sphere`, default `edge-screen-chevrons`): Essential spatial cue when targets leave the viewport at high speeds.
- **`uniqueTwist`** (`string`): Signature craft mechanic (e.g., stopping fire heals hull rapidly like Luftrausers, toggling zero-G drift turns ship into a strafing turret).
- **`notes`** (`string`): Notes on parallax starfield/cloud layers, thruster trail ribbons, or cockpit telemetry.

## Quick Presets

### Atmospheric Drift Dogfighter (Luftrausers-Inspired)

```json
{
  "flightPhysicsModel": "newtonian-thruster-drift",
  "primaryActivity": "dogfight-combat",
  "energyOrFuelModel": "stall-and-momentum-energy",
  "targetingSystem": "fixed-forward-boresight",
  "linearDamping": 0.22,
  "stallAndGravityFactor": 0.75,
  "weaponLoadoutSlots": 1,
  "shieldAndHullModel": "single-hull-bar",
  "maneuverAbility": "afterburner-boost",
  "radarPresentation": "edge-screen-chevrons",
  "uniqueTwist": "Ceasing gunfire for 1.5 seconds rapidly repairs hull armor, forcing tense dive-and-recover loops between strafing runs."
}
```

### Zero-G Thruster Drift Space Interceptor (Chorus-Inspired)

```json
{
  "flightPhysicsModel": "six-dof-coupled-dampers",
  "primaryActivity": "dogfight-combat",
  "energyOrFuelModel": "regenerating-boost-heat",
  "targetingSystem": "gimbal-lead-reticle",
  "linearDamping": 0.45,
  "stallAndGravityFactor": 0.0,
  "weaponLoadoutSlots": 2,
  "shieldAndHullModel": "regenerating-shield-over-hull",
  "maneuverAbility": "flight-assist-toggle-drift",
  "radarPresentation": "edge-screen-chevrons",
  "uniqueTwist": "Holding the drift toggle decouples ship rotation from velocity vector so the pilot can spin 180 degrees backward while coasting past pursuers."
}
```

## One-Shot Guardrails

- Start Slice 1 in **2D or 2.5D plane flight** unless 3D six-DOF space is explicitly requested; 2D thruster dogfights and dockers prototype cleanly in one pass with crystal-clear readability.
- Cap enemies at **2–3 distinct craft classes** (e.g., nimble fighter, missile boat, heavy cruiser) or **3 docking pads/salvage sites** in one open sector.
- Always include **visual velocity references** (multi-layer parallax dust, clouds, or grid stars plus a ship velocity vector arrow) so momentum is immediately legible.
- Defer full star-map galaxy campaigns, deep ship-part markets, and complex docking checklists until flying and firing/landing feel thrilling in a 2-minute arena loop.

## Common AI Prototyping Pitfalls

1. **Zero sense of speed in empty space:** Moving a triangle across a static black background makes velocity and drift unreadable.
   - *Fix:* Render 2–3 scrolling parallax star/dust layers anchored to camera position plus a glowing exhaust ribbon behind the craft showing recent trajectory curvature.
2. **Un-hittable high-speed dogfights:** Fast projectiles and fast craft with tiny hitboxes lead to endless circling without hits.
   - *Fix:* Add ship velocity inheritance to fired projectiles, display a computed **predictive lead reticle**, and apply a subtle `4–6°` aim-assist cone for arcade weapons.
3. **Infinite speed runaway in Newtonian physics:** Unclamped thrust acceleration sends the craft flying past the playable area in seconds.
   - *Fix:* Apply soft quadratic drag above `cruiseSpeed` and hard-clamp maximum velocity vector magnitude while still permitting crisp turning impulse.
4. **Lost off-screen objectives:** Players fly blindly once targets leave the viewport.
   - *Fix:* Pin color-coded directional edge chevrons with distance readouts around the screen perimeter for every threat, boss, or landing zone.

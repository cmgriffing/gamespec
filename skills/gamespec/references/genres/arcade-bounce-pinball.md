# Arcade Bounce / Pinball (`arcade-bounce-pinball`)

- **Family:** Arcade, Vehicle & Sports (`arcade-vehicle-sports`)
- **Roles:** `primary`, `overlay`, `mini-game`
- **Example Games:** Peglin, Yoku's Island Express, Demon's Tilt
- **Pairs Well With:** `roguelike-roguelite`, `deckbuilder`, `metroidvania`, `bullet-heaven`
- **Suggested Mini-Games:** `dice-slot-engine`, `timing-bar-qte`, `haggling-shop`
- **Schema:** `schemas/genres/arcade-bounce-pinball.schema.json`

Elastic ricochet, paddle or flipper actuation, bumper chains, and score-combo physics arenas.

## Stage 1: Core Loop Questions

Ask these four load-bearing questions to lock down the `required` fields for Stage 1:

1. **Playfield Archetype (`playfieldArchetype`)** — What kind of bounce arena is the player navigating?
   - `classic-pinball-table`: Angled table with upper lanes, pop bumpers, ramps, slingshots, and a bottom drain (Demon's Tilt).
   - `pachinko-peggle-drop`: Top-down gravity pegboard where an aimed ball cascades through pegs into bottom catch buckets (Peglin).
   - `brick-breaker-paddle`: Zero-G or low-G rebound arena clearing structured brick formations with a bottom paddle.
   - `multi-room-pinball-adventure`: Linked screens or regions traversed by launching the ball up ramps and portals (Yoku's Island Express).
   - `combat-ricochet-arena`: Enclosed arena where the bouncing ball damages roving enemies or triggers hazards on contact.

2. **Actuation Model (`actuationModel`)** — How does the player impart force and aim to the ball?
   - `dual-flippers`: Left and right pivoting flippers with tip-vs-base angular velocity control.
   - `sliding-paddle`: Horizontal (or perimeter) paddle whose hit offset controls rebound angle.
   - `aimed-ball-launcher`: Top or bottom cannon aiming discrete shots with angle and optional power charge.
   - `radial-bumper-ring`: Circular track or pulsing ring that deflects the ball back toward a central core.
   - `sling-and-flippers`: Pull-back slingshot shots mixed with reactive flipper saves.

3. **Ball Loss Condition (`ballLossCondition`)** — What happens when a ball drains or settles?
   - `bottom-drain-stock`: Losing a ball through the drain consumes one ball from `startingBallStock`.
   - `turn-limited-shots`: Each shot resolves until the ball exits the bottom, ending the player's turn (ideal for Peggle/Peglin hybrids).
   - `timed-drain-respawn`: Draining costs a brief respawn penalty and resets active multipliers during a timed run.
   - `hp-damage-on-drain`: Ball drains inflict player HP damage rather than ending the table outright.
   - `zero-drain-combo-reset`: No hard drain loss; hitting the floor simply breaks the combo streak.

4. **Scoring Engine (`scoringEngine`)** — How do bounces turn into progress or victory?
   - `bumper-chain-multiplier`: Rapid consecutive bumper/target hits escalate a combo multiplier.
   - `peg-clear-damage`: Pegs cleared per drop tally into attack damage or threshold progress.
   - `table-mission-modes`: Hitting sequential target banks lights ramps and triggers high-scoring timed modes or multiball.
   - `brick-wave-clear`: Destroying all breakable blocks clears the stage or advances the wave.
   - `trickshot-bank-bonus`: Multi-wall bank shots and clean pockets multiply base points.

## Stage 2: Tuning & Feel Knobs

Use these optional properties in Stage 2 to make collisions feel weighty, crisp, and fair:

- **`restitutionCoefficient`** (`number`, `0.4`–`1.5`, default `0.92`): Global bounciness baseline. Use `0.85–0.95` for realistic pinball walls and `1.05–1.35` on powered pop bumpers to keep balls lively.
- **`gravityScale`** (`number`, `0.0`–`3.0`, default `1.0`): Downward acceleration multiplier. Use `0.0` for classic Arkanoid/brick-breaker playfields and `0.8–1.4` for pinball/pachinko drops.
- **`nudgeOrTiltMechanic`** (`none` | `cooldown-shove` | `tilt-warning-meter` | `directional-air-dash`, default `tilt-warning-meter`): Agency to prevent frustrating center drains without letting players shake infinitely.
- **`multiballMaxCount`** (`integer`, `1`–`12`, default `3`): Hard cap on concurrent balls to maintain readable chaos and steady frame times.
- **`startingBallStock`** (`integer`, `1`–`10`, default `3`): Initial lives/balls per table or shots per stage.
- **`ballSaveSeconds`** (`number`, `0`–`20`, default `6`): Early-launch grace window preventing cheap instant drains off the plunger.
- **`aimPreviewBounces`** (`integer`, `0`–`4`, default `1`): Trajectory reflection segments shown before firing in aimed-launcher playfields (`0` for pure flipper tables).
- **`uniqueTwist`** (`string`): Signature hook (e.g., elemental balls that ignite pegs, flippers that swap polarity, bosses patrolling the upper table).
- **`notes`** (`string`): Table geometry ratios, ramp triggers, or roguelite draft integration notes.

## Quick Presets

### Arcade Demon Pinball Table

```json
{
  "playfieldArchetype": "classic-pinball-table",
  "actuationModel": "dual-flippers",
  "ballLossCondition": "bottom-drain-stock",
  "scoringEngine": "table-mission-modes",
  "restitutionCoefficient": 0.94,
  "gravityScale": 1.15,
  "nudgeOrTiltMechanic": "tilt-warning-meter",
  "multiballMaxCount": 4,
  "startingBallStock": 3,
  "ballSaveSeconds": 8,
  "aimPreviewBounces": 0,
  "uniqueTwist": "Lit drop-targets summon a shielded boss orb in the upper arena that cracks open into 3-ball multiball when struck five times."
}
```

### Roguelite Peg-Drop Combat Board (Peglin-Inspired)

```json
{
  "playfieldArchetype": "pachinko-peggle-drop",
  "actuationModel": "aimed-ball-launcher",
  "ballLossCondition": "turn-limited-shots",
  "scoringEngine": "peg-clear-damage",
  "restitutionCoefficient": 0.88,
  "gravityScale": 0.95,
  "nudgeOrTiltMechanic": "cooldown-shove",
  "multiballMaxCount": 3,
  "startingBallStock": 5,
  "ballSaveSeconds": 0,
  "aimPreviewBounces": 2,
  "uniqueTwist": "Critical gold pegs double the entire drop's accumulated damage and refresh all cleared pegs when three crits chain."
}
```

## One-Shot Guardrails

- Build **1 tightly tuned single-screen table or board** for Slice 1 with **3–4 distinct interactive element types** (e.g., pop bumper, drop target bank, slingshot/peg, 1 ramp or multiplier lane).
- Cap Slice 1 multiball at **3 simultaneous balls** and avoid complex multi-layer overlapping upper playfields until base flipper/peg physics feel rock-solid.
- Use procedural high-contrast circles, capsules, and glowing impact ripples so ball velocity and combo state are unmistakable.
- Include an automatic **stuck-ball detector** (e.g., if ball displacement < 4px over 1.2s, apply an upward kick or clear the blocking peg).

## Common AI Prototyping Pitfalls

1. **Ball tunneling through thin flippers or walls at high speed:** Standard single-step Euler integration moves the ball completely across a fast-swinging flipper in one frame.
   - *Fix:* Run physics in **4–8 substeps per frame** (fixed timestep `1/240s` or `1/480s`), clamp max ball speed, and compute swept capsule/segment collisions for moving flippers.
2. **Dead infinite horizontal loops or trapped balls:** In brick-breakers and pegboards, a shallow bounce angle or flat peg cluster traps the ball indefinitely.
   - *Fix:* Enforce a minimum vertical velocity angle after wall bounces and add a low-velocity timeout that gently nudges or pops the obstructing peg.
3. **Flipper shots feel uniform and un-aimable:** Treating a flipper as a static upward impulse robs pinball of its core skill expression.
   - *Fix:* Compute flipper impulse from rotational lever arm (`angularVelocity * distanceFromPivot`) plus surface normal so early tip hits fire cross-table and late base hits shoot straight up-center.
4. **Weak tactile impact feedback:** Silent, instantaneous bounces make pinball feel floaty and hollow.
   - *Fix:* Pair every bumper or peg hit with a 25–45ms visual scale pulse, floating score/damage pop, escalating pitch synth chime, and brief 2px micro-shake.

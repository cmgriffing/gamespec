# Sports & Arcade Athletics (`sports`)

- **Family:** Arcade, Vehicle & Sports (`arcade-vehicle-sports`)
- **Roles:** `primary`, `mini-game`
- **Example Games:** Rocket League, Windjammers, Pyre
- **Pairs Well With:** `roguelike-roguelite`, `management-tycoon`, `turn-based-tactics`, `rhythm`
- **Suggested Mini-Games:** `timing-bar-qte`, `haggling-shop`, `dice-slot-engine`
- **Schema:** `schemas/genres/sports.schema.json`

Match-based scoring rulesets, ball or puck physics, team or 1v1 positioning, and clutch comeback mechanics.

## Stage 1: Core Loop Questions

Ask these four load-bearing questions to lock down the `required` fields for Stage 1:

1. **Sport Archetype (`sportArchetype`)** — What athletic fantasy and court/field layout anchors the match?
   - `goal-ball-arena`: Opposing goals on an enclosed pitch scored by driving, shooting, or dunking an orb (Rocket League, Pyre).
   - `net-rally-duel`: Divided court with back-and-forth volleys, lobs, and smashes across a centerline (Windjammers, Pong-evolved).
   - `bat-and-pitch-diamond`: Pitcher-vs-batter timing duel paired with base running or field coverage.
   - `precision-shot-golf-bowling`: Aimed power/spin strokes navigating course obstacles toward a target cup or pins.
   - `combat-disc-or-dodgeball`: High-velocity projectile throws, catches, parries, and eliminations across a contested court.

2. **Match Structure (`matchStructure`)** — How are wins, rounds, and pacing determined?
   - `timed-halves-or-clock`: Fixed countdown clock; highest score at zero wins (with `overtimeRule` for ties).
   - `first-to-point-cap`: Race to `pointsToWin` goals or points without a hard match clock.
   - `best-of-sets`: Short bursts to a mini-cap (e.g., first to 5 points, best 2 of 3 sets) creating dramatic momentum resets.
   - `inning-or-turn-frames`: Alternating offense/defense turns or fixed strokes/frames.
   - `sudden-death-rounds`: Single-point high-stakes elimination rounds.

3. **Possession & Ball Physics (`possessionAndBallPhysics`)** — How do athletes control, strike, or curve the ball/disc?
   - `free-elastic-physics`: Ball bounces organically off player bodies, paddles, or vehicles with momentum transfer (Rocket League).
   - `magnet-dribble-attach`: Touching the ball attaches it to the carrier until passed, shot, or stripped by a tackle (Pyre).
   - `hit-timing-arc-lock`: Swinging or pressing strike inside a contact zone launches along an aimed court arc.
   - `curve-spin-projectile`: Throwing with directional input bends flight paths and rebounds sharply off side walls (Windjammers).
   - `turn-slingshot-impulse`: Drag-and-release or power-meter strikes resolved sequentially until the ball settles.

4. **Team Roster Format (`teamRosterFormat`)** — How many athletes share the field per side?
   - `1v1-duel`: Pure head-to-head read-and-react showdown.
   - `2v2-pair`: Compact passing and defense coordination with clean screen readability.
   - `3v3-arcade-squad`: Classic arcade sports triad (striker, playmaker, keeper/sweeper).
   - `full-team-switch-active`: Larger roster where the player swaps control to whichever teammate is nearest the ball.
   - `solo-score-run`: Single-athlete precision target run (arcade golf, trick bowling, home-run derby).

## Stage 2: Tuning & Feel Knobs

Use these optional properties in Stage 2 to sharpen clutch plays, readable shots, and match drama:

- **`matchDurationSeconds`** (`integer`, `30`–`900`, default `180`): Regulation match length. Keep to `90–180s` for crisp arcade prototypes.
- **`pointsToWin`** (`integer`, `1`–`50`, default `7`): Target score for point-cap or set structures.
- **`shotPrecisionModel`** (`physics-contact-angle` | `directional-aim-charge` | `timing-sweet-spot-bar` | `auto-aim-with-spin`, default `directional-aim-charge`): Determines how much skill lives in geometry, hold-release charge, or timing bars.
- **`specialOrClutchMeter`** (`none` | `charged-super-shot` | `boost-stamina-gauge` | `overdrive-team-synergy` | `underdog-comeback-buff`, default `charged-super-shot`): Signature arcade meter rewarding bold plays and keeping trailing players dangerous.
- **`foulAndBoundaryRules`** (`arcade-enclosed-walls` | `out-of-bounds-reset` | `strict-referee-fouls` | `hazard-ring-out`, default `arcade-enclosed-walls`): Enclosed bounce walls keep momentum nonstop; out-of-bounds resets favor tactical set plays.
- **`overtimeRule`** (`sudden-death-golden-goal` | `extra-timed-period` | `tiebreaker-shootout` | `draw-allowed`, default `sudden-death-golden-goal`): Resolves tied games cleanly.
- **`aiTeammateAutonomy`** (`none-solo` | `role-anchored-zones` | `pass-call-responsive` | `full-squad-switch`, default `role-anchored-zones`): Keeps AI allies spreading the court instead of ball-chasing in a clump.
- **`uniqueTwist`** (`string`): Signature fantasy hook (e.g., scoring sacrifices the scorer for one round, banking off moving bumpers doubles point value).
- **`notes`** (`string`): Kickoff reset flow, goal celebration timing, or local multiplayer notes.

## Quick Presets

### Arcade Disc Rally Duel (Windjammers-Inspired)

```json
{
  "sportArchetype": "net-rally-duel",
  "matchStructure": "best-of-sets",
  "possessionAndBallPhysics": "curve-spin-projectile",
  "teamRosterFormat": "1v1-duel",
  "matchDurationSeconds": 90,
  "pointsToWin": 12,
  "shotPrecisionModel": "directional-aim-charge",
  "specialOrClutchMeter": "charged-super-shot",
  "foulAndBoundaryRules": "arcade-enclosed-walls",
  "overtimeRule": "sudden-death-golden-goal",
  "aiTeammateAutonomy": "none-solo",
  "uniqueTwist": "Catching a super-disc within the final 100ms parries it back at 1.4x speed with a zigzag wall-ricochet trajectory."
}
```

### Rocket-Boosted 2v2 Goal Arena (Rocket League-Inspired)

```json
{
  "sportArchetype": "goal-ball-arena",
  "matchStructure": "timed-halves-or-clock",
  "possessionAndBallPhysics": "free-elastic-physics",
  "teamRosterFormat": "2v2-pair",
  "matchDurationSeconds": 150,
  "pointsToWin": 7,
  "shotPrecisionModel": "physics-contact-angle",
  "specialOrClutchMeter": "boost-stamina-gauge",
  "foulAndBoundaryRules": "arcade-enclosed-walls",
  "overtimeRule": "sudden-death-golden-goal",
  "aiTeammateAutonomy": "role-anchored-zones",
  "uniqueTwist": "Demolishing an opponent with a full-boost dash drops their boost energy onto the pitch as instant refill orbs."
}
```

## One-Shot Guardrails

- Scope Slice 1 to **1 clean rectangular or octagonal court/arena**, **1v1 or 2v2** maximum roster size, and **1 balanced athlete stat template** before introducing character archetypes.
- Include a crisp **3-2-1 kickoff countdown, goal explosion/freeze-frame (1.2s), automatic field reset, and match-end rematch button**.
- Draw unmistakable **ball ground shadow, trajectory curve trail, and goal-zone highlights** so depth and speed read at a glance.
- Defer season brackets, transfer markets, complex foul officiating, and custom stadium editors until a 2-minute exhibition match against AI feels genuinely competitive.

## Common AI Prototyping Pitfalls

1. **AI ball-chasing dogpile (bee-swarm soccer):** Assigning every AI agent the same "steer toward ball" behavior creates a motionless scrum in the corner.
   - *Fix:* Assign explicit dynamic roles — only the closest agent challenges the ball while teammates anchor defensive/passing home zones offset toward their own goal or open wing.
2. **Stuck ball in corners or dead-center stalemate:** Flat square corners trap elastic balls between two colliding players.
   - *Fix:* Chamfer or round all arena corners at 45 degrees and add a subtle corner-ejection impulse if the ball stays pinned near a boundary for >1 second.
3. **Unreadable AI difficulty (either helpless or frame-perfect):** Hard-tracking the ball's exact Y coordinate makes a Pong/Windjammers AI unbeatable, while pure lag makes it trivial.
   - *Fix:* Give AI a bounded reaction delay (`120–220ms`), finite sprint acceleration, and occasional aim variance rather than raw teleport-speed tracking.
4. **Mushy ball hits with no sense of strike power:** Plain circle-circle elastic collisions lack arcade punch.
   - *Fix:* Add 40–70ms hitstop on power shots, brief ball squash-stretch along the velocity vector, a trailing color smear tied to ball speed, and escalating crowd/synth chime pitch on rally chains.

# Bullet Heaven / Survivors (`bullet-heaven`)

- **Family:** `action-movement` (Action & Movement)
- **Roles:** `primary`, `mini-game`
- **Example Games:** Vampire Survivors, Brotato, Halls of Torment
- **Pairs Well With:** `roguelike-roguelite`, `auto-battler`, `deckbuilder`, `tower-defense`
- **Suggested Mini-Games:** `dice-slot-engine`, `inventory-packing`, `haggling-shop`, `crafting-forging`
- **Schema:** `schemas/genres/bullet-heaven.schema.json`

## Stage 1: Core Loop Questions

Lock the auto-combat feel, arena space, upgrade draft cadence, and run arc:

1. **Targeting Model (`targetingModel`)** — How much aiming responsibility sits with the player?
   - `fully-auto-weapons`: Zero manual firing; every weapon selects targets via its own rule (nearest, random, facing, orbital) so pure movement dominates (Vampire Survivors).
   - `auto-fire-with-manual-aim-toggle`: Weapons fire automatically while allowing optional mouse/stick aim override for precision sniping (Halls of Torment).
   - `directional-facing-triggers`: Auto-firing arcs align tightly with the player's current facing vector, rewarding weave-and-turn kiting.
   - `orbit-and-zone-auras`: Positioning shapes overlapping radial rings, trailing wakes, and orbiting saws.
2. **Arena Format (`arenaFormat`)** — How does space shape horde herding?
   - `infinite-wrapping-plane`: Endless tiled terrain encouraging long sweeping kiting arcs and landmark hunting (Vampire Survivors).
   - `bounded-wave-arena`: Tight boxed stadium where cornering pressure spikes sharply during each 30–60s wave (Brotato).
   - `corridor-horde-lane`: Constrained horizontal or vertical bridge pushing dense front-and-back pincer fights.
   - `multi-room-shrinking-ring`: Zone shrinks periodically around boss objectives, forcing players into the fray.
3. **Upgrade Draft Structure (`upgradeDraftStructure`)** — How do players assemble exponential builds?
   - `level-up-3-choice-cards`: Collecting XP gems fills a bar that pauses the action for a quick 3-card pick.
   - `between-wave-shop-draft`: Survive timed arena rounds, then spend harvested currency in a rerollable shop (Brotato).
   - `chest-evolution-synergies`: Elite drops open treasure chests granting multi-roll upgrades and weapon evolutions.
   - `level-draft-plus-boss-chests`: Instant level-up card choices paired with milestone boss chests that unlock evolved super-weapons.
4. **Run Duration (`runDurationMinutes`)** — How long is a complete survival arc (`2–45`, default `15`)?
   - Short punchy arcade runs (`3–8` min) are ideal for web prototypes; full content runs sit around `15–20` min.

## Stage 2: Tuning & Feel Knobs

Control power-fantasy scaling, draft agency, and 60fps swarm stability:

- **`maxWeaponSlots`** (`1–12`, default `6`) & **`maxPassiveSlots`** (`0–12`, default `6`): Caps build width so choices eventually shift from "take everything" to hard slot trade-offs.
- **`weaponEvolutionEnabled`** (`boolean`, default `true`): Pairing a maxed weapon + matching passive unlocks a dramatic screen-filling capstone upgrade—the signature dopamine spike of the genre.
- **`xpMagnetRadiusPx`** (`20–400`, default `85`): Tight base radius (`70–100px`) creates thrilling risk-reward dives back through hordes to scoop big gem clusters.
- **`draftChoicesCount`** (`2–5`, default `3`): Three choices balance speed and build synergy; four works well with larger item pools.
- **`draftMitigationTools`** (`reroll`, `banish`, `skip-for-heal`, `lock-slot`, default `["reroll", "banish"]`): Prevents bad RNG streaks from bricking an exciting build direction.
- **`enemySwarmCap`** (`30–1500`, default `300`): Hard simulation cap; despawn/reposition distant offscreen stragglers back onto the active spawn perimeter so pressure stays relentless without tanking frame rates.
- **`uniqueTwist` / `notes`**: Document unique twists (e.g., stopping movement overcharges fire rate, or herding enemies into a closed loop ignites the enclosed zone).

## Quick Presets

### Classic Endless Horde Ascent (Vampire Survivors-style)

```json
{
  "targetingModel": "fully-auto-weapons",
  "arenaFormat": "infinite-wrapping-plane",
  "upgradeDraftStructure": "level-draft-plus-boss-chests",
  "runDurationMinutes": 15,
  "maxWeaponSlots": 6,
  "maxPassiveSlots": 6,
  "weaponEvolutionEnabled": true,
  "xpMagnetRadiusPx": 85,
  "draftChoicesCount": 3,
  "draftMitigationTools": ["reroll", "banish", "skip-for-heal"],
  "enemySwarmCap": 400,
  "uniqueTwist": "Dashing leaves a temporary burning trail that pulls nearby XP gems along its wake."
}
```

### Tight Wave-Shop Brawler (Brotato-style)

```json
{
  "targetingModel": "fully-auto-weapons",
  "arenaFormat": "bounded-wave-arena",
  "upgradeDraftStructure": "between-wave-shop-draft",
  "runDurationMinutes": 10,
  "maxWeaponSlots": 6,
  "maxPassiveSlots": 12,
  "weaponEvolutionEnabled": false,
  "xpMagnetRadiusPx": 95,
  "draftChoicesCount": 4,
  "draftMitigationTools": ["reroll", "lock-slot"],
  "enemySwarmCap": 220,
  "uniqueTwist": "Combining two identical weapons merges them into a higher tier, freeing a slot for set-bonus traits."
}
```

## One-Shot Guardrails

- **Prototype Run Arc:** Compress Slice 1 into an exhilarating **3-minute survival run** (60s warm-up -> 60s swarm ramp + elite chest -> 60s horde climax + boss clear) so players experience full zero-to-god power scaling in one sitting.
- **Kit Budget:** Ship **4 distinct weapons** (nearest bolt, orbiting blades, directional whip/slash, AoE ground nova), **3 passive multipliers** (cooldown, area, magnet/speed), and **1 evolved super-weapon**.
- **Enemy Mix:** Limit Slice 1 to **3 horde types** (slow shambler, fast pack flanker, armored ring-spawning elite) spawned on a timeline schedule.
- **Gem Feedback:** Give XP gems a brief pop-away bounce before zipping into the player with rising pitch chimes—that sound alone sells the loop.

## Common AI Prototyping Pitfalls

1. **O(N^2) Collision Collapse:** Naive nested loops checking 300 enemies against 300 enemies (separation) and 150 projectiles plummet frame rates below 15fps. *Fix:* Partition entities into a simple fixed-cell spatial hash grid (`64px–96px` cells) each tick and check only neighboring 3x3 cells.
2. **XP Gem Lag Explosion:** Leaving 2,000 uncollected gems scattered across an infinite map lags rendering and collision. *Fix:* Merge excess nearby XP gems offscreen into single high-value "super gems" once active gem count exceeds ~200, and spawn occasional full-screen magnet pickups.
3. **Flat Power Curve (Boring Level-Ups):** Adding "+5% damage" on level-up feels invisible. *Fix:* Front-load dramatic qualitative upgrades (+1 projectile, +35% area, faster orbit speed, pierce +1) so every single level-up visually transforms the screen.
4. **Enemy Clump Teleporting / Solid Overlap:** Letting 50 enemies merge into 1 pixel hides their real count and deals instant burst damage. *Fix:* Enforce gentle soft-push separation via the spatial grid and apply a brief player damage invulnerability window (`250–400ms`) so touching a horde drains HP smoothly rather than deleting the player in 2 frames.
5. **Unbalanced XP Scaling Wall:** Exponential XP curves stall level-ups right when the player expects a rush. *Fix:* Start level 1->2 at just `5–8` kills (~6 seconds in) and use a gentle piecewise linear curve so upgrades fire every 10–25 seconds throughout the prototype.

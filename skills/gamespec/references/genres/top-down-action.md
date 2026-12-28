# Top-Down Action (`top-down-action`)

- **Family:** `action-movement` (Action & Movement)
- **Roles:** `primary`, `mini-game`
- **Example Games:** Hades, Hyper Light Drifter, Tunic
- **Pairs Well With:** `roguelike-roguelite`, `dungeon-crawler`, `extraction`, `survival-crafting`
- **Suggested Mini-Games:** `fishing-foraging`, `lockpicking-hacking`, `crafting-forging`, `haggling-shop`
- **Schema:** `schemas/genres/top-down-action.schema.json`

## Stage 1: Core Loop Questions

Define spacing, evasion, room flow, and attack telegraphing first:

1. **Combat Core (`combatCore`)** — What is the player's primary offensive rhythm?
   - `melee-combo-primary`: 2–3 hit directional melee arcs with a finisher cleave (Tunic / Zelda).
   - `melee-ranged-weave`: Alternating close sword strikes with ranged shots or casts that synergize (Hyper Light Drifter / Hades).
   - `ability-cooldown-brawler`: Basic attack woven with 2–3 distinct cooldown skills.
   - `single-weapon-precision`: Tight, deliberate single strikes where spacing and timing beat button mashing.
2. **Evasion Verb (`evasionVerb`)** — How does the player avoid incoming swings and projectiles?
   - `iframe-dash`: Snappy burst slide passing cleanly through hazards during brief invulnerability frames (Hades / HLD).
   - `directional-roll`: Committed dodge roll with end-lag punishing panic-spamming (Tunic).
   - `blink-teleport`: Instant spatial teleport crossing gaps or enemy silhouettes.
   - `shield-block-parry`: Directional guard absorbing hits and rewarding timed deflections.
3. **Encounter Structure (`encounterStructure`)** — How are fights framed and concluded?
   - `locked-arena-waves`: Doors seal while 2–3 escalating enemy waves spawn, unlocking on clear (Hades).
   - `seamless-overworld-packs`: Roaming enemy clusters integrated directly into explorable maps (Tunic).
   - `room-by-room-clear`: Discrete chamber encounters cleared sequentially without multi-wave reinforcements.
   - `boss-rush-duels`: Direct arena duels emphasizing multi-phase boss mastery (Furi / Titan Souls).
4. **Telegraph Style (`telegraphStyle`)** — How do enemies signal impending danger?
   - `ground-aoe-decals`: Filling red/amber floor shapes showing exact radius and detonation time.
   - `enemy-windup-flash`: Bright anticipation flash + pullback pose before lunging or swinging.
   - `direction-line-lasers`: Sightline beams locking onto player angle before firing.
   - `windup-plus-ground-decals`: Both actor windup flash and floor danger footprint for maximum clarity.

## Stage 2: Tuning & Feel Knobs

Tune responsiveness, forgiveness, and fight tempo:

- **`dashIFramesMs`** (`0–500`, default `160`): Invulnerability duration during dash/roll. `140–200ms` feels generous and crisp; under `100ms` demands strict timing.
- **`dashCooldownMs`** (`0–3000`, default `450`): Recovery between dashes. Combine short cooldowns (`300–500ms`) with slight end-lag or charge pips to discourage mindless infinite dashing.
- **`attackCommitment`** (`dash-cancelable`, `recovery-cancel-only`, `strict-full-commitment`, default `dash-cancelable`): `dash-cancelable` yields frantic arcade flow (Hades); `strict-full-commitment` forces deliberate reads (Tunic).
- **`aimSnapAssist`** (`none`, `soft-cone-magnetism`, `hard-target-lock`, default `soft-cone-magnetism`): A narrow `15–25°` melee cone snap stops frustrating 5-pixel misses on keyboard or gamepad.
- **`enemyKnockbackModel`** (`stagger-on-every-hit`, `poise-armor-threshold`, `wall-slam-bonus`, default `poise-armor-threshold`): Determines whether light enemies interrupt cleanly while armored brutes force respect.
- **`sustainEconomy`** (`consumable-flasks`, `room-clear-drops`, `damage-rally-lifesteal`, `no-mid-encounter-heal`, default `consumable-flasks`): Sets attrition pressure across sequential rooms.
- **`uniqueTwist` / `notes`**: Document standout hooks (e.g., sword slashes refill gun energy, dash-strikes pull foes inward, or parried bullets multiply damage).

## Quick Presets

### Kinetic Dash-Slasher (Hyper Light Drifter / Hades-style)

```json
{
  "combatCore": "melee-ranged-weave",
  "evasionVerb": "iframe-dash",
  "encounterStructure": "locked-arena-waves",
  "telegraphStyle": "windup-plus-ground-decals",
  "dashIFramesMs": 170,
  "dashCooldownMs": 380,
  "attackCommitment": "dash-cancelable",
  "aimSnapAssist": "soft-cone-magnetism",
  "enemyKnockbackModel": "wall-slam-bonus",
  "sustainEconomy": "room-clear-drops",
  "uniqueTwist": "Landing 3-hit melee combos recharges piercing rail-shot ammo, forcing aggressive close-range weaves."
}
```

### Deliberate Tactical Adventurer (Tunic-style)

```json
{
  "combatCore": "melee-combo-primary",
  "evasionVerb": "directional-roll",
  "encounterStructure": "seamless-overworld-packs",
  "telegraphStyle": "enemy-windup-flash",
  "dashIFramesMs": 190,
  "dashCooldownMs": 650,
  "attackCommitment": "recovery-cancel-only",
  "aimSnapAssist": "hard-target-lock",
  "enemyKnockbackModel": "poise-armor-threshold",
  "sustainEconomy": "consumable-flasks",
  "uniqueTwist": "Holding lock-on raises a directional shield that deflects arrows when timed within 150ms of impact."
}
```

## One-Shot Guardrails

- **Arena Scope:** Ship **1 crisp combat room** with **2–3 cover pillars/pits** and **3 escalating waves** (or 2 connected rooms ending in 1 mini-boss).
- **Enemy Budget:** Implement exactly **3 contrasting enemy roles**: a melee rusher, a telegraphed ranged turret/sniper, and a heavy AoE charger.
- **Player Kit:** Keep Slice 1 to **1 3-hit melee arc**, **1 secondary cast/shot**, and **1 dash with visual afterimage ghosts**.
- **Combat Juice:** Include `35–60ms` hitstop on heavy impacts, white hit-flash frames on damaged actors, directional knockback, and subtle camera nudge toward the swing vector.

## Common AI Prototyping Pitfalls

1. **Zero-Windup Contact Damage:** Enemies damaging the player instantly on overlap with no telegraph makes melee feel unfair and chaotic. *Fix:* Separate movement contact separation from actual attacks; every enemy hit needs a clear `300–650ms` anticipation windup before active hurt frames.
2. **Diagonal Speed Bug:** Adding raw X and Y movement inputs makes diagonal speed `1.414x` faster than cardinal speed. *Fix:* Always normalize the `(dx, dy)` movement vector before multiplying by speed.
3. **Enemies Stacking Into One Pixel:** Chasing the exact player coordinate causes 5 enemies to merge into an unreadable overlapping blob. *Fix:* Apply pairwise soft separation steering forces between nearby enemies so crowds fan out into legible flanks.
4. **Dash Clipping Through Walls:** Translating position by `dashDistance` in a single jump skips over thin walls or traps the player outside bounds. *Fix:* Apply dash as high velocity stepped through sub-stepped collision sweeps across the dash duration.
5. **Invisible Melee Arc Bounds:** Players can't tell why a swing whiffed or connected if there is no visual sweep. *Fix:* Draw a short-lived crescent/sector slash polygon (`100–140ms`) that accurately matches the actual distance + angle cone hitbox.

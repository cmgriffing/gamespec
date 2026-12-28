# Twin-Stick Shooter (`twin-stick-shooter`)

- **Family:** `action-movement` (Action & Movement)
- **Roles:** `primary`, `mini-game`
- **Example Games:** Enter the Gungeon, Geometry Wars, Nuclear Throne
- **Pairs Well With:** `roguelike-roguelite`, `bullet-hell-shmup`, `extraction`, `arcade-bounce-pinball`
- **Suggested Mini-Games:** `lockpicking-hacking`, `dice-slot-engine`, `inventory-packing`, `timing-bar-qte`
- **Schema:** `schemas/genres/twin-stick-shooter.schema.json`

## Stage 1: Core Loop Questions

Establish gun feel, firing cadence, defensive survival, and arena structure:

1. **Weapon Loadout Model (`weaponLoadoutModel`)** — How does the player manage and swap guns?
   - `single-upgradable-blaster`: One evolving core weapon upgraded through fire-rate, split-shot, or mode mods (Geometry Wars).
   - `two-weapon-swap`: Fast hot-swap between two distinct weapon slots with shared or paired ammo pools (Nuclear Throne).
   - `arsenal-wheel-ammo-pool`: Collecting many quirky guns each with finite ammo reserves (Enter the Gungeon).
   - `infinite-sidearm-plus-limited-power`: Reliable unlimited primary paired with scarce, high-impact power weapons.
2. **Reload Economy (`reloadEconomy`)** — What punctuates sustained firing?
   - `magazine-manual-reload`: Finite clip size creating tactical vulnerability beats during reloads.
   - `overheat-cooldown`: Heat gauge rewards controlled bursts and venting without hard clip stops.
   - `infinite-stream-no-reload`: Relentless nonstop bullet hose focused purely on arena positioning and score chains.
   - `active-reload-timing-bar`: Pressing reload inside a moving sweet-spot bar grants instant reload + brief damage boost.
3. **Defensive Tool (`defensiveTool`)** — How do players escape closing bullet curtains?
   - `dodge-roll-over-bullets`: Invulnerable dive that vaults directly over hostile shots (Enter the Gungeon).
   - `screen-blank-clear`: Limited panic pulse wiping all enemy projectiles on screen.
   - `directional-shield`: Arc barrier absorbing or reflecting bullets from the aimed direction.
   - `pure-footwork-weaving`: No i-frame escape—survival relies solely on crisp movement speed and cover (Nuclear Throne).
4. **Arena Flow (`arenaFlow`)** — How do combat spaces play out?
   - `single-score-arena`: Enclosed neon box with escalating geometric wave spawns and score multiplier chases.
   - `connected-combat-rooms`: Dungeon-style rooms locking during fights and opening toward reward/next chambers.
   - `scrolling-corridor-gauntlet`: Forward-pushing industrial halls with flanking ambushes.
   - `destructible-cover-rooms`: Soft walls, crates, and pillars that chip away under fire, steadily opening sightlines.

## Stage 2: Tuning & Feel Knobs

Sharpen projectile readability, gun punch, and aiming ergonomics:

- **`projectileSpeedRatio`** (`1–8`, default `3.2`): Player shot speed divided by player move speed. `2.5–4.0` feels punchy and legible; slow enemy bullets (`0.6–1.3x` player speed) keep weaving fair.
- **`spreadBloomModel`** (`pinpoint-laser`, `fixed-cone-spread`, `dynamic-sustained-bloom`, `pellet-pattern-fixed`, default `dynamic-sustained-bloom`): Controls shot grouping and distinguishes SMGs, shotguns, and precision rifles.
- **`recoilImpulse`** (`0–1`, default `0.25`): Physical pushback applied opposite the aim vector per shot. Subtle recoil (`0.15–0.3`) makes shotguns thunder; high recoil (`0.6+`) turns shooting into locomotion.
- **`aimLeadAssist`** (`none`, `subtle-reticle-magnet`, `auto-aim-toggle`, default `none`): Keep `none` on mouse; add `subtle-reticle-magnet` when prioritizing gamepad play.
- **`coverInteraction`** (`none`, `static-pillars`, `flippable-destructible-cover`, default `static-pillars`): Breaks up open bullet lanes and gives reloading a physical spatial anchor.
- **`enemyBulletContrast`** (`bright-core-dark-outline`, `color-coded-by-behavior`, `pulsing-neon-orbs`, default `bright-core-dark-outline`): Ensures hostile projectiles never vanish behind muzzle flashes or particle sparks.
- **`uniqueTwist` / `notes`**: Capture standout gunplay hooks (e.g., ricocheting shots double damage per bounce, or empty clips launch as explosive decoys).

## Quick Presets

### Dungeon Gunplay Brawler (Enter the Gungeon-style)

```json
{
  "weaponLoadoutModel": "infinite-sidearm-plus-limited-power",
  "reloadEconomy": "magazine-manual-reload",
  "defensiveTool": "dodge-roll-over-bullets",
  "arenaFlow": "destructible-cover-rooms",
  "projectileSpeedRatio": 3.4,
  "spreadBloomModel": "dynamic-sustained-bloom",
  "recoilImpulse": 0.28,
  "aimLeadAssist": "none",
  "coverInteraction": "flippable-destructible-cover",
  "enemyBulletContrast": "bright-core-dark-outline",
  "uniqueTwist": "Manually reloading an empty clip kicks the gun forward to reflect the nearest enemy bullet."
}
```

### Pure Arcade Neon Swarm (Geometry Wars-style)

```json
{
  "weaponLoadoutModel": "single-upgradable-blaster",
  "reloadEconomy": "infinite-stream-no-reload",
  "defensiveTool": "screen-blank-clear",
  "arenaFlow": "single-score-arena",
  "projectileSpeedRatio": 4.2,
  "spreadBloomModel": "fixed-cone-spread",
  "recoilImpulse": 0.1,
  "aimLeadAssist": "subtle-reticle-magnet",
  "coverInteraction": "none",
  "enemyBulletContrast": "pulsing-neon-orbs",
  "uniqueTwist": "Uncollected multiplier shards drift toward the nearest enemy, supercharging them if ignored too long."
}
```

## One-Shot Guardrails

- **Weapon Cap:** Build **2 starkly contrasting guns** for Slice 1 (e.g., rapid crisp carbine + punchy 5-pellet scattergun) so gun feel and reload pacing are immediately testable.
- **Enemy Cap:** Ship **3 legible archetypes**: a slow radial-burst shooter, a straight-line rusher, and a flanking sniper with a pre-shot laser line.
- **Arena Size:** Keep the arena to **1–1.5x viewport size** with 4 symmetrically placed cover blocks so sightlines and camera look-ahead shine immediately.
- **Tactile Feedback:** Prioritize muzzle flash frames, ejected shell particles, directional camera kick opposite aim, and crisp reload progress bar directly over the player character.

## Common AI Prototyping Pitfalls

1. **Unreadable Bullet Soup:** Drawing player bullets, enemy bullets, and hit sparks in similar hues makes hits feel random. *Fix:* Desaturate player tracers slightly, keep explosions brief and translucent, and render enemy bullets on the top layer with a bright white core and dark contrasting halo.
2. **Mouse Cursor vs. World Coordinate Offset:** When the camera scrolls or uses aim look-ahead, failing to convert screen mouse coordinates into world space breaks aim accuracy. *Fix:* Transform cursor `(clientX, clientY)` through inverse viewport scale and camera offset every frame (not just on `mousemove`).
3. **High-Speed Bullet Tunneling:** Fast projectiles moving `30px` per tick skip clean through `16px`-thick pillars or thin enemies. *Fix:* Perform segment-vs-circle / raycast sweep collision between `(prevX, prevY)` and `(x, y)` each tick.
4. **Spawn-On-Top Cheap Hits:** Spawning enemies directly on the player's current coordinates ruins score streaks. *Fix:* Enforce a minimum safe radius (`>= 220px`) from the player AND display a `600–900ms` floor warp-in ring before enemy hitboxes activate.
5. **Audio & Garbage-Collection Stutter:** Allocating new bullet objects every 60ms triggers GC pauses during intense waves. *Fix:* Pre-allocate a fixed-size typed projectile pool (e.g., 512 slots) and recycle inactive slots in place.

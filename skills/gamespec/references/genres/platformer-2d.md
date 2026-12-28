# 2D Platformer (`platformer-2d`)

- **Family:** `action-movement` (Action & Movement)
- **Roles:** `primary`, `mini-game`
- **Example Games:** Celeste, Super Meat Boy, Shovel Knight
- **Pairs Well With:** `roguelike-roguelite`, `metroidvania`, `rhythm`, `extraction`
- **Suggested Mini-Games:** `lockpicking-hacking`, `timing-bar-qte`, `arcade-bounce-pinball`, `fishing-foraging`
- **Schema:** `schemas/genres/platformer-2d.schema.json`

## Stage 1: Core Loop Questions

Ask these four questions to lock the Stage 1 playable loop before specifying deeper physics curves:

1. **Jump Arc Feel (`jumpProfile`)** — How should the basic jump behave when tapped vs. held?
   - `variable-height-crisp`: Releasing jump early cuts upward velocity sharply for tight micro-hops (Celeste / Super Meat Boy).
   - `fixed-arc-classic`: Committed full jump arcs where spacing and timing trump mid-air correction (Castlevania / Ghosts 'n Goblins).
   - `momentum-floaty`: Horizontal speed carries into graceful parabolic arcs with lower gravity (Sonic / Mario).
   - `heavy-weighty`: Grounded, short, punchy leaps emphasizing deliberate footing and combat positioning (Shovel Knight).
2. **Traversal Abilities (`movementAbilities`)** — Which active movement verbs exist beyond running and jumping? (Select zero or more.)
   - `double-jump`, `air-dash`, `wall-jump`, `wall-climb-grab`, `crouch-slide`, `grapple-swing`, `pogo-bounce`, `glide` (or `[]` for pure jump-only mastery).
3. **Hazard Lethality (`hazardLethality`)** — What happens when the player touches spikes, pits, or enemies?
   - `one-hit-instant-respawn`: Instant death with sub-300ms respawn to encourage rapid retry flow.
   - `heart-hp-with-iframes`: Multi-hit health bar with brief post-hit invulnerability frames.
   - `knockback-pit-reset`: Hit stun and knockback into safe respawn or lethal pits.
   - `shield-absorption`: Single regenerating or collectible shield buffers one mistake before death.
4. **Checkpoint Cadence (`checkpointStyle`)** — Where do failures send the player?
   - `per-screen-instant`: Every room or screen acts as a zero-friction spawn point.
   - `mid-level-flags`: Traditional checkpoint banners every 20–40 seconds of course.
   - `start-of-stage`: Full run retry for tight arcade mastery or speedrun stages.
   - `player-placed-anchor`: Player drops a tactical warp/respawn marker on solid ground.

## Stage 2: Tuning & Feel Knobs

Refine platformer game feel once the basic obstacle course is playable:

- **`coyoteTimeMs`** (`0–250`, default `100`): Grace period after walking off a ledge where jump still succeeds. Use `90–130ms` for precision platformers; `0–40ms` only for strict retro authenticity.
- **`jumpBufferMs`** (`0–250`, default `110`): Pre-touchdown input buffer so pressing jump slightly early fires immediately on landing. Keep between `90–140ms` to eliminate "my jump didn't register!" complaints.
- **`airControl`** (`0–1`, default `0.85`): Ratio of airborne horizontal acceleration to ground acceleration. `0.85–1.0` gives crisp modern control; `0.3–0.5` enforces committed momentum jumps.
- **`wallMechanics`** (`none`, `wall-slide-and-kick`, `stamina-wall-climb`, `sticky-wall-cling`, default `wall-slide-and-kick`): Controls vertical wall friction and push-off behavior.
- **`fallGravityMultiplier`** (`1–3.5`, default `1.65`): Extra downward gravity after the jump apex or on early button release. Values around `1.5–2.2` cure the classic "moon physics" prototype feel.
- **`apexHangBoost`** (`boolean`, default `true`): Briefly reduces gravity and slightly boosts horizontal speed when `|vy|` is near zero at the jump apex, making long gaps feel fair and heroic.
- **`uniqueTwist` / `notes`**: Capture signature mechanics outside standard enums (e.g., downward shovel pogo chains, dash-refresh crystals, or polarity-flipping platforms).

## Quick Presets

### Precision Gauntlet (Celeste-style)

```json
{
  "jumpProfile": "variable-height-crisp",
  "movementAbilities": ["air-dash", "wall-jump", "wall-climb-grab"],
  "hazardLethality": "one-hit-instant-respawn",
  "checkpointStyle": "per-screen-instant",
  "coyoteTimeMs": 100,
  "jumpBufferMs": 115,
  "airControl": 0.9,
  "wallMechanics": "stamina-wall-climb",
  "fallGravityMultiplier": 1.75,
  "apexHangBoost": true,
  "uniqueTwist": "Mid-air 8-directional dash resets on touching green crystal pickups or solid ground."
}
```

### Classic Action-Hopper (Shovel Knight-style)

```json
{
  "jumpProfile": "heavy-weighty",
  "movementAbilities": ["pogo-bounce"],
  "hazardLethality": "heart-hp-with-iframes",
  "checkpointStyle": "mid-level-flags",
  "coyoteTimeMs": 80,
  "jumpBufferMs": 95,
  "airControl": 0.72,
  "wallMechanics": "none",
  "fallGravityMultiplier": 1.5,
  "apexHangBoost": false,
  "uniqueTwist": "Downward aerial strikes bounce off spikes, foes, and destructible chests to cross wide chasms."
}
```

## One-Shot Guardrails

- **Room Budget:** Ship **3 consecutive screens** (or 1 scrolling 60-second course) showcasing teach -> test -> twist on a single movement ability.
- **Entity Budget:** Limit Slice 1 to **1 player controller**, **2 static/timed hazard types** (spikes + crumbling or moving platform), and **1 optional collectible/goal flag**.
- **Visual Clarity:** Render player, solid tiles, and lethal hazards as high-contrast procedural primitives with distinct silhouettes and squash-and-stretch deformation on jump/land.
- **Instant Restart:** Keep death-to-control latency under `350ms` with no modal game-over screens blocking retry rhythm.

## Common AI Prototyping Pitfalls

1. **Symmetric Moon Gravity:** Using identical upward and downward gravity makes jumps feel floaty and imprecise. *Fix:* Apply `fallGravityMultiplier` (`1.6x–2.0x`) on descent and cut upward velocity by ~50% on early jump release.
2. **Corner-Snagging AABBs:** Box colliders catching on tile seams or barely grazing ceiling corners kill momentum. *Fix:* Resolve X and Y axes separately on a fixed timestep, and add 3–5px upward corner-nudge when grazing a ceiling corner while rising.
3. **Frame-Rate Dependent Jump Heights:** Integrating velocity with variable `requestAnimationFrame` `dt` changes maximum jump height between 60Hz and 144Hz screens. *Fix:* Run physics on a fixed `1/60s` or `1/120s` accumulator step.
4. **Wall-Jump Magnet Trap:** Allowing immediate inward air steering after a wall kick lets players climb a single wall effortlessly without alternating surfaces. *Fix:* Lock horizontal steering briefly (`90–140ms`) immediately after a wall kick impulse.
5. **Unforgiving Spike Hitboxes:** Matching spike collision boxes 1:1 with visual triangles feels unfair when grazing empty air corners. *Fix:* Inset lethal hazard hitboxes by 20–30% relative to their drawn geometry.

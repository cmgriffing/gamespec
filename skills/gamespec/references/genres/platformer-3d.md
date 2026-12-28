# 3D Platformer (`platformer-3d`)

- **Family:** `action-movement` (Action & Movement)
- **Roles:** `primary`
- **Example Games:** Super Mario Odyssey, A Hat in Time, Pseudoregalia
- **Pairs Well With:** `metroidvania`, `exploration-walking-sim`, `sandbox-physics-toy`
- **Suggested Mini-Games:** `arcade-bounce-pinball`, `fishing-foraging`, `racing`, `timing-bar-qte`
- **Schema:** `schemas/genres/platformer-3d.schema.json`

## Stage 1: Core Loop Questions

Lock the core 3D spatial loop and landing clarity before adding collectible breadth:

1. **Course Structure (`courseStructure`)** — How is the 3D play space organized around player goals?
   - `open-collectathon-sandbox`: Open playground packed with visible landmarks and multi-path objectives (Super Mario Odyssey).
   - `linear-obstacle-gauntlet`: Focused point-A-to-point-B floating obstacle course (Super Mario 3D World / Crash).
   - `hub-and-stage-portals`: Central toybox hub branching into self-contained thematic courses (A Hat in Time).
   - `vertical-climb-tower`: Continuous upward ascent where missed jumps carry altitude-drop tension (Only Up / Getting Over It 3D).
2. **Movement Chain Style (`movementChainStyle`)** — How deep should movement skill expression go?
   - `expressive-combo-tech`: Chaining dive, bounce, wall-kick, and roll creates huge speed/distance payoffs (Odyssey / Pseudoregalia).
   - `simple-accessible-hops`: Clean jump + one helper verb tuned for broad readability.
   - `momentum-slope-flow`: Carving hills, ramps, and skate/slide inertia drives jump height and flow.
   - `parkour-wall-chains`: Linked wall-runs, vaults, and spring-kicks across vertical architecture.
3. **Moveset Kit (`movesetKit`)** — Which 3D traversal moves are included? (Select zero or more.)
   - `triple-jump`, `long-jump`, `air-dive-roll`, `ground-pound`, `wall-kick`, `backflip`, `glide-hover`, `grapple-tether`.
4. **Depth Readability Aid (`depthReadabilityAid`)** — How does the player judge exact 3D landing position mid-air?
   - `crisp-drop-shadow`: Dark unlit circular blob shadow projected straight down onto the surface directly underneath.
   - `projected-landing-ring`: High-contrast ring decal that shrinks or brightens as altitude decreases.
   - `vertical-laser-plumb`: Subtle vertical line connecting feet to the ground contact point.
   - `shadow-plus-elevation-ring`: Blob shadow combined with an altitude-scaling perimeter ring for high-altitude jumps.

## Stage 2: Tuning & Feel Knobs

Dial in 3D responsiveness, forgiveness, and chainable momentum:

- **`coyoteTimeMs`** (`0–250`, default `120`): Slightly wider than 2D (`110–150ms`) because 3D perspective hides exact foot-to-edge overlap.
- **`jumpBufferMs`** (`0–250`, default `130`): Essential for chaining triple-jumps and dive-rolls cleanly without losing sprint momentum.
- **`ledgeMantleMode`** (`none`, `auto-step-up`, `grab-and-climb`, `vault-preserve-momentum`, default `grab-and-climb`): Converts frustrating waist-high misses into satisfying recoveries.
- **`airTurnRate`** (`0.1–1`, default `0.7`): Controls how tightly the player can arc mid-air. Higher values (`0.75–0.95`) save frustrating 3D depth misses; lower values (`0.3–0.5`) reward deliberate launch angles.
- **`diveCancelChain`** (`boolean`, default `true`): Lets players cancel a mid-air dive into a bounce or roll recovery instead of eating a dead stop.
- **`slopeFrictionMode`** (`snappy-grip`, `steep-slide-trigger`, `momentum-skiing`, default `steep-slide-trigger`): Defines whether ramps behave as walkable stairs, controlled slide chutes, or speed-building launch hills.
- **`uniqueTwist` / `notes`**: Capture signature 3D toys (e.g., deployable mid-air bounce-hat, kick-boosting off any wall twice, or gravity-shift cubes).

## Quick Presets

### Expressive Movement Playground (Odyssey / Pseudoregalia-style)

```json
{
  "courseStructure": "open-collectathon-sandbox",
  "movementChainStyle": "expressive-combo-tech",
  "movesetKit": ["triple-jump", "long-jump", "air-dive-roll", "wall-kick", "backflip"],
  "depthReadabilityAid": "shadow-plus-elevation-ring",
  "coyoteTimeMs": 130,
  "jumpBufferMs": 140,
  "ledgeMantleMode": "vault-preserve-momentum",
  "airTurnRate": 0.78,
  "diveCancelChain": true,
  "slopeFrictionMode": "momentum-skiing",
  "uniqueTwist": "Tossing a hovering anchor disc mid-air creates a single-use bounce pad to extend wall-kick chains."
}
```

### Crisp Floating Gauntlet (3D Course-style)

```json
{
  "courseStructure": "linear-obstacle-gauntlet",
  "movementChainStyle": "simple-accessible-hops",
  "movesetKit": ["long-jump", "ground-pound", "glide-hover"],
  "depthReadabilityAid": "crisp-drop-shadow",
  "coyoteTimeMs": 120,
  "jumpBufferMs": 120,
  "ledgeMantleMode": "grab-and-climb",
  "airTurnRate": 0.88,
  "diveCancelChain": false,
  "slopeFrictionMode": "snappy-grip",
  "uniqueTwist": "Color-coded flip platforms toggle solid state every time the player triggers a jump."
}
```

## One-Shot Guardrails

- **Blockout Scope:** Build **1 compact floating playground** (~60m x 60m) with **3 distinct vertical routes** converging on **1 visible landmark trophy** (plus 3–5 optional coins/shards guiding sightlines).
- **Moveset Cap:** Implement **jump + 2 chainable moves** max (e.g., long-jump + wall-kick or air-dive + ledge-mantle) before expanding the kit.
- **Primitive Readability:** Use distinct color-coded box/cylinder geometry with grid or stripe shaders so players perceive scale, speed, and platform separation instantly.
- **Respawn Safety:** Falling into the void must smoothly snap back to the last safe grounded platform within `500ms` without reloading the scene.

## Common AI Prototyping Pitfalls

1. **Missing Direct Drop Shadow:** Real directional sunlight casts angled shadows that mislead players about where they will land. *Fix:* Always raycast straight down (`-Y`) from the player capsule and draw an unlit blob shadow or landing ring directly beneath them.
2. **World-Axis Steering Instead of Camera-Relative Input:** Pressing "W" moving along global `-Z` after orbiting the view immediately disorients players. *Fix:* Project the camera's forward and right vectors onto the horizontal XZ plane, normalize, and transform WASD/stick inputs through that basis.
3. **Moving Platform Slip-Off:** Standing on a translating or rotating platform while the platform slides out from under the player ruins 3D courses. *Fix:* Add the ground collider's frame displacement delta to the player position while grounded on a moving surface.
4. **Capsule Snagging on Vertical Wall Seams:** Standard physics capsules bounce awkwardly off sharp ledges or jitter when wedged between walls. *Fix:* Use a swept capsule controller with explicit step-up height and ledge-grab ray probes (chest + overhead clearance check).
5. **Blind Jumps Behind Geometry:** Static follow cameras clipping behind walls hide the character during critical landings. *Fix:* Pair with spring-arm collision pull-in in `coreSystems.camera` and keep Slice 1 architecture open-air rather than cramped indoor corridors.

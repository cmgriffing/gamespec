# Sandbox & Physics Toy (`sandbox-physics-toy`)

- **Family:** Sim, Sandbox & Management (`sim-sandbox-management`)
- **Roles:** `primary`, `overlay`, `mini-game`
- **Example Games:** Teardown, Noita (alchemy), People Playground
- **Pairs Well With:** `physics-puzzle`, `platformer-3d`, `survival-crafting`
- **Suggested Mini-Games:** `arcade-bounce-pinball`, `crafting-forging`, `physics-puzzle`
- **Schema:** `schemas/genres/sandbox-physics-toy.schema.json`

Open-ended systemic toys, emergent material/physics interactions, and expressive player-driven experiments.

## Stage 1: Core Loop Questions

1. **What underlying simulation substrate powers the toy?** (`simulationSubstrate`)
   - `rigid-body-2d` — crisp 2D collisions, hinges, springs, ragdolls, and contraptions (*People Playground*)
   - `rigid-body-3d` — 3D tumbling stacks, vehicles, and projectile knockback
   - `falling-sand-cellular` — pixel-by-pixel powders, liquids, gases, fire, and alchemy (*Noita*)
   - `destructible-voxels` — chunky volumetric blocks carved and collapsed structurally (*Teardown*)
   - `soft-body-and-springs` — squishy deformable jelly, cloth, ropes, and tension bridges
   - `fluid-and-particles` — SPH/grid liquids, pressure waves, and particle attraction toys
   - `hybrid-rigid-and-cellular` — solid interactive bodies interacting with pixel/fluid fields

2. **Which core tactile manipulation tools live in the player's hands?** (`interactionPalette`, pick `2`–`10`)
   - Options: `spawn-brush`, `grab-and-fling`, `weld-and-joints`, `explosives-impulse`, `heat-and-fire`, `electricity-signals`, `slice-and-demolish`, `gravity-manipulator`, `chemical-mixing`
   - *Tip:* Combine at least one **create** tool (`spawn-brush` or `weld-and-joints`) with one **perturb/destroy** tool (`grab-and-fling`, `explosives-impulse`, or `heat-and-fire`) so players immediately enjoy building and breaking.

3. **How much external goal structure wraps the toybox?** (`goalStructure`)
   - `pure-open-toybox` — zero fail states; pure expressive experimentation and chain reactions
   - `optional-challenge-prompts` — sandbox first, plus optional bite-sized prompt cards ("Launch dummy 80m", "Melt the vault")
   - `heist-or-demolition-objectives` — open-ended destruction routed toward timed extraction or target collapse (*Teardown*)
   - `emergent-survival-sandbox` — open systemic reactions paired with player avatar vulnerability

4. **How deeply do materials react to force, heat, electricity, or each other?** (`materialReactionDepth`)
   - `kinematic-only` — mass, friction, bounce, and joint physics without chemical state changes
   - `destructible-stress-thresholds` — materials snap, shatter, or crumble once impact impulse exceeds strength
   - `elemental-chemistry-matrix` — pairwise material rules (Oil + Fire → Flame + Smoke; Water + Lava → Obsidian + Steam)
   - `powered-contraption-circuits` — wires, switches, thrusters, pistons, and sensors chained into player machines

## Stage 2: Tuning & Feel Knobs

- **`materialCount`** (`integer`, `3`–`64`, default `8`): Number of distinct interactive elements or props in Slice 1; `6`–`10` tightly interconnected materials beat 50 shallow color swaps every time.
- **`destructionGranularity`** (`"none" | "pre-fractured-chunks" | "dynamic-stress-break" | "per-voxel-or-pixel"`, default `"dynamic-stress-break"`): Resolution of shattering, slicing, or erosion under stress.
- **`physicsFeelProfile`** (`"snappy-arcade" | "realistic-mass-ratios" | "bouncy-cartoon" | "chaotic-ragdoll"`, default `"snappy-arcade"`): Tunes restitution, damping, gravity scale, and impact exaggeration.
- **`quickResetWorkflow`** (`"single-key-scene-reset" | "undo-stack-and-reset" | "snapshot-save-slots"`, default `"undo-stack-and-reset"`): Essential friction-killer so players can blow up a contraption, press `R`, tweak one bolt, and blow it up again in 1 second.
- **`performanceBudgetCap`** (`object`: `{ "maxActiveEntities": 50..100000, "cleanupPolicy": "fifo-despawn" | "sleep-freeze-distant" | "merge-static-debris" | "hard-spawn-cap" }`, default `{ "maxActiveEntities": 600, "cleanupPolicy": "fifo-despawn" }`): Hard safety valve preventing giant chain reactions from freezing the browser tab.
- **`starterScenePresets`** (`integer`, `1`–`10`, default `3`): Pre-built interactive playgrounds loaded on launch so players feel the magic on the very first click before building anything themselves.
- **`uniqueTwist`** (`string`, optional): Signature anomalous rule, weird force field, or alchemical interaction.
- **`notes`** (`string`, optional): Additional fixed-timestep (`1/60s`), solver iteration, or reaction-table notes.

## Quick Presets

### Preset 1: Alchemical Falling-Sand Crucible (Noita-Inspired Cellular Toy)

```json
{
  "simulationSubstrate": "falling-sand-cellular",
  "interactionPalette": [
    "spawn-brush",
    "heat-and-fire",
    "explosives-impulse",
    "chemical-mixing"
  ],
  "goalStructure": "optional-challenge-prompts",
  "materialReactionDepth": "elemental-chemistry-matrix",
  "materialCount": 10,
  "destructionGranularity": "per-voxel-or-pixel",
  "physicsFeelProfile": "snappy-arcade",
  "quickResetWorkflow": "snapshot-save-slots",
  "performanceBudgetCap": {
    "maxActiveEntities": 40000,
    "cleanupPolicy": "sleep-freeze-distant"
  },
  "starterScenePresets": 3,
  "uniqueTwist": "Freezing any glowing alchemical reaction mid-chain crystallizes it into solid conductive glass that remembers its stored kinetic charge when shattered."
}
```

### Preset 2: Demolition Contraption Yard (2D Stress-Break Physics Toy)

```json
{
  "simulationSubstrate": "rigid-body-2d",
  "interactionPalette": [
    "spawn-brush",
    "grab-and-fling",
    "weld-and-joints",
    "explosives-impulse",
    "slice-and-demolish"
  ],
  "goalStructure": "pure-open-toybox",
  "materialReactionDepth": "destructible-stress-thresholds",
  "materialCount": 7,
  "destructionGranularity": "dynamic-stress-break",
  "physicsFeelProfile": "chaotic-ragdoll",
  "quickResetWorkflow": "undo-stack-and-reset",
  "performanceBudgetCap": {
    "maxActiveEntities": 500,
    "cleanupPolicy": "fifo-despawn"
  },
  "starterScenePresets": 3,
  "uniqueTwist": "Every welded joint visually glows from blue to white-hot as shear stress builds, letting players spot the exact load-bearing beam to snipe."
}
```

## One-Shot Guardrails

- **Launch straight into a loaded, juicy Starter Scene Preset** (e.g., a precariously stacked glass-and-TNT tower or a layered oil/water/gunpowder cavern) — never drop the player onto a blank empty canvas!
- **Cap Slice 1 to 6–10 materials/props with dense cross-interactions**: every material should react meaningfully with at least 2–3 others (e.g., Wood burns + floats; Oil spreads + ignites explosively; Water extinguishes + conducts sparks; Metal conducts + resists blasts).
- **Provide a single compact bottom/side tool dock** (`1`–`9` hotkeys, brush size wheel, `Space` pause/play, `R` instant reset to snapshot) so experimentation is effortless.
- **Enforce `performanceBudgetCap` on day one** (e.g., `240x160` cellular buffer or `<=500` rigid bodies with FIFO debris culling) so chaotic spam stays locked at 60 FPS.
- **Defer** custom scripting languages, workshop save-sharing portals, full 3D voxel raytracing, and 50-material encyclopedias.

## Common AI Prototyping Pitfalls

1. **Exploding Physics Solvers & Unstable Jittery Stacks:** Variable `dt` spikes or naive Euler integration cause stacked boxes to vibrate wildly and launch into orbit on frame 1. **Fix:** Run physics on a **fixed timestep accumulator** (`dt = 1/60`, clamped max frame delta `0.05s`, 4–8 constraint solver sub-steps) and enable body sleeping below low velocity thresholds.
2. **Directional Bias in Falling-Sand Cellular Automata:** Scanning cells strictly left-to-right makes sand and water drift diagonally right or teleport instantaneously downward. **Fix:** Iterate rows bottom-to-top for falling elements (top-to-bottom for rising gases), alternate left-to-right vs. right-to-left horizontal scan direction every tick, and tag updated cells with a `tickStamp` so no pixel moves twice per frame.
3. **Blank-Canvas Paralysis:** Launching into an empty gray rectangle with 8 unlabeled buttons makes players click twice and quit. **Fix:** Ship 3 curated, one-click `starterScenePresets` ("Domino Reactor", "Alchemical Volcano", "Glass Tower") designed to produce a dramatic 5-second chain reaction on the very first click.
4. **Infinite Debris Frame-Rate Meltdown:** Shattering a structure spawns 400 fragments, then another explosion spawns 4,000 more until the page crashes. **Fix:** Enforce a strict `maxActiveEntities` ring-buffer / FIFO despawn cap for transient debris particles and merge or freeze settled fragments after 3 seconds of rest.

# Metroidvania (`metroidvania`)

- **Family:** `action-movement` (Action & Movement)
- **Roles:** `primary`, `overlay`
- **Example Games:** Hollow Knight, Ori and the Will of the Wisps, Animal Well
- **Pairs Well With:** `platformer-2d`, `soulslike`, `top-down-action`, `action-rpg`
- **Suggested Mini-Games:** `lockpicking-hacking`, `crafting-forging`, `fishing-foraging`, `spatial-escape-puzzle`
- **Schema:** `schemas/genres/metroidvania.schema.json`

## Stage 1: Core Loop Questions

Focus on the macro world graph, ability locks, and discovery loop (pair with `platformer-2d` or `top-down-action` for moment-to-moment movement/combat):

1. **World Topology (`worldTopology`)** — How do zones connect and loop back on each other?
   - `spoke-and-hub`: Central town or nexus radiating outward into distinct wings that unlock return shortcuts (Hollow Knight / Dirtmouth).
   - `looping-interconnected-web`: Dense braided loops where every biome cross-connects into multiple neighbors (Super Metroid).
   - `vertical-layered-shaft`: Major elevator or abyssal shaft branching horizontally across depth tiers.
   - `open-nonlinear-sandbox`: Early multi-directional freedom where abilities can be discovered in varied orders (Animal Well).
2. **Gating Archetypes (`gatingArchetypes`)** — What kinds of locks tease unreachable paths and reward returning later? (Pick 1+.)
   - `movement-ability`: Double-jump, dash, wall-climb, or grapple barriers.
   - `combat-tool-weapon`: Cracked walls, shielded switches, or elemental seals requiring a new attack tool.
   - `environmental-key-switch`: One-way gates, levers, or region keys opening traversal shortcuts.
   - `knowledge-puzzle-gate`: Locks always passable in theory once the player learns a hidden rule or glyph ("Metroidbrainia").
3. **Map Discovery Model (`mapDiscoveryModel`)** — How does the player track explored spaces and unfinished exits?
   - `auto-fill-on-enter`: Rooms populate onto the minimap immediately upon entry with clear doorway stubs.
   - `cartographer-sketch-unlock`: Biome map starts hidden until finding a cartographer or map shrine, then updates at benches.
   - `fog-of-war-tile-reveal`: Fine-grained tile radius clears around the player to reward thorough corner-checking.
   - `minimal-no-minimap`: Pure spatial landmarks and diegetic signposts without a persistent map overlay.
4. **Save Station Model (`saveStationModel`)** — How do recovery, saving, and respawn tension work?
   - `sparse-benches-full-heal`: Distinct rest landmarks spaced 2–4 rooms apart that heal and checkpoint.
   - `frequent-room-checkpoints`: Low-friction checkpointing near tough rooms or bosses.
   - `save-anywhere-with-warp`: Flexible progress saving paired with a quick return-to-hub tool.
   - `diegetic-shrines-respawn-enemies`: Soulslike-adjacent shrines that restore health while resetting local threats.

## Stage 2: Tuning & Feel Knobs

Shape the exploration pacing and backtracking satisfaction:

- **`fastTravelCadence`** (`none`, `biome-hub-stations`, `any-save-point`, `consumable-home-warp`, default `biome-hub-stations`): Prevents mid-to-late-game traversal fatigue while keeping early shortcuts meaningful.
- **`sequenceBreakTolerance`** (`strict-linear-locks`, `light-skip-friendly`, `intentionally-open-sequence-breaks`, default `light-skip-friendly`): Determines whether clever pogoing, damage boosts, or wall jumps can bypass intended locks.
- **`secretDensity`** (`sparse-landmarks`, `moderate-breakable-walls`, `dense-layered-secrets`, default `moderate-breakable-walls`): Governs how often poking suspicious dead-ends pays off.
- **`mapPinningTools`** (`boolean`, default `true`): Lets players drop color-coded pins on locked doors or unreachable ledges so they remember why to return.
- **`backtrackingRewardStyle`** (`shortcuts-and-elevators`, `stat-upgrades-and-relics`, `ability-evolved-traversal`, `narrative-lore-secrets`, default `shortcuts-and-elevators`): Defines the emotional payoff of revisiting room #1 with late-game movement.
- **`deathReturnPenalty`** (`last-save-keep-map`, `corpse-run-currency`, `rollback-to-save-state`, `room-restart-no-loss`, default `last-save-keep-map`): Sets exploration dread without destroying map progress.
- **`uniqueTwist` / `notes`**: Document unique world-loop hooks (e.g., dual-phase map worlds, knowledge-only abilities, or time-looping map resets).

## Quick Presets

### Classic Ability-Gated Labyrinth (Hollow Knight-style)

```json
{
  "worldTopology": "spoke-and-hub",
  "gatingArchetypes": ["movement-ability", "environmental-key-switch"],
  "mapDiscoveryModel": "cartographer-sketch-unlock",
  "saveStationModel": "sparse-benches-full-heal",
  "fastTravelCadence": "biome-hub-stations",
  "sequenceBreakTolerance": "light-skip-friendly",
  "secretDensity": "moderate-breakable-walls",
  "mapPinningTools": true,
  "backtrackingRewardStyle": "shortcuts-and-elevators",
  "deathReturnPenalty": "corpse-run-currency",
  "uniqueTwist": "Resting at benches updates the hand-drawn map and lets players swap modular charm loadouts."
}
```

### Knowledge-First Toybox (Animal Well-style)

```json
{
  "worldTopology": "open-nonlinear-sandbox",
  "gatingArchetypes": ["movement-ability", "knowledge-puzzle-gate", "combat-tool-weapon"],
  "mapDiscoveryModel": "fog-of-war-tile-reveal",
  "saveStationModel": "frequent-room-checkpoints",
  "fastTravelCadence": "biome-hub-stations",
  "sequenceBreakTolerance": "intentionally-open-sequence-breaks",
  "secretDensity": "dense-layered-secrets",
  "mapPinningTools": true,
  "backtrackingRewardStyle": "ability-evolved-traversal",
  "deathReturnPenalty": "last-save-keep-map",
  "uniqueTwist": "Every traversal item doubles as an environmental puzzle toy with hidden multi-room interactions."
}
```

## One-Shot Guardrails

- **Micro-World Graph:** Cap Slice 1 at **6–8 interconnected rooms** arranged in a loop: Hub -> Teased Locked Gate -> Detour Wing -> **1 Permanent Ability Shrine** -> One-Way Shortcut Back -> Unlocked Gate -> Goal Room.
- **Ability Cap:** Grant exactly **1 transformative ability** in Slice 1 (e.g., Air Dash or Wall Jump) so the entire "see lock -> unlock tool -> return and breeze past" epiphany lands in under 3 minutes.
- **Map Clarity:** Implement a simple grid minimap showing visited rooms, current room dot, and color-coded unvisited doorway stubs.
- **Persistence Boundary:** Track room flags (opened shortcut gates, collected shrine, visited room IDs) in a clean serializable state object—skip full multi-biome save slots for Slice 1.

## Common AI Prototyping Pitfalls

1. **Linear Corridor Disguised as a Metroidvania:** Building 6 rooms in a straight line with a key at room 5 misses the genre's soul. *Fix:* Always sketch a cyclic room graph first—place the locked gate right next to the starting hub so the player sees it in the first 15 seconds, then loops back to open it.
2. **Softlock Traps After Entering a Pit:** Letting players drop into a room they lack the ability to exit traps the run. *Fix:* Verify every room's exit reachability against the minimum ability set required to enter it, or place an explicit one-way escape tunnel.
3. **Unreadable Ability Gates:** Making a dash-locked gap look almost jumpable wastes player time trying impossible jumps. *Fix:* Visually telegraph lock types unambiguously (e.g., glowing dash-barrier curtains, distinctly colored cracked blocks, or high ledges clearly 2.5x normal jump height).
4. **Forgotten Room Transition Spawns:** Hardcoding a single spawn coordinate per room teleports players to the wrong door when entering from the right vs. left. *Fix:* Key room transitions by explicit `(targetRoomId, targetDoorId)` pairs with short exit invulnerability so the player doesn't bounce back through the trigger.
5. **Amnesiac World Flags:** Respawning an unlocked shortcut lever or already-collected ability when re-entering a room breaks progression. *Fix:* Centralize persistent world state (`unlockedGates`, `abilities`, `visitedRooms`) outside room instantiation logic.

# Dungeon Crawler (`dungeon-crawler`)

- **Family:** RPG, Runs & Risk (`rpg-runs-risk`)
- **Roles:** `primary`, `overlay`
- **Example Games:** Darkest Dungeon, Etrian Odyssey, Legend of Grimrock
- **Pairs Well With:** `roguelike-roguelite`, `turn-based-rpg`, `top-down-action`, `survival-horror`
- **Suggested Mini-Games:** `lockpicking-hacking`, `inventory-packing`, `crafting-forging`, `dice-slot-engine`
- **Schema:** `schemas/genres/dungeon-crawler.schema.json`

## Stage 1: Core Loop Questions

Ask these 4 questions to shape the delving loop and subterranean pressure:

1. **Navigation Model (`navigationModel`)**: How does the player move through the labyrinth?
   - `grid-step-blobber` — First-person 90-degree tile steps and turns where the whole party moves as one unit (Etrian Odyssey / Grimrock).
   - `room-to-room-graph` — Node or doorway-based room exploration with distinct chamber events.
   - `free-roam-corridors` — Smooth real-time movement down twisting halls and vaults.
   - `side-view-rank-march` — Darkest Dungeon-style horizontal corridor marching in strict 4-slot party formation.
   - `tile-turn-roguelike` — Traditional top-down grid where every step advances enemy turns 1-for-1.

2. **Dungeon Generation (`dungeonGeneration`)**: How are floors constructed?
   - `handcrafted-floors` — Authored labyrinths featuring clever shortcuts, environmental clues, and secret walls.
   - `procedural-room-graphs` — Generated dungeon layouts mixing combat rooms, curio shrines, traps, and dead ends.
   - `hybrid-handcrafted-chunks` — Authored setpiece rooms stitched together procedurally for high layout quality.
   - `persistent-shifting-labyrinth` — Reusable floor layout whose walls, hazards, or ecology mutate between expeditions.

3. **Attrition Pressure (`attritionPressure`)**: What ticking resource forces the "push one more room vs. retreat to town" choice?
   - `torchlight-and-sanity` — Fading light amplifies danger and stress while tempting players with higher dark-loot rewards.
   - `food-and-supply-rations` — Steps and resting consume finite food, bandages, and keys packed before departure.
   - `limited-inventory-and-hp` — Tight pack forces dropping healing supplies to haul out treasure.
   - `escalating-floor-hazard` — Stalking FOE/reaper, rising poison mist, or collapsing ceiling drives forward urgency.
   - `key-and-shortcut-economy` — Spending rare keys and unlocking one-way doors defines delve pacing.

4. **Mapping & Fog (`mappingAndFog`)**: How is spatial discovery communicated?
   - `auto-reveal-minimap` — Tiles and room icons reveal automatically as you explore.
   - `line-of-sight-fog-of-war` — Dynamic vision rays illuminate corridors while dimming previously seen tiles.
   - `manual-cartography-notes` — Players place map markers, trap warnings, or wall lines themselves.
   - `darkness-cone-only` — No persistent minimap; orientation relies on torch radius and wall landmarks.
   - `unmapped-landmark-memory` — Distinct visual props and floor markings serve as spatial breadcrumbs.

## Stage 2: Tuning & Feel Knobs

- **`roomsPerFloor`** (`integer`, `4..60`, default `14`): Target floor footprint. Keep Slice 1 to 8–12 rooms or a `12x12` grid so the entire floor can be charted and beaten in 10 minutes.
- **`trapAndSecretDensity`** (`none` | `light-signposted` | `moderate-scoutable` | `high-deadly-oldschool`, default `moderate-scoutable`): Scouting or visual wall cracks make traps feel fair rather than arbitrary HP taxes.
- **`retreatAndShortcutModel`** (`elevator-checkpoints` | `unlockable-loopback-doors` | `escape-rope-item` | `push-to-boss-only` | `voluntary-retreat-anytime`, default `unlockable-loopback-doors`): One-way loopback doors deliver iconic dungeon-crawler relief.
- **`partyFormationDepth`** (`single-delver` | `front-and-back-rows` | `four-rank-position-skills` | `free-spatial-squad`, default `front-and-back-rows`): Tie skill range and enemy targeting directly to rank position.
- **`campAndRestModel`** (`none` | `limited-campfire-ambush-risk` | `safe-fountain-rooms` | `town-return-only`, default `limited-campfire-ambush-risk`): Resting should always carry either a supply cost or ambush hazard.
- **`doorAndLockProgression`** (`open-exploration` | `color-key-and-switch-gates` | `one-way-chutes-and-levers` | `cursed-seals-require-miniboss`, default `color-key-and-switch-gates`): Creates memorable spatial mental maps and backtracking payoffs.
- **`uniqueTwist`** (`string`): Signature dungeon hook (e.g., "Carving chalk runes onto dungeon walls permanently wards corridors on future expeditions").
- **`notes`** (`string`): Notes on curio interaction tables, FOE patrol patterns, or dungeon biome props.

## Quick Presets

### Preset 1: Torchlit Rank-March Attrition (Darkest Dungeon-style)

```json
{
  "navigationModel": "side-view-rank-march",
  "dungeonGeneration": "procedural-room-graphs",
  "attritionPressure": "torchlight-and-sanity",
  "mappingAndFog": "auto-reveal-minimap",
  "roomsPerFloor": 10,
  "trapAndSecretDensity": "moderate-scoutable",
  "retreatAndShortcutModel": "voluntary-retreat-anytime",
  "partyFormationDepth": "four-rank-position-skills",
  "campAndRestModel": "limited-campfire-ambush-risk",
  "doorAndLockProgression": "open-exploration",
  "uniqueTwist": "Snuffing the torch voluntarily boosts treasure yield and crit odds while empowering enemy stress attacks."
}
```

### Preset 2: First-Person Grid-Step Blobber (Etrian Odyssey / Grimrock-style)

```json
{
  "navigationModel": "grid-step-blobber",
  "dungeonGeneration": "handcrafted-floors",
  "attritionPressure": "food-and-supply-rations",
  "mappingAndFog": "auto-reveal-minimap",
  "roomsPerFloor": 12,
  "trapAndSecretDensity": "moderate-scoutable",
  "retreatAndShortcutModel": "unlockable-loopback-doors",
  "partyFormationDepth": "front-and-back-rows",
  "campAndRestModel": "safe-fountain-rooms",
  "doorAndLockProgression": "color-key-and-switch-gates",
  "uniqueTwist": "Visible high-threat guardian monsters patrol set tile routes on the minimap; players must lure or slip past them using floor switches."
}
```

## One-Shot Guardrails

- **Build 1 complete floor (8–12 rooms or ~12x12 tiles) with 1 locked shortcut door, 2 curio/trap types, 3 enemy types, and 1 floor guardian** before expanding to multi-floor towers.
- **Make spatial orientation effortless**: for grid-step blobbers, always render a persistent top-right minimap with a clear directional player arrow and visited-tile shading.
- **Keep supply prep brisk**: give players 3–4 clear expedition supplies (Torches, Rations, Keys, Bandages) instead of a 30-item shop catalog.
- **Give every dead-end room a payoff** (curio cache, lore shrine, lever, or shortcut) so exploration never feels wasted.

## Common AI Prototyping Pitfalls

1. **Corridor soup where every tile looks identical** — First-person or top-down gray hallways cause instant disorientation. *Fix:* Add distinct room landmarks (color-coded banners, statues, cracked floor decals) and render an always-visible minimap with room-type icons.
2. **Purely punishing traps with zero counterplay** — Random unavoidable damage on walking into a tile feels cheap. *Fix:* Add subtle floor tells, a scouting check, or a disarm/timing interaction so attentive players can bypass or profit from traps.
3. **Empty backtracking walks** — Long corridors with nothing happening once cleared kill pacing. *Fix:* Place unlockable shortcut doors looping back near the entrance or allow quick-travel clicks between cleared rooms on the minimap.
4. **Disconnected procedural grids or trapped spawn tiles** — Naive cellular automata or random room placement leaves unreachable keys behind locked doors. *Fix:* Run a flood-fill reachability verifier ensuring every key is reachable *before* the door it unlocks.

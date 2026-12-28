# City & Base Builder (`city-base-builder`)

- **Family:** Sim, Sandbox & Management (`sim-sandbox-management`)
- **Roles:** `primary`, `overlay`
- **Example Games:** Frostpunk, Against the Storm, Mini Motorways
- **Pairs Well With:** `roguelike-roguelite`, `tower-defense`, `colony-sim`, `survival-crafting`
- **Suggested Mini-Games:** `inspection-paperwork`, `haggling-shop`, `crafting-forging`
- **Schema:** `schemas/genres/city-base-builder.schema.json`

Spatial zoning, adjacency synergies, infrastructure utilities, and defensive or civic growth.

## Stage 1: Core Loop Questions

1. **What spatial layout grid or geometry governs placement?** (`placementTopology`)
   - `square-grid` — classic tile-aligned blocks, streets, and rectilinear districts
   - `hex-grid` — six-neighbor adjacency puzzles and organic clusters
   - `radial-rings` — concentric zones radiating around a central core (e.g., *Frostpunk* generator)
   - `freeform-snap` — free placement with magnetic snap guides or radius rings
   - `node-and-link` — abstract hubs connected by roads, bridges, or transit lines

2. **How do buildings appear on the map?** (`zoningVsPlopping`)
   - `direct-plop` — player places exact buildings with fixed costs and immediate effects
   - `zoned-organic-growth` — player paints residential/commercial/industrial zones that develop automatically
   - `hybrid-plop-and-zone` — painted zones paired with hand-placed civic landmarks and utilities
   - `card-drafted-blueprints` — limited pools of drafted building blueprints per cycle or run

3. **What core resource engine drives expansion?** (`coreResourceLoop`)
   - `civic-tax-and-upkeep` — population pays tax while demanding civic services and maintenance
   - `raw-to-refined-materials` — wood/stone/ore harvested locally and upgraded into complex goods
   - `heat-or-energy-survival` — fuel and generator output sustaining life against harsh exposure
   - `worker-allocation-slots` — assigning finite citizens across buildings to balance output
   - `traffic-flow-routing` — connecting origins and destinations without gridlock collapse

4. **What geometric puzzle prevents players from spamming buildings anywhere?** (`spatialConstraint`)
   - `adjacency-synergies` — neighbor bonuses and pollution penalties dictate tight district puzzles
   - `utility-radius-coverage` — heat, power, or service auras force compact concentric packing
   - `road-network-connectivity` — travel distance and congestion bind every structure to the network
   - `limited-buildable-footprint` — islands, cliffs, or glades make every single tile precious
   - `hostile-perimeter` — outer edges require walls, towers, or choke points to hold against threats

## Stage 2: Tuning & Feel Knobs

- **`utilityNetworks`** (`array` of `"roads" | "power" | "water" | "heat" | "oxygen" | "morale-aura" | "defense-coverage"`, default `["roads", "power"]`): Infrastructure layers that propagate connectivity or coverage fields.
- **`adjacencyBonusModel`** (`"none" | "positive-synergy-only" | "synergy-and-pollution-penalties" | "district-threshold-bonuses"`, default `"synergy-and-pollution-penalties"`): Governs whether placement is pure optimization synergy or trade-off management (e.g., factories boost warehouses but sicken housing).
- **`threatPressure`** (`"none-cozy" | "escalating-weather-storms" | "periodic-raids" | "citizen-unrest-impatience" | "resource-depletion"`, default `"escalating-weather-storms"`): Pressure curve forcing players to build resiliently rather than greedily.
- **`relocationPolicy`** (`"free-move" | "demolish-full-refund" | "demolish-partial-refund" | "permanent-commitment"`, default `"demolish-partial-refund"`): Sets how forgiving early layout mistakes are.
- **`starterFootprintTiles`** (`integer`, `16`–`4096`, default `256`): Buildable cell budget for the opening slice; tighter footprints (64–256) intensify adjacency puzzles immediately.
- **`expansionUnlockModel`** (`"tech-tree" | "milestone-tiers" | "roguelite-blueprint-draft" | "territory-claims"`, default `"milestone-tiers"`): How new buildings or sectors unlock during play.
- **`uniqueTwist`** (`string`, optional): Signature spatial rule, terrain shift, or civic dilemma.
- **`notes`** (`string`, optional): Additional resource ratio, map generation, or overlay notes.

## Quick Presets

### Preset 1: Frozen Ring Outpost (Radial Heat-Survival Builder)

```json
{
  "placementTopology": "radial-rings",
  "zoningVsPlopping": "direct-plop",
  "coreResourceLoop": "heat-or-energy-survival",
  "spatialConstraint": "utility-radius-coverage",
  "utilityNetworks": ["heat", "roads", "morale-aura"],
  "adjacencyBonusModel": "positive-synergy-only",
  "threatPressure": "escalating-weather-storms",
  "relocationPolicy": "demolish-partial-refund",
  "starterFootprintTiles": 120,
  "expansionUnlockModel": "tech-tree",
  "uniqueTwist": "Overdriving the central furnace expands heat by one ring for 30 seconds, but builds stress cracks that force emergency repair crews."
}
```

### Preset 2: Hex District Tactician (Cozy-Tense Adjacency Puzzle)

```json
{
  "placementTopology": "hex-grid",
  "zoningVsPlopping": "card-drafted-blueprints",
  "coreResourceLoop": "raw-to-refined-materials",
  "spatialConstraint": "adjacency-synergies",
  "utilityNetworks": ["roads", "water", "morale-aura"],
  "adjacencyBonusModel": "synergy-and-pollution-penalties",
  "threatPressure": "citizen-unrest-impatience",
  "relocationPolicy": "permanent-commitment",
  "starterFootprintTiles": 91,
  "expansionUnlockModel": "roguelite-blueprint-draft",
  "uniqueTwist": "Every 3 minutes the council demands one new civic decree that rewrites a single adjacency rule (e.g., Taverns now boost Workshops instead of Housing)."
}
```

## One-Shot Guardrails

- **Cap Slice 1 to 6–8 distinct building types** (1–2 producers, 1 housing, 1 utility hub, 1 road/connector, 1 synergy landmark, 1 threat counter).
- **Keep the starter map compact (e.g., 12x12 to 20x20 grid or 3–4 radial rings)** so the entire settlement is visible without heavy scrolling and spatial squeeze happens within 3 minutes.
- **Limit resource types to 3–4 core counters** (e.g., Wood, Food, Fuel, Workers) with clear net-per-minute delta indicators (`+4/m`, `-2/m`).
- **Provide live ghost-placement preview badges** showing exact adjacency bonuses (`+2`, `-1`) and coverage rings *before* the player clicks.
- **Defer** individual citizen pathfinding simulation, multi-layer underground pipes, custom road splines, and 40-node tech trees.

## Common AI Prototyping Pitfalls

1. **No Placement Preview Feedback:** Players place a building blind and only find out afterward whether it connected to power or got a synergy bonus. **Fix:** Render a tinted footprint ghost plus floating `+`/`-` synergy connectors on affected neighbors while hovering prior to click.
2. **Graph Connectivity Bugs on Demolish:** Removing a single road or power pole leaves downstream buildings falsely powered because traversal only runs on build, not demolish. **Fix:** Recompute utility connectivity cleanly via a single BFS/flood-fill from source hubs on every topology mutation (cheap on <500 tiles).
3. **Flat Placement with Zero Trade-offs:** Every building produces positive output regardless of location, turning the city builder into a clicker. **Fix:** Enforce at least one hard spatial trade-off in Slice 1 (e.g., coal plants generate heat/power but emit a 2-tile smog penalty on adjacent housing).
4. **Unreadable Overlay Clutter:** Showing heat, power, morale, and resources all at once creates rainbow noise. **Fix:** Provide clean single-key overlay toggles (`1: Default`, `2: Utility Coverage`, `3: Adjacency/Pollution`) with high-contrast legend bars.

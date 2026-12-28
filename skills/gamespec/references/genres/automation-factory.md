# Automation & Factory (`automation-factory`)

- **Family:** Sim, Sandbox & Management (`sim-sandbox-management`)
- **Roles:** `primary`, `overlay`
- **Example Games:** Factorio, Shapez 2, Opus Magnum
- **Pairs Well With:** `tower-defense`, `idle-incremental`, `city-base-builder`, `survival-crafting`
- **Suggested Mini-Games:** `inventory-packing`, `sokoban-logic-puzzle`, `crafting-forging`
- **Schema:** `schemas/genres/automation-factory.schema.json`

Resource extraction, transport logistics, machine throughput ratios, and recursive production chains.

## Stage 1: Core Loop Questions

1. **How do items move physically between machines?** (`transportModel`)
   - `conveyor-belts` — continuous directional belts carrying visible item streams (*Shapez 2*)
   - `inserter-arms-and-belts` — lanes plus articulated arms picking/placing into machines (*Factorio*)
   - `pipes-and-fluids` — pressurized pipe networks carrying continuous liquid/gas rates
   - `logistic-drones` — point-to-point autonomous bots trading belt spaghetti for power/charging limits
   - `rail-and-trains` — bulk scheduled hauling across distant outposts
   - `programmable-arms` — step-sequenced mechanical arms on a tight puzzle board (*Opus Magnum*)
   - `abstract-links` — node-and-wire flow graphs focused on ratio math over tile routing

2. **How deep is the target resource chain from raw input to finished product?** (`resourceChainDepth`, `2`–`12`)
   - `3`–`4` tiers is ideal for Slice 1 (e.g., Raw Ore → Ingot → Gear/Wire → Assembly Pack) so ratio bottlenecks emerge without sprawling into 50 recipes.

3. **Do resource nodes run dry over time?** (`extractionModel`)
   - `infinite-nodes` — focus purely on throughput, compactness, and belt architecture
   - `depleting-patches` — force periodic expansion and outposting as starter veins exhaust
   - `renewable-synthesis` — loops feed back into cultivating or synthesizing more base inputs
   - `abstract-spawners` — fixed edge portals or input dispensers on a puzzle board

4. **How does the factory prove success and unlock the next milestone?** (`productionGoal`)
   - `throughput-per-minute` — sustain `X items/min` into the hub for a continuous verification window
   - `cumulative-quota-delivery` — deliver `N` total units to complete a contract tier
   - `science-pack-research` — feed multi-color packs into labs to unlock recipes and faster belts
   - `exact-shape-or-molecule-assembly` — cut, rotate, stack, or bond inputs to match a target blueprint
   - `profit-export` — ship finished goods for money reinvested into machines and land

## Stage 2: Tuning & Feel Knobs

- **`bottleneckFeedback`** (`"visual-belt-backup" | "machine-status-lights" | "items-per-minute-inspector" | "flow-heatmap-overlay" | "combined-visual-and-telemetry"`, default `"combined-visual-and-telemetry"`): How starved inputs, full output buffers, and ratio mismatches jump out visually.
- **`blueprintCopyPaste`** (`boolean`, default `true`): Lets players select, rotate, and stamp working sub-factories instead of tediously hand-rebuilding identical lines.
- **`powerNetwork`** (`"none" | "global-capacity-pool" | "pole-grid-coverage" | "fuel-fed-machines" | "torque-and-shafts"`, default `"global-capacity-pool"`): Coupling energy supply to machine speed creates brownout management tension; `"none"` keeps the game pure spatial logistics.
- **`wasteOrByproducts`** (`"none" | "solid-slag-disposal" | "fluid-or-heat-venting" | "pollution-aggro" | "recyclable-secondary-outputs"`, default `"none"`): Forces players to design output sinks or recycling loops so secondary outputs don't deadlock the line.
- **`splitterAndFilterLogic`** (`"basic-mergers-splitters" | "item-filters-and-priority" | "circuit-signals-and-combinators"`, default `"item-filters-and-priority"`): Controls how expressive lane balancing, mixed-belt sorting, and conditional control can get.
- **`gridFootprintScale`** (`"micro-puzzle-board" | "compact-single-screen" | "chunked-expanding-map"`, default `"compact-single-screen"`): Decides whether space constraint is puzzle-tight or expansive.
- **`uniqueTwist`** (`string`, optional): Signature processing verb (e.g., shape cutting/stacking, thermal tempering, musical rhythm sync).
- **`notes`** (`string`, optional): Additional tick-rate, belt lane count, or recipe ratio notes.

## Quick Presets

### Preset 1: Pure Belt Logistics Lab (Shapez-Inspired Throughput)

```json
{
  "transportModel": "conveyor-belts",
  "resourceChainDepth": 4,
  "extractionModel": "infinite-nodes",
  "productionGoal": "throughput-per-minute",
  "bottleneckFeedback": "combined-visual-and-telemetry",
  "blueprintCopyPaste": true,
  "powerNetwork": "none",
  "wasteOrByproducts": "none",
  "splitterAndFilterLogic": "item-filters-and-priority",
  "gridFootprintScale": "compact-single-screen",
  "uniqueTwist": "Every belt tile can be upgraded into an elevated bridge only in straight segments, turning multi-resource crossings into compact 3D weave puzzles."
}
```

### Preset 2: Ash & Slag Foundry (Industrial Survival Factory)

```json
{
  "transportModel": "inserter-arms-and-belts",
  "resourceChainDepth": 3,
  "extractionModel": "depleting-patches",
  "productionGoal": "science-pack-research",
  "bottleneckFeedback": "machine-status-lights",
  "blueprintCopyPaste": true,
  "powerNetwork": "pole-grid-coverage",
  "wasteOrByproducts": "solid-slag-disposal",
  "splitterAndFilterLogic": "basic-mergers-splitters",
  "gridFootprintScale": "chunked-expanding-map",
  "uniqueTwist": "Smelters emit hot slag that jams outputs if unrouted, but crushing slag back into concrete doubles belt build speed."
}
```

## One-Shot Guardrails

- **Cap Slice 1 to 2 raw resources, 4–5 recipes (depth 3–4), and 5–6 placeable entities** (`Extractor`, `Belt`, `Splitter/Merger`, `Processor/Assembler`, `Hub Sink`, plus `Underground/Bridge` or `Power Generator`).
- **Use a deterministic fixed simulation tick (e.g., 10–20 ticks/sec) with interpolated rendering** so throughput math (`items/sec`) is exact and never drifts with frame rate.
- **Keep belts single-lane in Slice 1** (one item track per belt tile) unless dual-lane sushi belts are explicitly the core hook.
- **Show clear machine status lights** (Green = running, Yellow = output blocked, Red = missing input / no power) and exact craft times (`2.0s`) on hover.
- **Defer** fluid dynamics, train signaling, programmable circuit combinators, and infinite chunk streaming until the 3-tier belt loop feels buttery smooth.

## Common AI Prototyping Pitfalls

1. **Order-of-Update Belt Teleportation & Clumping:** Updating belt tiles in naive row-major grid order moves an item multiple tiles in a single tick when traveling right/down, while freezing or clumping items traveling left/up. **Fix:** Update belts in **topological downstream-to-upstream order** (or double-buffer tile slots / track per-item `movedThisTick` flags) so every item advances at most one step per tick consistently in all 4 cardinal directions.
2. **Opaque Throughput Ratios:** Machines silently craft without showing inputs/outputs per minute, making ratio optimization guesswork. **Fix:** Display explicit `in -> out (items/min)` badges on recipes and a live rolling-window throughput counter at the delivery hub.
3. **Clunky Belt Placement UX:** Requiring players to manually rotate and click every single belt tile kills joy immediately. **Fix:** Implement click-and-drag auto-orienting belt drawing (`R` to rotate, right-click to delete) with automatic corner turns inferred from cursor drag direction.
4. **Deadlocked Loops Without Easy Recovery:** One wrong item enters a machine input and permanently bricks the line with no way to clear it. **Fix:** Allow instant hover-clear (`X` / right-click) or a trash/incinerator tile, and reject non-matching items cleanly at machine input ports.

# Inventory Packing (`inventory-packing`)

- **Family:** Social & Micro/Mini-Game (`social-minigame`)
- **Roles:** `primary`, `overlay`, `mini-game`
- **Example Games:** Backpack Hero, Backpack Battles, Dredge Cargo
- **Pairs Well With:** `extraction`, `roguelike-roguelite`, `survival-horror`, `auto-battler`
- **Suggested Mini-Games:** `haggling-shop`, `crafting-forging`, `dice-slot-engine`
- **Schema:** `schemas/genres/inventory-packing.schema.json`

Spatial grid-tetris item organization where polyomino fitting, 90-degree rotation, directional adjacency synergies, and weight or overflow trade-offs turn looting into a juicy puzzle.

## Stage 1: Core Loop Questions

1. **What are the starting grid dimensions?** (`gridDimensions`: `{ columns, rows }`)
   - **Compact (`4x4` or `5x4`)**: Tight, immediate friction from the very first loot drop—ideal for embedded mini-games or Slice 1.
   - **Standard (`6x5` or `7x5`)**: Room for 8–12 items and meaningful adjacency clusters (Backpack Hero / Resident Evil).
   - **Cargo Hold (`8x6`+)**: Larger haul planning suited for extraction runs with big awkward trophies (Dredge).

2. **What geometric footprints do items use?** (`itemShapes`)
   - `rectangles-only`: Clean `1x1`, `1x3`, `2x2`, `2x3` blocks (Resident Evil 4 briefcase).
   - `polyominoes-tetris`: `L`, `T`, `Z`, and `+` shapes demanding clever interlocking (Dredge / Backpack Battles).
   - `irregular-with-dead-cells`: Shapes with hollow gaps or required empty buffer tiles around them.
   - `mixed-rectangles-and-polyominoes`: Rectangular staples paired with awkward high-value polyomino treasures.

3. **Can players rotate items in 90-degree increments?** (`rotationAllowed`)
   - `true`: Satisfying spatial fitting and enables directional synergy rules ("buffs items to the right" / "points upward").
   - `false`: Strict orientation constraint (e.g., weapons must stay upright, or top-row-only helmets) turning layout into a pure slot puzzle.

## Stage 2: Tuning & Feel Knobs

- **`adjacencyBonuses`** (`boolean`, default `true`): The secret sauce elevating grid-tetris from chores into build-crafting. Show live glowing star/connector previews *while dragging* an item.
- **`weightLimit`** (`{ enabled, maxWeight, encumbranceBehavior }`): Optional secondary mass axis (`hard-block` | `speed-penalty` | `stamina-drain` | `value-risk`, default `speed-penalty`). Great for extraction/survival-horror; keep `enabled: false` in pure synergy battlers so players focus on spatial combos.
- **`overflowHandling`** (`drop-or-leave-behind` | `temporary-staging-tray` | `auto-sell-scrap` | `encumbered-overflow-slot` | `destroy-on-close`, default `drop-or-leave-behind`): Always provide a temporary drag/staging tray *during* reorganization so players can rearrange freely before committing what gets left behind.
- **`gridExpansionModel`** (`fixed-size` | `unlock-cells-per-level` | `nested-pouch-containers` | `purchasable-bag-modules`, default `fixed-size`): Letting players pick which 2–3 new cells to unlock per level (Backpack Hero) turns bag shape itself into a strategic choice.
- **`damagedOrBlockedCells`** (`boolean`, default `false`): Hull damage, rot, or awkward container corners carve dead squares that reshape packing mid-run.
- **`autoSortAssist`** (`boolean`, default `false`): Usually keep `false` when packing *is* the fun; enabling auto-sort removes the tactile puzzle.
- **`uniqueTwist`** (`string`): Signature spatial rule (e.g., fragile potions shatter if placed beneath heavy metal items, or heat-emitting relics cook adjacent raw fish into higher-value meals).

## Quick Presets

### Preset 1: Synergy Build-Craft Backpack (Backpack Hero / Battles)
```json
{
  "gridDimensions": {
    "columns": 6,
    "rows": 5
  },
  "itemShapes": "mixed-rectangles-and-polyominoes",
  "rotationAllowed": true,
  "adjacencyBonuses": true,
  "weightLimit": {
    "enabled": false
  },
  "overflowHandling": "temporary-staging-tray",
  "gridExpansionModel": "unlock-cells-per-level",
  "damagedOrBlockedCells": false,
  "autoSortAssist": false,
  "uniqueTwist": "Items specify star-pattern synergy cells that rotate with the item, turning orientation into a combo multiplier puzzle."
}
```

### Preset 2: Tense Extraction Cargo Hold (Dredge-Style)
```json
{
  "gridDimensions": {
    "columns": 7,
    "rows": 5
  },
  "itemShapes": "polyominoes-tetris",
  "rotationAllowed": true,
  "adjacencyBonuses": false,
  "weightLimit": {
    "enabled": true,
    "maxWeight": 40,
    "encumbranceBehavior": "speed-penalty"
  },
  "overflowHandling": "drop-or-leave-behind",
  "gridExpansionModel": "fixed-size",
  "damagedOrBlockedCells": true,
  "autoSortAssist": false,
  "uniqueTwist": "Taking hull damage marks random hold cells as flooded, forcing you to jettison or reshuffle cargo mid-voyage."
}
```

## One-Shot Guardrails

- **Start with a `5x4` or `6x5` grid and 8–12 distinct item templates** covering 4–5 footprints (`1x1`, `1x2`, `2x2`, `L`, `T`) and 3 synergy keywords if `adjacencyBonuses: true`.
- **Implement swap-on-drop and a staging tray in Slice 1.** If dropping item A onto a single overlapping item B rejects the move instead of picking up B into the cursor, packing immediately feels clunky.
- **Make rotation frictionless** (`R` key + Right-Click while dragging) with crisp pivot centering under the pointer.
- **Skip nested bags inside bags** (`nested-pouch-containers`) in Slice 1—focus all polish on single-grid drag-and-drop feel and clear synergy visualization.

## Common AI Prototyping Pitfalls

1. **Off-center rotation pivots:** Rotating an `L` or `1x3` polyomino around `(0, 0)` causes it to jump wildly away from the mouse cursor and fall out of bounds. *Fix:* Rotate cell coordinates around the shape's geometric center (`Math.floor(w/2), Math.floor(h/2)`) and re-normalize bounding-box offsets cleanly.
2. **Stuck items with no temporary holding space:** If a full bag cannot temporarily set an item aside on a staging bench while rearranging, reorganizing becomes a miserable sliding-tile nightmare. *Fix:* Always maintain a holding/loot tray outside the grid during packing, and enforce `overflowHandling` only when the player confirms/closes the pack.
3. **Invisible adjacency rules:** Text-only tooltips ("Buffs adjacent weapons") make players count cells mentally. *Fix:* Highlight active synergy target cells with crisp colored star/glow overlays both on hover and in real time while dragging an item across grid cells.
4. **Ghost collision desync:** Allowing visual snap preview to show green while the actual drop check fails (or vice versa) breaks trust. *Fix:* Route both hover-preview rendering and drop-commit placement through the exact same `canPlace(item, gridX, gridY, rotation)` pure function.

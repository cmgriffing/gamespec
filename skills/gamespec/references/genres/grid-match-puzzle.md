# Grid & Match Puzzle (`grid-match-puzzle`)

- **Family:** Puzzle, Card, Dice & Board (`puzzle-card-dice-board`)
- **Roles:** `primary`, `overlay`, `mini-game`
- **Example Games:** Tetris Effect, Puzzle Quest, Threes
- **Pairs Well With:** `roguelike-roguelite`, `turn-based-rpg`, `deckbuilder`
- **Suggested Mini-Games:** `dice-slot-engine`, `timing-bar-qte`, `inventory-packing`
- **Schema:** `schemas/genres/grid-match-puzzle.schema.json`

## Stage 1: Core Loop Questions

Ask these four questions to lock the playable loop before writing Slice 1:

1. **What is the core match or clearing verb (`matchMechanic`)?**
   - `swap-match-3` — Swap two adjacent tiles to align 3+ matching symbols.
   - `falling-tetromino` — Rotate and drop polyominoes to clear full lines.
   - `falling-color-pair` — Drop 2-cell colored pills/blobs to link adjacent clusters.
   - `group-collapse` — Click any contiguous cluster of matching tiles to pop and compact.
   - `slide-merge` — Push the entire board in one direction to fuse equal or paired values (Threes/2048 style).
   - `line-connect` — Drag a continuous path across matching adjacent tiles.
   - `tile-placement` — Drag shaped blocks from a tray onto open board cells to clear rows/columns.
2. **What creates urgency or decision pressure (`pressureModel`)?**
   - `move-limited` — Fixed turn budget per stage or goal.
   - `timer-countdown` — Real-time clock ticking down (optionally extended by chains).
   - `rising-stack` — Garbage or new rows continuously push upward from the bottom.
   - `gravity-acceleration` — Falling pieces speed up as levels or lines advance.
   - `turn-exchange` — Player and opponent alternate moves on a shared or mirrored board.
   - `zen-endless` — Relaxed pacing until the board fills or no legal moves remain.
3. **What are the active board dimensions (`boardDimensions`)?**
   - Specify `{ "columns": <3..24>, "rows": <3..30> }`. Typical anchors: `8x8` for swap-match-3, `10x20` for falling-tetromino, `4x4` for slide-merge, `6x12` for falling-color-pair.
4. **How does a round or run end (`winLoseCondition`)?**
   - `score-threshold` — Reach target points before moves/time expire.
   - `clear-target-tiles` — Destroy all iced/locked/objective tiles on the board.
   - `top-out-survival` — Survive and score until tiles breach the top boundary.
   - `defeat-opponent-hp` — Convert matches into damage/mana to drop an enemy to 0 HP.
   - `reach-target-tile-value` — Merge tiles up to a milestone value (e.g., 2048).

## Stage 2: Tuning & Feel Knobs

- **`symbolVariety`** (`integer`, `2..12`, default `6`): Fewer symbols (3–4) create explosive cascades and casual flow; 6–7 symbols tighten strategy and reduce accidental combos.
- **`cascadeMultiplierStyle`** (`none` | `linear` | `exponential` | `fibonacci-combo`, default `linear`): Controls whether setting up 2- or 3-step chain reactions feels mandatory or merely rewarding.
- **`specialTileCreation`** (`boolean`, default `true`): Spawns line-clearers, bombs, or wildcards on 4+ matches or T/L shapes—huge juice multiplier for Slice 1 if capped to 2 special types.
- **`gravityDirection`** (`down` | `up` | `four-way-slide` | `radial-center` | `none`, default `down`): Determines how tiles refill and collapse after clears.
- **`deadlockHandling`** (`auto-shuffle` | `game-over` | `wild-rescue-charge` | `free-swap-penalty`, default `auto-shuffle`): Prevents soft-locked boards without surprising players.
- **`previewQueueSize`** (`integer`, `0..7`, default `3`): Number of upcoming pieces or spawn tiles shown; essential (`3+`) for falling-block games, often `0` for swap-match boards.
- **`uniqueTwist`** (`string`): One sharp rule bend (e.g., "matches charge spell cooldowns rather than raw points" or "rows shift sideways after every 3rd move").
- **`notes`** (`string`): Extra lock-delay, DAS/ARR, or hybrid combat mapping details.

## Quick Presets

### 1. Tactical Match-3 Battler (Puzzle Quest Style)
```json
{
  "matchMechanic": "swap-match-3",
  "pressureModel": "turn-exchange",
  "boardDimensions": {
    "columns": 8,
    "rows": 8
  },
  "winLoseCondition": "defeat-opponent-hp",
  "symbolVariety": 6,
  "cascadeMultiplierStyle": "linear",
  "specialTileCreation": true,
  "gravityDirection": "down",
  "deadlockHandling": "auto-shuffle",
  "previewQueueSize": 0,
  "uniqueTwist": "4-of-a-kind matches grant an immediate bonus turn while skulls deal direct HP damage."
}
```

### 2. High-Speed Rising-Stack Dropper
```json
{
  "matchMechanic": "falling-tetromino",
  "pressureModel": "gravity-acceleration",
  "boardDimensions": {
    "columns": 10,
    "rows": 20
  },
  "winLoseCondition": "top-out-survival",
  "symbolVariety": 7,
  "cascadeMultiplierStyle": "exponential",
  "specialTileCreation": false,
  "gravityDirection": "down",
  "deadlockHandling": "game-over",
  "previewQueueSize": 4,
  "uniqueTwist": "Clearing back-to-back lines charges a 10-second freeze zone that stacks cleared rows at the bottom."
}
```

## One-Shot Guardrails

- Cap Slice 1 to **5–7 tile symbols** rendered as high-contrast procedural geometric shapes (distinct silhouette + color for colorblind readability).
- Cap special tiles to **at most 2 types** (e.g., row-clear and 3x3 bomb) with no nested special-on-special combinatorics in Slice 1.
- Use a single deterministic state machine (`IDLE -> RESOLVING -> FALLING -> REFILLING -> CHECK_DEADLOCK`) with brisk animation timings (`120–180ms` swap/fall).
- For falling-block prototypes, implement a **7-bag randomizer** and **500ms lock delay** right away so controls never feel unfair.

## Common AI Prototyping Pitfalls

1. **Spawning pre-matched boards at game start:** Randomly filling a grid often creates instant matches on frame 0 that inflate score before the player acts. *Fix:* Reject any tile candidate that completes a 3-in-a-row during initial board generation, and verify at least one valid move exists.
2. **Simultaneous match-clear race conditions:** Clearing a T-shape or L-shape in separate horizontal and vertical passes can double-clear or corrupt tile coordinates. *Fix:* Collect all matched cell coordinates into a `Set` first, mark special spawns, then clear and compact columns in one atomic step.
3. **Missing deadlock detection on swap boards:** Players get stuck staring at a board with zero valid swaps. *Fix:* Run a lightweight `findAllValidMoves()` check after every refill; if empty, trigger `deadlockHandling` immediately with a brief visual banner.
4. **Input lock or double-swap bugs during animations:** Accepting clicks while tiles are mid-fall causes desynced grid indices and duplicated tiles. *Fix:* Gate board mutations strictly to the `IDLE` state (optionally queuing one buffered input for snappy feel).

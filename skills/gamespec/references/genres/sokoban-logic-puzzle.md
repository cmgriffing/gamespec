# Sokoban & Logic Puzzle (`sokoban-logic-puzzle`)

- **Family:** Puzzle, Card, Dice & Board (`puzzle-card-dice-board`)
- **Roles:** `primary`, `mini-game`
- **Example Games:** Baba Is You, Stephen's Sausage Roll, A Monster's Expedition
- **Pairs Well With:** `metroidvania`, `dungeon-crawler`, `mystery-deduction`
- **Suggested Mini-Games:** `spatial-escape-puzzle`, `inventory-packing`, `lockpicking-hacking`
- **Schema:** `schemas/genres/sokoban-logic-puzzle.schema.json`

## Stage 1: Core Loop Questions

Lock these four deterministic logic rules before authoring levels:

1. **What is the core tile-manipulation verb (`coreVerb`)?**
   - `box-pushing` — Classic move-and-push crates across constrained floor space.
   - `rule-word-manipulation` — Pushable word blocks dynamically rewrite level rules (Baba Is You style).
   - `tile-rotation-routing` — Rotate or slide conduit tiles to route a signal, beam, or actor.
   - `linked-actor-movement` — One input simultaneously moves multiple coupled or mirrored actors.
   - `pull-and-push` — Grab, pull, or pivot objects relative to player facing.
   - `state-toggling` — Stepping on switches/plates flips barriers, polarity, or tile states.
2. **How does the player undo mistakes (`undoPolicy`)?**
   - `unlimited-step-undo` — Push every turn snapshot onto a history stack (gold standard for logic puzzles).
   - `checkpoint-rewind` — Rewind to designated milestones or sub-room entries.
   - `limited-undo-charges` — Constrained rewinds per level to add tactical tension.
   - `reset-room-only` — Instant full-room restart (`R`) without step-by-step rewind.
3. **How are levels organized (`levelStructure`)?**
   - `linear-sequence` — Ordered progression teaching one deduction per room.
   - `branching-overworld-map` — Hub map allowing players to route around a hard puzzle.
   - `interconnected-metapuzzle` — Objects or solutions carry across adjacent screens/islands.
   - `nested-rooms` — Recursive puzzles inside boxes or sub-boards.
4. **What board condition marks a room solved (`winCondition`)?**
   - `all-goals-covered` — Every goal pad holds a matching crate/block.
   - `reach-exit-tile` — Player actor reaches the unlocked exit door/stairs.
   - `satisfy-rule-predicate` — A dynamic rule statement evaluates true (e.g., `YOU` touches `WIN`).
   - `clear-all-hazards` — Neutralize or bridge every obstacle/enemy on the grid.
   - `circuit-completed` — Continuous unbroken path connects all emitters to receivers.

## Stage 2: Tuning & Feel Knobs

- **`gridTopology`** (`square-orthogonal` | `hexagonal` | `isometric-layered` | `wrapping-torus`, default `square-orthogonal`): Keep `square-orthogonal` for Slice 1 unless topology itself is the twist.
- **`mechanicRuleCount`** (`integer`, `1..10`, default `3`): Number of distinct interactive objects/rules introduced in Slice 1 (e.g., crate, ice tile, floor switch).
- **`deadlockDetection`** (`none` | `corner-warning-highlight` | `auto-prompt-undo` | `prevent-impossible-push`, default `none`): Optional safety net flagging classic wall/corner locks.
- **`parMoveTracking`** (`boolean`, default `false`): Tracks step counts against an optimal par for replay mastery.
- **`hintSystem`** (`none` | `nudge-text` | `highlight-next-object` | `step-by-step-ghost` | `skip-level-unlock`, default `none`): Escape valve when a puzzle stumps playtesters.
- **`interactionChainDepth`** (`integer`, `1..8`, default `1`): `1` allows pushing only a single crate; `2+` permits pushing trains of blocks in one step—dramatically changes puzzle math.
- **`uniqueTwist`** (`string`): The single systemic rule twist that creates non-obvious interactions.
- **`notes`** (`string`): Tie-breaking rules (e.g., simultaneous switch triggers, movement resolution order).

## Quick Presets

### 1. Classic Tight-Space Crate Pusher with Ice & Switches
```json
{
  "coreVerb": "box-pushing",
  "undoPolicy": "unlimited-step-undo",
  "levelStructure": "linear-sequence",
  "winCondition": "all-goals-covered",
  "gridTopology": "square-orthogonal",
  "mechanicRuleCount": 3,
  "deadlockDetection": "corner-warning-highlight",
  "parMoveTracking": true,
  "hintSystem": "nudge-text",
  "interactionChainDepth": 1,
  "uniqueTwist": "Crates pushed onto magnetic floor pads lock together and move as a single rigid polyomino."
}
```

### 2. Rule-Block Logic Sandbox (Baba-Inspired)
```json
{
  "coreVerb": "rule-word-manipulation",
  "undoPolicy": "unlimited-step-undo",
  "levelStructure": "branching-overworld-map",
  "winCondition": "satisfy-rule-predicate",
  "gridTopology": "square-orthogonal",
  "mechanicRuleCount": 5,
  "deadlockDetection": "auto-prompt-undo",
  "parMoveTracking": false,
  "hintSystem": "skip-level-unlock",
  "interactionChainDepth": 6,
  "uniqueTwist": "Pushing a NOT modifier in front of any rule word inverts the property across the entire room."
}
```

## One-Shot Guardrails

- Author **5–8 small hand-verified levels** (`7x7` to `11x9`) stored as readable ASCII map strings, progressing from a 3-move tutorial to one genuine "aha!" capstone.
- **Never procedurally generate Sokoban levels in Slice 1** unless you include a verified BFS/A* solver; hand-crafted ASCII levels with a unit-tested solution move string are far higher quality.
- Implement **immutable state snapshots** for `Z` (undo) and `R` (reset) before adding any animations—and allow holding `Z` to scrub backward smoothly.
- Keep rule evaluation strictly deterministic and synchronous per turn so visual tweens are purely cosmetic projections of canonical grid state.

## Common AI Prototyping Pitfalls

1. **Mutating entity references inside the undo stack:** Pushing shallow object references onto `history[]` makes undo a no-op because later turns mutate prior snapshots. *Fix:* Deep-clone minimal serializable state (plain coordinate arrays or JSON snapshots) on every valid move, and do not push a snapshot when a bump fails.
2. **Broken multi-push collision checks:** Checking only the tile directly behind the first crate lets pushed chains clip through walls or overlap other boxes. *Fix:* Walk the push ray up to `interactionChainDepth`, verify the terminating cell is passable, and move blocks from the farthest entity back toward the player.
3. **Unsolvable or trivial LLM-invented puzzles:** Asking a generator to draw ASCII puzzles freehand frequently seals goals behind walls or leaves 2-move solutions. *Fix:* Author levels alongside an explicit verified solution string (e.g., `"RRUDLLU"`) and validate every level with a headless move-replay test.
4. **Sluggish animation blocking rapid keyboard input:** Waiting 200ms per tile tween makes experienced puzzle players feel like inputs are dropped. *Fix:* Immediately commit logical state on keypress (or queue 1 buffered directional input) and snap/accelerate the active tween when a new key arrives.

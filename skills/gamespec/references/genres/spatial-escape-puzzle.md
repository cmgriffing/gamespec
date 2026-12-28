# Spatial & Escape Puzzle (`spatial-escape-puzzle`)

- **Family:** Puzzle, Card, Dice & Board (`puzzle-card-dice-board`)
- **Roles:** `primary`, `overlay`, `mini-game`
- **Example Games:** Portal, The Room, Lorelei and the Laser Eyes
- **Pairs Well With:** `exploration-walking-sim`, `mystery-deduction`, `point-and-click`, `survival-horror`
- **Suggested Mini-Games:** `lockpicking-hacking`, `inspection-paperwork`, `sokoban-logic-puzzle`
- **Schema:** `schemas/genres/spatial-escape-puzzle.schema.json`

## Stage 1: Core Loop Questions

Establish the spatial gimmick and clue structure so every lock feels earned:

1. **What is the signature spatial or mechanical hook (`spatialHook`)?**
   - `tactile-puzzle-box` — Multi-layered mechanical cabinet/artifact unfolding hidden compartments (The Room style).
   - `locked-room-contraptions` — Escape room packed with interlinked wall panels, safes, dials, and key slots.
   - `portal-non-euclidean` — Impossible doorways, linked portals, or loop corridors bending space.
   - `perspective-illusion` — Aligning camera angle merges fragmented shapes or alters object scale.
   - `mirror-light-beams` — Redirecting lasers, prisms, or shadows across a chamber to energize receivers.
   - `rotatable-diorama` — Spinning a miniature room/cube to inspect all four walls and hidden undersides.
2. **How does the player inspect scenes and close-up mechanisms (`inspectionMode`)?**
   - `zoom-into-hotspots` — Click a mechanism to smoothly focus on its close-up interface; right-click/Esc backs out.
   - `free-3d-object-orbit` — Drag to rotate a central puzzle box or diorama in 3D space.
   - `first-person-room-walk` — Move freely through a 3D chamber and interact with world props.
   - `fixed-screen-nodes` — Discrete cardinal views (North/East/South/West walls) with clickable transitions.
3. **How do puzzles unlock one another (`puzzleDependencyGraph`)?**
   - `linear-chain` — Puzzle A yields the key/code for Puzzle B, straight to the exit.
   - `parallel-branches-converging` — 2–3 independent locks can be tackled in any order to open a final vault.
   - `hub-with-multi-lock-door` — Central escape door displays visible unlit seals corresponding to room puzzles.
   - `open-interconnected-chambers` — Multiple adjacent rooms cross-reference each other's state.
4. **How are clues communicated without external walkthroughs (`clueDelivery`)?**
   - `environmental-diegetic` — Scratches, painted symbols, lighting cues, and physical geometry carry the hint.
   - `collectible-notes-diagrams` — Readable scraps, schematics, and cipher wheels found around the room.
   - `mechanical-sound-tactile` — Audio clicks, tumbler resistance, or vibration reveal alignment.
   - `mixed-diegetic-and-notes` — Physical mechanisms paired with short schematic notes.

## Stage 2: Tuning & Feel Knobs

- **`inventoryUsage`** (`none` | `key-items-only` | `combinable-tools` | `equippable-lens-or-gadget`, default `key-items-only`): Keep inventory lean (`<= 4` items in Slice 1) or equippable (e.g., UV lens revealing invisible glyphs).
- **`stateResetBehavior`** (`persistent-room-state` | `per-contraption-reset-button` | `looping-reset-on-exit`, default `per-contraption-reset-button`): Lets players reset tangled gears/dials cleanly without restarting the room.
- **`hintEscalation`** (`none` | `tiered-nudge-to-solution` | `visual-hotspot-glint` | `diegetic-journal-highlights`, default `tiered-nudge-to-solution`): Progressive 3-tier hints (gentle nudge → location → exact step) save playtests from dead stops.
- **`contraptionCountSlice1`** (`integer`, `1..12`, default `3`): Tight target of 3–4 interconnected mechanisms makes a compelling 5-minute Slice 1 escape room.
- **`noteTakingSupport`** (`none` | `auto-logged-clues` | `pinned-clue-viewer` | `player-sketchpad`, default `auto-logged-clues`): Auto-logging discovered codes/symbols eliminates tedious pen-and-paper copying in browser prototypes.
- **`tactileFeedbackStyle`** (`click-to-toggle` | `drag-cranks-and-sliders` | `physics-grab-and-place`, default `drag-cranks-and-sliders`): Dragging latches and rotating dials feels markedly more physical than flat buttons.
- **`uniqueTwist`** (`string`): The memorable surprise (e.g., "a brass eyepiece reveals a parallel spectral room overlaid on every wall").
- **`notes`** (`string`): Explicit dependency DAG of Slice 1 clues → locks → exit.

## Quick Presets

### 1. Tactile Mechanical Puzzle Box (The Room Style)
```json
{
  "spatialHook": "tactile-puzzle-box",
  "inspectionMode": "free-3d-object-orbit",
  "puzzleDependencyGraph": "parallel-branches-converging",
  "clueDelivery": "mixed-diegetic-and-notes",
  "inventoryUsage": "equippable-lens-or-gadget",
  "stateResetBehavior": "persistent-room-state",
  "hintEscalation": "tiered-nudge-to-solution",
  "contraptionCountSlice1": 4,
  "noteTakingSupport": "auto-logged-clues",
  "tactileFeedbackStyle": "drag-cranks-and-sliders",
  "uniqueTwist": "Toggling an amber monocle exposes hidden clockwork alignments etched inside the box panels."
}
```

### 2. Four-Wall Escape Chamber with Light Beams
```json
{
  "spatialHook": "mirror-light-beams",
  "inspectionMode": "fixed-screen-nodes",
  "puzzleDependencyGraph": "hub-with-multi-lock-door",
  "clueDelivery": "environmental-diegetic",
  "inventoryUsage": "key-items-only",
  "stateResetBehavior": "per-contraption-reset-button",
  "hintEscalation": "visual-hotspot-glint",
  "contraptionCountSlice1": 3,
  "noteTakingSupport": "pinned-clue-viewer",
  "tactileFeedbackStyle": "click-to-toggle",
  "uniqueTwist": "Rotating mirrors on one wall redirects a laser beam cleanly across the adjacent room walls via corner apertures."
}
```

## One-Shot Guardrails

- Scope Slice 1 to **1 single room or 1 puzzle box** containing **3–4 contraptions** and **at most 3 inventory items**.
- Always write down the **explicit dependency graph** (e.g., *UV Note → 4-Dial Safe → Brass Crank → Wall Gear Panel → Exit Seal*) before generating code so there are zero circular locks.
- Render distinct interactive silhouettes, hover cursors, and crisp procedural Web Audio clicks/clunks on every dial, latch, and compartment reveal.
- Provide a visible **Back / Zoom Out** button alongside right-click/`Esc` so players never feel trapped inside a close-up view.

## Common AI Prototyping Pitfalls

1. **Circular or broken lock dependencies:** Generating clues and locks ad hoc often places a required code inside the very safe it unlocks. *Fix:* Declare a DAG of `{ clueId, location, unlocksContraptionId }` up front and verify topological order before rendering.
2. **Pixel-hunting invisible hotspots:** Tiny unhighlighted click regions frustrate players in procedural 2D/3D prototypes. *Fix:* Give interactive elements generous hitboxes, subtle hover outlines/cursor changes, and distinct visual contrast from decorative geometry.
3. **Unintuitive symbol ciphers with no diegetic key:** Inventing arbitrary 4-digit codes or obscure riddles with zero in-world teaching breaks fairness. *Fix:* Ensure every code or symbol mapping is explicitly derivable from at least one inspectable artifact inside the same Slice 1 space.
4. **No feedback when entering a wrong or partial state:** Silent failure leaves players unsure whether a mechanism is broken or just unsolved. *Fix:* Add distinct mechanical click audio per step, a gentle rattle/buzz on wrong submit, and an unmistakable latch-release animation + sound on solve.

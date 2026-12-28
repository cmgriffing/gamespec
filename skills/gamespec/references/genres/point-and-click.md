# Point & Click Adventure (`point-and-click`)

- **Family:** Narrative & Atmosphere (`narrative-atmosphere`)
- **Roles:** `primary`, `mini-game`
- **Example Games:** Monkey Island, Machinarium, Norco
- **Pairs Well With:** `mystery-deduction`, `spatial-escape-puzzle`, `visual-novel`
- **Suggested Mini-Games:** `lockpicking-hacking`, `inspection-paperwork`, `spatial-escape-puzzle`, `word-trivia`
- **Schema:** `schemas/genres/point-and-click.schema.json`

## Stage 1: Core Loop Questions

Ask these 4 questions to define the tactile interaction UX and puzzle flow:

1. **Verb Interface (`verbInterface`)**: How do players act on objects in a room?
   - `single-context-smart-click` — Modern streamlined cursor that automatically picks Examine, Take, Talk, or Walk based on context.
   - `look-and-interact-two-verb` — Clean Broken Sword / Blackwell style: right-click inspects, left-click uses/interacts.
   - `verb-coin-radial` — Holding or clicking opens a tactile radial wheel (Eye, Hand, Mouth) right over the hotspot.
   - `classic-verb-bar` — Retro LucasArts bottom grid (`Open`, `Push`, `Pick Up`, `Use`, `Talk To`) for comedic combinatorial charm.
   - `drag-item-onto-hotspot` — Drag inventory items directly onto scene props or other items (Machinarium style).

2. **Puzzle Dependency Shape (`puzzleDependencyShape`)**: How do puzzles connect across rooms?
   - `linear-chain` — Clear sequential lock-and-key steps ideal for tight single-room escapes.
   - `hub-and-spoke-parallel` — Central goal requires solving 2–3 independent side puzzles in any order, preventing frustration stalls.
   - `multi-room-lock-and-key` — Items and clues bounce back and forth across 3+ connected locations.
   - `dialogue-and-social-puzzles` — Progress hinges on tricking, distracting, or trading information between NPCs.

3. **Inventory Interaction (`inventoryInteraction`)**: What can players do with items they pick up?
   - `use-on-scene-only` — Items only apply to world hotspots, keeping combinatorial space tight and clean.
   - `combine-items-in-bag` — Combine two items inside inventory to craft a makeshift tool (e.g., magnet + string).
   - `inspect-and-disassemble` — Open close-up views of items to rotate, read notes, or extract hidden parts.
   - `no-inventory-environmental` — Purely environmental switches, dialogue clues, and world-state manipulation.

4. **Hint & Discoverability (`hintAndDiscoverability`)**: How do you prevent pixel-hunting and moon-logic deadlocks?
   - `hotspot-highlight-key` — Holding `Space` or `Tab` illuminates every interactive hotspot in the scene.
   - `tiered-character-hints` — Talking to a companion or clicking a hint bulb gives gentle nudge -> clearer clue -> explicit answer.
   - `automatic-subtle-glint` — Interactive objects subtly shimmer or shift cursor shape/label on hover.
   - `purist-no-highlights` — Deliberately relies on crisp visual composition and clear hover tooltips without global reveals.

## Stage 2: Tuning & Feel Knobs

- **`sceneCountPrototype`** (`integer`, `1..12`, default `3`): Two to three interconnected rooms are the sweet spot for Slice 1—enough to prove room transitions and cross-room puzzles without asset bloat.
- **`maxInventoryItems`** (`integer`, `0..24`, default `8`): Cap Slice 1 inventory at 5–7 items; combinatorial noise grows quadratically with bag size.
- **`deadEndPolicy`** (`impossible-softlock-proof` | `recoverable-with-rewind` | `classic-lethal-with-autosave`, default `impossible-softlock-proof`): Modern players expect zero unwinnable softlocks; only remove items once all their puzzle uses are complete.
- **`dialogueTreeDepth`** (`one-liner-barks` | `shallow-topic-list` | `branching-persuasion-puzzles`, default `shallow-topic-list`): Keep NPC topics crisp, mark exhausted topics visually, and add new topics automatically when relevant clues are discovered.
- **`walkToInteraction`** (`boolean`, default `true`): Avatar walk-to adds charm and spatial grounding; set `false` for crisp first-person room-click pacing.
- **`customFailResponses`** (`generic-witty-fallback` | `tailored-per-pair-hints` | `visual-shrug-only`, default `tailored-per-pair-hints`): Author specific nudging barks for plausible wrong combinations ("Too wet to light right now") so wrong tries teach the right answer.
- **`uniqueTwist`** (`string`): Signature adventure hook (e.g., "You can flip any room between its 1994 memory and ruined present to smuggle objects across time").
- **`notes`** (`string`): Notes on puzzle dependency diagrams, double-click instant exits, or humor style.

## Quick Presets

### Preset 1: Modern Parallel-Puzzle Comedy Adventure (Monkey Island / Blackwell-style)

```json
{
  "verbInterface": "look-and-interact-two-verb",
  "puzzleDependencyShape": "hub-and-spoke-parallel",
  "inventoryInteraction": "combine-items-in-bag",
  "hintAndDiscoverability": "hotspot-highlight-key",
  "sceneCountPrototype": 3,
  "maxInventoryItems": 7,
  "deadEndPolicy": "impossible-softlock-proof",
  "dialogueTreeDepth": "branching-persuasion-puzzles",
  "walkToInteraction": true,
  "customFailResponses": "tailored-per-pair-hints",
  "uniqueTwist": "Your ghost companion can pass through locked doors to describe clues on the other side, but cannot touch physical objects."
}
```

### Preset 2: Tactile Diegetic Environmental Adventure (Machinarium-style)

```json
{
  "verbInterface": "drag-item-onto-hotspot",
  "puzzleDependencyShape": "multi-room-lock-and-key",
  "inventoryInteraction": "combine-items-in-bag",
  "hintAndDiscoverability": "tiered-character-hints",
  "sceneCountPrototype": 2,
  "maxInventoryItems": 5,
  "deadEndPolicy": "impossible-softlock-proof",
  "dialogueTreeDepth": "one-liner-barks",
  "walkToInteraction": true,
  "customFailResponses": "visual-shrug-only",
  "uniqueTwist": "Stretching or crouching your robot torso dynamically changes which high or low hotspots are within reach."
}
```

## One-Shot Guardrails

- **Draw a strict Puzzle Dependency Chart (3–5 puzzle steps max)** across **2–3 rooms** and **5–6 inventory items** before writing a single line of scene code.
- **Make every hotspot unmistakable**: clear hover outline or cursor swap, crisp object label near the cursor, and a working `Space` hotspot-highlight toggle.
- **Avoid pixel-precise hitboxes**: give clickable props generous bounding polygons (`>= 36x36px`) and allow double-clicking room exits to warp instantly instead of waiting out slow walk cycles.
- **Use readable stylized SVG or layered vector scenes** where changed states (opened drawer, cut wire, distracted guard) visually update the room immediately.

## Common AI Prototyping Pitfalls

1. **Moon-logic puzzle chains with zero signposting** — Combining arbitrary objects (e.g., rubber duck + fuse box) because it sounded quirky in text. *Fix:* Ensure every solution is foreshadowed by at least two sensory cues (an inspect description + an NPC remark or visual detail).
2. **Broken state flags and soft-locked item consumption** — Using an item deletes it before a second hotspot needs it, or re-entering a room respawns already-collected props. *Fix:* Centralize all world/inventory state in one serializable store; render every hotspot's visibility and sprite state strictly from that store.
3. **Character pathfinding getting snagged on furniture** — Naive straight-line walking walks through walls or freezes forever on concave polygons. *Fix:* Use simple horizontal walk-bands or a clean waypoint nav-graph per room, and always cap walk-to timeouts cleanly.
4. **Silent, unresponsive failed interactions** — Clicking a wrong item-on-object does nothing, making players suspect a bug. *Fix:* Always emit immediate feedback—either a tailored hint line, witty fallback bark, or gentle "shake" animation on the dragged item.

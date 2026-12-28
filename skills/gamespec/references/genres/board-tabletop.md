# Board & Tabletop (`board-tabletop`)

- **Family:** Puzzle, Card, Dice & Board (`puzzle-card-dice-board`)
- **Roles:** `primary`, `overlay`, `mini-game`
- **Example Games:** Dorfromantik, Wingspan, Armello
- **Pairs Well With:** `deckbuilder`, `4x-grand-strategy`, `roguelike-roguelite`, `city-base-builder`
- **Suggested Mini-Games:** `dice-slot-engine`, `haggling-shop`, `card-battler`
- **Schema:** `schemas/genres/board-tabletop.schema.json`

## Stage 1: Core Loop Questions

Lock the tabletop core mechanism, geometry, turn cadence, and victory track before drawing components:

1. **What is the core tabletop mechanism (`primaryTabletopMechanic`)?**
   - `tile-laying-adjacency` — Draft and rotate terrain/biome tiles to match edges and complete regions (Dorfromantik / Carcassonne style).
   - `worker-placement` — Assign limited meeples/agents onto contested shared board action spaces.
   - `route-network-building` — Claim connected links between hubs to fulfill route tickets.
   - `area-majority-control` — Place influence tokens across regions to win periodic scoring checks.
   - `resource-engine-tableau` — Draft cards onto personal habitat/tableau rows that fire chain activations (Wingspan style).
   - `roll-and-move-adventure` — Navigate board nodes encountering quests, perils, and rivals (Armello style).
   - `auction-and-trading` — Bid scarce currency or barter sets for high-value board assets.
2. **What is the board geometry (`boardTopology`)?**
   - `hex-grid` — Six-sided cells ideal for edge-matching terrain and equidistant movement.
   - `square-grid` — Orthogonal 4-neighbor tile or zone grid.
   - `point-to-point-graph` — Named cities/nodes linked by discrete roads or rail routes.
   - `ring-or-track-loop` — Circular or linear space track with milestones and wrap-around effects.
   - `modular-zone-boards` — Separate personal tableau boards paired with a shared central action/market board.
3. **How do turns and phases flow (`turnStructure`)?**
   - `single-action-rotating` — Each player takes one crisp action per turn, rotating around the table.
   - `multi-phase-round` — Structured sequence per round (e.g., Upkeep → Draft → Action → Scoring).
   - `action-point-allowance` — Spend a fixed pool of action points flexibly across available verbs.
   - `simultaneous-draft-and-place` — All players choose in parallel, then resolve together.
   - `worker-pass-until-round-end` — Alternate placing workers until all players run out of workers and pass.
4. **How is the winner or run finish determined (`victoryTrack`)?**
   - `highest-vp-after-fixed-rounds` — Tallied Victory Points after `roundCount` rounds decide the winner.
   - `first-to-target-vp` — Race to cross a threshold (e.g., 25 VP) triggering final equal turns.
   - `stack-depletion-score-attack` — Solo/coop score chase continuing until the tile/card stack hits zero (Dorfromantik style).
   - `objective-milestone-race` — First to complete `N` public or hidden milestone goals wins.
   - `survival-against-board-threat` — Outlast or neutralize an escalating tabletop hazard track.

## Stage 2: Tuning & Feel Knobs

- **`roundCount`** (`integer`, `1..50`, default `8`): Keep Slice 1 snappy at `4–8` rounds (or a `30`-tile starting stack for solo tile-layers) so full matches finish in 5–8 minutes.
- **`draftOrMarketVisibility`** (`open-draft-row` | `blind-top-deck-draw` | `rotating-draft-hand` | `shared-worker-spaces`, default `open-draft-row`): Open markets (`3–5` visible options) maximize look-ahead planning and reduce randomness.
- **`scoringTransparency`** (`live-vp-counter` | `hidden-endgame-bonuses` | `live-base-plus-hidden-objectives`, default `live-base-plus-hidden-objectives`): Live base VP plus 1–2 secret endgame objective cards creates exciting final tallies.
- **`aiOpponentStyle`** (`solo-beat-your-score` | `automa-deck-bot` | `heuristic-ai-players` | `pass-and-play-human-only`, default `solo-beat-your-score`): An **Automa deck bot** (a 6-card bot behavior deck that blocks spaces and scores cleanly) is wildly easier and more reliable for Slice 1 than complex minimax AI!
- **`resourceTypeCount`** (`integer`, `0..8`, default `3`): Cap Slice 1 at `0–3` distinct resources (e.g., Timber, Grain, Coin) to avoid accounting clutter.
- **`catchUpOrBlockingRules`** (`none` | `exclusive-occupied-spaces` | `pay-tax-to-share-space` | `trailing-player-turn-order`, default `exclusive-occupied-spaces`): Blocking spaces gives worker placement its signature bite.
- **`uniqueTwist`** (`string`): A digital-first advantage cardboard couldn't easily manage (e.g., "live adjacency preview highlights exact VP deltas on every hex hover before placement").
- **`notes`** (`string`): Tie-breaker hierarchy, hex coordinate convention (`axial q,r`), and phase-reminder banner copy.

## Quick Presets

### 1. Cozy Endless Hex Tile-Layer (Dorfromantik Style)
```json
{
  "primaryTabletopMechanic": "tile-laying-adjacency",
  "boardTopology": "hex-grid",
  "turnStructure": "single-action-rotating",
  "victoryTrack": "stack-depletion-score-attack",
  "roundCount": 1,
  "draftOrMarketVisibility": "blind-top-deck-draw",
  "scoringTransparency": "live-vp-counter",
  "aiOpponentStyle": "solo-beat-your-score",
  "resourceTypeCount": 0,
  "catchUpOrBlockingRules": "none",
  "uniqueTwist": "Completing a tile's quest group refunds +5 tiles to the stack while perfect 6-edge matches spawn a golden wild landmark."
}
```

### 2. Tight 6-Round Worker Placement vs. Automa Bot
```json
{
  "primaryTabletopMechanic": "worker-placement",
  "boardTopology": "modular-zone-boards",
  "turnStructure": "worker-pass-until-round-end",
  "victoryTrack": "highest-vp-after-fixed-rounds",
  "roundCount": 6,
  "draftOrMarketVisibility": "shared-worker-spaces",
  "scoringTransparency": "live-base-plus-hidden-objectives",
  "aiOpponentStyle": "automa-deck-bot",
  "resourceTypeCount": 3,
  "catchUpOrBlockingRules": "exclusive-occupied-spaces",
  "uniqueTwist": "Unclaimed action spaces accumulate bonus gold tokens each round until a player or the Automa claims them."
}
```

## One-Shot Guardrails

- Cap Slice 1 to **1 core tabletop mechanic**, **at most 3 resource types**, **6–10 action spaces or tile edge types**, and **1 solo or Automa-deck opponent**.
- Exploit digital UX superpowers immediately: **hovering a valid hex/space previews the exact legal placement and immediate VP/resource delta** before clicking, plus **1-click Undo** before committing a turn!
- Display a persistent **Phase & Round Stepper** at the top of the board (`Round 3 / 6 — Place Worker`) and an explicit **Endgame VP Breakdown** modal summarizing every scoring category.
- For hex boards, standardize immediately on **axial coordinates `(q, r)`** with a single shared `hexToPixel()` / `pixelToHex()` utility and 6-edge rotation math modulo 6.

## Common AI Prototyping Pitfalls

1. **Broken hex-edge rotation and neighbor alignment:** Mixing flat-top and pointy-top angles or mis-indexing opposite edges (`(edge + 3) % 6`) makes visually matching edges fail to score. *Fix:* Define a single `HEX_DIRS` lookup table mapping edge index `0..5` to `(dq, dr)` offsets, verify visually with debug edge labels, and compute rotated edge `i` via `edges[(i - rotation + 6) % 6]`.
2. **Stale rulebook burden without UI guidance:** Expecting the player to guess which action spaces are affordable or why a button is disabled makes digital board games feel opaque. *Fix:* Grey out unaffordable spaces with an inline tooltip (`"Needs 2 Timber"`), highlight all legal drop targets on selection, and preview point gains on hover.
3. **Endless AI turn hangs or illegal bot moves:** A heuristic bot looping for a valid action when all worker spaces are occupied freezes the round transition. *Fix:* Always verify legal actions before dispatching an AI/Automa turn, and provide an explicit fallback `PASS` transition that advances cleanly to the upkeep phase.
4. **Silent VP jumps with no audit trail:** Adding +7 VP behind the scenes without explaining the components makes players distrust the scoring engine. *Fix:* Emit floating `+2 Forest Match` / `+3 Quest Complete` callouts on the board and record every score delta in a collapsible turn log.

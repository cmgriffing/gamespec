## ADDED Requirements

### Requirement: Comprehensive 65-module multi-family genre catalog
The repository MUST provide a comprehensive catalog of 64 distinct genre and micro/mini-game modules organized across 8 families (`action-movement`, `arcade-vehicle-sports`, `strategy-tactics`, `rpg-runs-risk`, `narrative-atmosphere`, `puzzle-card-dice-board`, `sim-sandbox-management`, `social-minigame`) plus the `custom` fallback module (65 modules total):
- **Action & Movement (14)**: `platformer-2d`, `platformer-3d`, `metroidvania`, `top-down-action`, `twin-stick-shooter`, `bullet-hell-shmup`, `bullet-heaven`, `fps`, `third-person-action`, `soulslike`, `fighting`, `beat-em-up`, `stealth`, `rhythm`
- **Arcade, Vehicle & Sports (5)**: `endless-runner`, `arcade-bounce-pinball`, `racing`, `flight-space`, `sports`
- **Strategy & Tactics (5)**: `tower-defense`, `turn-based-tactics`, `rts`, `auto-battler`, `4x-grand-strategy`
- **RPG, Runs & Risk (6)**: `roguelike-roguelite`, `extraction`, `action-rpg`, `turn-based-rpg`, `dungeon-crawler`, `creature-collector`
- **Narrative & Atmosphere (7)**: `visual-novel`, `interactive-fiction`, `point-and-click`, `mystery-deduction`, `exploration-walking-sim`, `dating-social-sim`, `survival-horror`
- **Puzzle, Card, Dice & Board (10)**: `grid-match-puzzle`, `sokoban-logic-puzzle`, `physics-puzzle`, `spatial-escape-puzzle`, `inspection-paperwork`, `deckbuilder`, `card-battler`, `dice-slot-engine`, `word-trivia`, `board-tabletop`
- **Sim, Sandbox & Management (9)**: `management-tycoon`, `city-base-builder`, `colony-sim`, `automation-factory`, `farming-life-sim`, `survival-crafting`, `idle-incremental`, `time-management-cooking`, `sandbox-physics-toy`
- **Social & Micro/Mini-Game (8)**: `party-microgames`, `social-deduction`, `fishing-foraging`, `lockpicking-hacking`, `crafting-forging`, `haggling-shop`, `inventory-packing`, `timing-bar-qte`
- **Fallback (1)**: `custom`

#### Scenario: All 65 genre modules are registered and discoverable
- **WHEN** the genre registry is loaded by the validator or CLI
- **THEN** all 65 module IDs are present, uniquely named, and assigned to their declared family

---

### Requirement: Machine-readable genre registry manifest
A canonical `schemas/genres/registry.json` manifest (validated by `schemas/genres/registry.schema.json`) MUST catalog every module with `id`, `name`, `family`, `roles` (non-empty subset of `"primary"`, `"overlay"`, `"mini-game"`), `summary`, `exampleGames`, `pairsWellWith`, `suggestedMiniGames`, `schemaPath`, and `guidePath`.

#### Scenario: Registry metadata supports filtering by role and family
- **WHEN** a consumer queries the registry for modules with role `"overlay"` or role `"mini-game"`
- **THEN** overlay-friendly genres (e.g., `roguelike-roguelite`, `extraction`, `soulslike`, `survival-horror`) and mini-game modules (e.g., `fishing-foraging`, `lockpicking-hacking`, `crafting-forging`, `haggling-shop`, `inventory-packing`, `timing-bar-qte`) are accurately returned

---

### Requirement: Modular per-genre JSON Schemas with light mandatory floor
Every module in the registry MUST have a dedicated JSON Schema Draft 2020-12 file at `schemas/genres/<id>.schema.json` featuring `additionalProperties: false`, between 2 and 5 load-bearing `required` fields suitable for fast Stage 1 drafting, typed deeper tuning properties with defaults/descriptions for Stage 2, and a `uniqueTwist` string property.

#### Scenario: Genre schema compiles cleanly under Draft 2020-12
- **WHEN** Ajv Draft 2020-12 compiles any `schemas/genres/<id>.schema.json`
- **THEN** compilation succeeds with zero schema syntax or reference errors

#### Scenario: Genre schema rejects misspelled keys while accepting uniqueTwist
- **WHEN** a genre config object includes a valid required set plus `uniqueTwist`
- **THEN** validation succeeds, whereas adding an undeclared key fails validation

---

### Requirement: Paired progressive-disclosure Markdown interview packs
Every module in the registry MUST have a dedicated Markdown question pack at `skills/gamespec/references/genres/<id>.md` containing:
- Module header metadata (family, roles, `pairsWellWith`, `suggestedMiniGames`)
- Stage 1 Core Loop questions with concrete decision options
- Stage 2 Tuning & Feel questions mapped to the schema's deeper knobs
- Quick presets / sensible defaults
- One-shot prototype scope guardrails and common AI implementation pitfalls

#### Scenario: Agent loads a single genre guide on demand
- **WHEN** an agent opens `skills/gamespec/references/genres/platformer-2d.md`
- **THEN** the guide contains structured Stage 1 questions, Stage 2 tuning knobs, presets, one-shot guardrails, and pitfalls aligned with `schemas/genres/platformer-2d.schema.json`

---

### Requirement: Compact genre routing index for context efficiency
The skill MUST include `skills/gamespec/references/genres/_index.md` grouping all 65 modules by family with role markers and concise one-line summaries so an agent can route to the exact 1–4 relevant genre packs without loading all 65 files.

#### Scenario: Index covers every registered module concisely
- **WHEN** an agent inspects `skills/gamespec/references/genres/_index.md`
- **THEN** every registered module ID appears with its family, role tags, and file reference

---

### Requirement: Automated catalog parity verification
The test suite MUST automatically enforce 100% parity across `schemas/genres/registry.json`, `schemas/genres/*.schema.json`, `skills/gamespec/references/genres/*.md`, and `skills/gamespec/references/genres/_index.md`, including checking that all `pairsWellWith` and `suggestedMiniGames` references point to valid registered IDs.

#### Scenario: Missing genre guide or orphan schema fails tests
- **WHEN** a genre entry exists in `registry.json` without a corresponding `.schema.json`, `.md` guide, or `_index.md` entry (or an unindexed orphan file exists)
- **THEN** the parity test suite fails with a clear list of discrepancies

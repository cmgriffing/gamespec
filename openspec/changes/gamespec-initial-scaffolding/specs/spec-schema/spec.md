## ADDED Requirements

### Requirement: Root document structure and strict schema conformance
The `gamespec` root schema MUST conform to JSON Schema Draft 2020-12, define top-level sections (`meta`, `identity`, `technical`, `coreSystems`, `artDirection`, `mechanics`, `slices`, and optional `proposal`), and enforce `additionalProperties: false` on root and core structured objects so misspelled or unsupported keys are rejected.

#### Scenario: Valid minimal loop spec conforms to root schema
- **WHEN** a `gamespec.json` document with `meta.stage` set to `"loop"` provides valid `meta`, `identity`, `technical`, `coreSystems`, `artDirection`, `mechanics`, and one entry in `slices`
- **THEN** validation succeeds against `schemas/gamespec.schema.json`

#### Scenario: Unknown top-level or nested key is rejected
- **WHEN** a `gamespec.json` document contains an unrecognized property such as `identity.targetPlatformTypo`
- **THEN** schema validation fails and identifies the unexpected property path

---

### Requirement: Stage-aware additive progressive validation
The schema MUST validate `meta.stage` against `"loop"`, `"slices"`, and `"proposal"`, applying progressively stricter requirements on the same JSON document without breaking compatibility with earlier stages.

#### Scenario: Loop stage keeps proposal and deep tuning optional
- **WHEN** a document declares `meta.stage: "loop"` and omits `proposal` and `artDirection.targetVisuals`
- **THEN** validation succeeds as long as all Stage 1 (`loop`) required fields are valid

#### Scenario: Slices stage requires slice guardrails, hypotheses, and feel definitions
- **WHEN** a document declares `meta.stage: "slices"` and omits `coreSystems.gameFeel`, `artDirection.targetVisuals`, `slices[].outOfScope`, or `slices[].hypotheses`
- **THEN** validation fails citing the missing Stage 2 (`slices`) fields

#### Scenario: Proposal stage requires full proposal block with narrative opt-out
- **WHEN** a document declares `meta.stage: "proposal"` and omits `proposal` or omits both `proposal.narrativeAndWorld` content and `proposal.narrativeAndWorld.notApplicable: true`
- **THEN** validation fails citing the missing Stage 3 (`proposal`) fields

#### Scenario: Abstract non-narrative game passes proposal stage via explicit opt-out
- **WHEN** a document declares `meta.stage: "proposal"` with valid `proposal.pillars`, `targetAudience`, `progressionArc`, `scopeAndMilestones`, `risks`, and `narrativeAndWorld: { "notApplicable": true, "reason": "Abstract score-attack arcade puzzle" }`
- **THEN** validation succeeds

---

### Requirement: Cross-cutting core systems separation
The schema MUST capture shared cross-cutting mechanics in `coreSystems` — including `camera`, `timeModel`, `controls`, `gameFeel`, `audio`, and `multiplayer` — so individual genre schemas remain focused on genre-specific mechanics without duplicating common fields.

#### Scenario: Shared core systems describe dimension, camera, time model, and controls once
- **WHEN** a spec defines a 2D real-time platformer blended with a roguelite overlay
- **THEN** `technical.dimension`, `coreSystems.camera`, `coreSystems.timeModel`, and `coreSystems.controls` are declared once at the shared layer rather than repeated inside each genre module

---

### Requirement: Composable genre blending
The `mechanics` object MUST define `primaryGenre` (a valid registered genre ID) and a `genres` map keyed by registered genre IDs, supporting one primary genre plus zero or more overlay/blended genre modules validated against their respective per-genre schemas.

#### Scenario: Blended multi-genre specification validates all included modules
- **WHEN** a spec sets `mechanics.primaryGenre` to `"platformer-2d"` and provides valid module objects for both `"platformer-2d"` and `"roguelike-roguelite"` under `mechanics.genres`
- **THEN** both genre objects are validated against their respective JSON Schemas and validation succeeds

#### Scenario: Invalid field inside a secondary blended genre fails validation
- **WHEN** a spec blends `"deckbuilder"` under `mechanics.genres` with an invalid enum value for `acquisitionModel`
- **THEN** validation fails pointing specifically to `/mechanics/genres/deckbuilder/acquisitionModel`

---

### Requirement: First-class genre-typed embedded mini-games
The `mechanics.miniGames` array MUST model embedded or alternating sub-loops with `id`, `name`, `genre` (a registered genre ID), `trigger`, `durationSeconds`, `frequency`, `stakes` (`success` and `failure` links back to the main loop), `optionalInMainLoop`, and a `config` object validated against the referenced genre's JSON Schema.

#### Scenario: Embedded mini-game validates its config against its declared genre schema
- **WHEN** a spec includes a mini-game with `genre: "lockpicking-hacking"` and a valid `config` object matching `lockpicking-hacking.schema.json`
- **THEN** validation succeeds

#### Scenario: Mini-game config violating its declared genre schema is rejected
- **WHEN** a spec includes a mini-game with `genre: "fishing-foraging"` whose `config` is missing required fields from `fishing-foraging.schema.json`
- **THEN** validation fails pointing to the mini-game's `config` path

---

### Requirement: Multi-slice prototype planning and playtest iteration log
The `slices` array MUST support one or more independently targetable playable slices, each capturing `id`, `name`, `purpose`, `stageTarget`, `includedGenres`, `includedMiniGames`, optional `runtimeOverride`, `outOfScope`, `hypotheses[]` (question, passCriteria, status), `iterations[]` (rev, date, feedback, specChanges, verdict), and overall `status`.

#### Scenario: Multiple playable slices isolate main loop and mini-game prototypes
- **WHEN** a Stage 2 (`slices`) spec defines a slice `"core-combat"` targeting only `includedGenres: ["top-down-action"]` and a second slice `"vault-minigame"` targeting `includedMiniGames: ["vault-bypass"]`
- **THEN** both slices validate cleanly and independently track their own hypotheses and playtest iterations

#### Scenario: Playtest iteration log records tuning history and hypothesis outcomes
- **WHEN** a slice appends an iteration entry with `rev`, `feedback`, `specChanges`, and `verdict: "validated"` and updates a hypothesis `status` to `"validated"`
- **THEN** validation succeeds and preserves the iteration history on the slice

---

### Requirement: Structured art direction for visual critique
The `artDirection` schema MUST model structured hex color `palette` roles (`background`, `surface`, `primary`, `secondary`, `accent`, `hazard`, `text`), `styleKeywords`, `prototypeVisuals`, `targetVisuals`, `typography`, `lightingAndMood`, and `moodboard[]` entries (`title`, `source`, optional `imagePath` or `imageUrl`, `take`, and `avoid`).

#### Scenario: Valid hex palette and moodboard entries pass validation
- **WHEN** `artDirection.palette` provides 6-digit hex color strings (e.g., `#0E101A`) and `moodboard` entries include image references and `take`/`avoid` critique notes
- **THEN** validation succeeds

#### Scenario: Malformed hex color code is rejected
- **WHEN** `artDirection.palette.accent` is set to `"bright-pink"` instead of a valid hex color string
- **THEN** schema validation fails citing the invalid color pattern

---

### Requirement: Creative escape hatches under strict schemas
Every genre schema MUST include a `uniqueTwist` string field (and optional `notes`) for mechanics outside predefined enums, and the root registry MUST support the `"custom"` genre module for unconventional prototypes.

#### Scenario: Unconventional prototype uses custom genre module
- **WHEN** a spec declares `primaryGenre: "custom"` and populates `mechanics.genres.custom` with `archetypeName`, `coreVerb`, `loopSummary`, `rules`, and `uniqueTwist`
- **THEN** validation succeeds without disabling strict schema validation

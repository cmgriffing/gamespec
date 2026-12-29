## ADDED Requirements

### Requirement: Canonical versioned game document

GameSpec SHALL store the authoritative design in JSON with a stable game ID, a schema version, a revision ID, an optional parent revision, and an authoring stage. The document SHALL support a working title, pitch, player experience, genre labels, inspirations and their intended influences, play loop, actions, mechanics, target devices, dimensions, camera, controls, framework preference, art direction, media references, and optional story and world details.

#### Scenario: Describe an unconventional target

- **WHEN** a designer describes a game with movement on a 2D grid, 3D graphics, a fixed camera and a preferred framework
- **THEN** the JSON preserves those choices independently and distinguishes a preference from a mandatory framework
- **AND** a builder can recover them without an interview transcript or review page

#### Scenario: Describe an open-ended experience

- **WHEN** a designer specifies a photography sandbox with no score, victory condition or narrative
- **THEN** the proposal can describe exploration, framing and feedback without inventing a story, loss condition or timer

### Requirement: Explicit creative latitude

The document SHALL distinguish required rules, preferences, bounds, open choices, experimental choices and exclusions. It SHALL preserve decision IDs, origin and rationale, distinguish assumptions from designer commitments, and track unresolved topics separately from decisions delegated to the builder.

#### Scenario: Preserve delegation

- **WHEN** the designer requires turn-based actions, leaves dash distance open, and asks to compare ways to present threats
- **THEN** the document identifies the timing rule as required, distance as open, and threat presentation as experimental
- **AND** validation leaves all three decisions unchanged

#### Scenario: Enforce bounds and exclusions

- **WHEN** the brief requires encounters between two and five minutes and excludes persistent upgrades
- **THEN** the document expresses the range with units and the exclusion independently of preferences
- **AND** an inverted range or a simultaneous requirement for persistent upgrades produces a validation error

### Requirement: Validation by stage

GameSpec SHALL validate documents locally against versioned JSON Schema definitions, including constraints for each active mechanic. A draft SHALL permit incomplete answers. A proposal SHALL require a working identity, player experience and core loop. A prototype-ready brief SHALL also define the hypothesis, scope, exclusions, playable setup, required behavior, at least one reproducible shared check, a short human playtest plan, and no unresolved decisions that block the experiment.

#### Scenario: Stop at a proposal

- **WHEN** a proposal has a coherent concept and loop but no test plan
- **THEN** proposal validation succeeds and prototype readiness reports the missing test plan
- **AND** the original proposal remains usable

#### Scenario: Compose multiple mechanics

- **WHEN** a prototype uses cards and guard detection with an explicitly delegated draw policy
- **THEN** validation checks both active mechanics and accepts the delegated policy
- **AND** it imposes no requirements for unrelated mechanics such as crafting

### Requirement: Actionable consistency diagnostics

Validation SHALL distinguish structural errors, consistency errors and advisory design concerns. It SHALL reject unsupported schema versions, duplicate identifiers, missing referenced decisions, unavailable required inputs and contradictory structured constraints. A shared check SHALL identify the decisions it verifies and SHALL NOT enforce a particular value for a delegated choice. Each diagnostic SHALL identify the affected location, cause and a possible correction without rewriting the source.

#### Scenario: Protect an open choice from an overly specific check

- **WHEN** a brief leaves dash distance open but a shared check requires a two-tile dash
- **THEN** readiness identifies the conflict between the check and the open decision
- **AND** the designer can replace the check with a shared outcome or reserve the distance check for an interpretation that chooses two tiles

#### Scenario: Detect an impossible reference

- **WHEN** an otherwise well-formed check refers to a removed action
- **THEN** the readiness check fails with the check's location and the unresolved action ID
- **AND** no action is silently created

#### Scenario: Retain a judgment call

- **WHEN** a reviewer suspects that new players might find the opening challenge difficult
- **THEN** the concern can be recorded for playtesting without invalidating a structurally valid brief

#### Scenario: Unknown schema version

- **WHEN** a document declares a schema version that the local tool cannot read
- **THEN** validation reports the unsupported version and leaves the document intact

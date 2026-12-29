## ADDED Requirements

### Requirement: Stage-specific guidance

The Agent Skill SHALL identify the requested operation and retrieve only the guidance needed for the active step. Startup SHALL provide routing and discovery instructions without embedding the full workflow collection, genre questions, schemas, examples or rendering templates. Validation and rendering SHALL be usable without loading the interview material.

#### Scenario: Start from a short pitch

- **WHEN** a designer introduces a stealth card game
- **THEN** the skill loads the relevant exploration step and can identify matching question groups from compact metadata
- **AND** a trace of retrieved resources excludes unrelated genres, later evaluation instructions and the HTML template

#### Scenario: Request a review directly

- **WHEN** a designer asks to render a saved proposal
- **THEN** the skill goes directly to the review operation without asking gameplay questions

### Requirement: Adaptive authoring

The skill SHALL accept a short pitch, existing notes or a saved game. It SHALL extract stated facts before asking a small batch of related questions, prioritize decisions that change the experiment, explain consequential trade-offs and allow the designer to request options, delegate, experiment, skip, defer or revisit a topic. It SHALL permit stopping at a proposal.

#### Scenario: Use supplied information

- **WHEN** notes specify every card advances the guard and the designer wants to explore different movement models
- **THEN** the interview records the timing rule, leaves movement experimental and skips requests for a fixed dash distance
- **AND** it can ask whether the guard reacts partway through a move if that distinction affects the experiment

#### Scenario: Defer a possible feature

- **WHEN** the designer mentions roguelite progression but excludes it from the current experiment
- **THEN** the skill retains the future idea separately from prototype scope and skips questions about permanent upgrades

#### Scenario: Prepare a handoff

- **WHEN** the designer asks to proceed to prototyping
- **THEN** the skill summarizes the hypothesis, commitments, builder freedoms, exclusions, shared checks and playtest plan
- **AND** it surfaces any remaining blocking questions without requiring answers for unrelated future features

### Requirement: Resume and reconsider affected decisions

The skill SHALL save a compact checkpoint with the game revision, operation, stage, addressed question IDs, deferred topics and next unresolved decision. On resume it SHALL read current decisions from the game JSON, reconcile changes with the checkpoint, and revisit only affected topics. A missing or stale checkpoint SHALL NOT overwrite authoritative JSON.

#### Scenario: Continue without chat history

- **WHEN** a fresh session resumes a saved interview after art direction has been decided
- **THEN** it continues at the next relevant open decision without requesting the original transcript or repeating art direction questions

#### Scenario: Change the timing model

- **WHEN** a designer changes a turn-based game to real time between sessions
- **THEN** the skill flags dependent turn-order rules and checks for reconsideration
- **AND** it preserves unrelated decisions about presentation and audience

## Why

A promising game idea can take several prototypes to understand. Designers need a way to hand the same brief to independent builders, compare what players actually experience, and revise the idea before investing in a polished demo.

## What Changes

- Introduce a portable GameSpec Agent Skill that turns a pitch or existing notes into a game proposal, then a brief for a one-shot prototype. Load guidance by stage, genre, and mechanic as the conversation develops.
- Make versioned JSON the only authoritative game specification. Validate it against JSON Schema, check the consistency of its references and rules, and distinguish unresolved questions from deliberate creative freedom.
- Provide a searchable library covering [120 genre and subgenre profiles](genre-coverage.md), including questions about interactions in hybrid games. Keep the full library out of the initial prompt.
- Render an optional HTML document for human review with imagery, visual explanations, and the source revision. Designers revise the JSON through the skill. The HTML can be discarded at any time.
- Give independent builders the same frozen brief, capture each interpretation, and evaluate each demo using both observable rule checks and a short human playtest.
- Compare the evidence, then carry selected discoveries into a new revision, explore another direction, stop, or recommend the idea for further development.

## Capabilities

### New Capabilities

- `game-specification` — Canonical JSON, creative constraints, validation, and revision identity.
- `guided-interview` — Staged, resumable authoring with progressive disclosure.
- `question-catalog` — Selective retrieval of genre, mechanic, and interaction questions.
- `html-review` — Regenerable visual review of a specific JSON revision and its referenced assets.
- `prototype-handoff` — Independent one-shot briefs and records of actual builder decisions.
- `prototype-evaluation` — Rule checks, playtests, comparisons, and evidence-based revision.

### Modified Capabilities

None.

## Impact

This is the first change in a repository with no existing product APIs or specifications. It introduces a skill package, local validation and rendering tools, question data, examples, and tests. It does not require a hosted service, a particular model, a game engine, or a running editor. Building a production game and automatically orchestrating coding agents are outside this change.

See the [design](design.md) for a worked example and the [implementation plan](tasks.md) for delivery order.

## Why

Prototyping game ideas with AI agents frequently stalls when prompts are either too vague to produce fun, playable mechanics or bloated like traditional game design documents (GDDs) that overwhelm one-shot generation. `gamespec` solves this by establishing a formal, JSON Schema-validated specification and interactive Agent Skill designed around an iterative loop: define a focused playable slice, one-shot a throwaway prototype, playtest and validate hypotheses, iterate on the spec until the core loops click, and then progressively promote the same spec into a rich proposal and visual critique document before investing in polished implementation.

## What Changes

- Introduce a modular **JSON Schema Draft 2020-12** specification format (`gamespec.json`) with stage-aware progressive validation across three lifecycle depth profiles: `loop`, `slices`, and `proposal`.
- Introduce **composable genre blending** (primary genre + overlay genres) and **genre-typed embedded mini-games** as first-class structures alongside shared cross-cutting core systems (dimension/camera, time/pacing, controls, game feel/juice, audio, multiplayer) to prevent schema duplication.
- Introduce a **comprehensive catalog of 64 genre and mini-game modules across 8 families plus a `custom` fallback**, each pairing a strict JSON Schema (`schemas/genres/<id>.schema.json`) with an on-demand Markdown interview pack (`skills/gamespec/references/genres/<id>.md`).
- Introduce the **`gamespec` Agent Skill** (`skills/gamespec/SKILL.md` + progressive-disclosure references) supporting five modes: `draft`, `iterate` (post-playtest patching), `expand` (adding slices/mini-games), `promote` (upgrading stage depth), and `audit` (one-shot readiness checks), including proactive mini-game brainstorming.
- Introduce a **Node + TypeScript (`tsx`) CLI and Ajv validator** (`validate`, `render`, `list-genres`, `audit`, `init`) with human-friendly validation reporting and registry parity testing.
- Introduce a **Hono JSX static HTML renderer** that compiles any validated `gamespec.json` into a single standalone, print-ready HTML document for human review and art direction critique (live hex palettes, prototype-vs-target visual comparison, moodboard gallery with optional `--inline-images` base64 embedding, SVG loop/mini-game diagrams, and slice validation trackers).
- Provide validated example specs at all three lifecycle stages (`loop`, `slices`, `proposal`) and an automated test suite verifying schema compilation, registry parity, fixtures, and HTML generation.

## Capabilities

### New Capabilities
- `spec-schema`: Modular JSON Schema Draft 2020-12 root and domain schemas covering stage-gated lifecycle depth (`loop`, `slices`, `proposal`), core identity, technical/one-shot constraints, cross-cutting systems, art direction, composable genres, embedded mini-games, multi-slice playtest logs, and proposal sections.
- `genre-catalog`: Comprehensive registry of 64 genre and micro/mini-game modules across 8 families plus `custom`, pairing strict JSON Schemas with progressive-disclosure Markdown interview packs, presets, one-shot guardrails, and automated parity verification.
- `agent-skill`: Installable `gamespec` Agent Skill defining conversational interview protocols across `draft`, `iterate`, `expand`, `promote`, and `audit` modes, progressive genre loading, proactive mini-game suggestion, and deterministic CLI validation/rendering.
- `cli-and-validator`: Node + TypeScript (`tsx`) CLI and Ajv Draft 2020-12 validation engine supporting stage-aware and genre-dispatched validation, formatted diagnostics, catalog discovery, spec scaffolding, and one-shot readiness checks.
- `html-renderer`: Hono JSX static renderer producing a standalone, self-contained HTML specification and art-critique document with tabbed views, live palette swatches, moodboard gallery with optional `--inline-images` embedding, SVG loop diagrams, slice trackers, and print-to-PDF styling.

### Modified Capabilities
<!-- None; greenfield repository. -->

## Impact

- **Repository layout**: Scaffolds a new TypeScript (Node + `tsx`) project in `gamespec` containing `schemas/`, `skills/gamespec/`, `src/`, `examples/`, `tests/`, `package.json`, and `tsconfig.json`.
- **Dependencies**: Minimal runtime footprint centered on `ajv`, `ajv-formats`, `hono`, TypeScript, and `tsx` (plus Node built-in test runner or `vitest` for verification).
- **Future extensibility**: Formal JSON Schemas and structured genre metadata establish a stable contract so a future interactive GUI or TUI spec builder can consume the exact same schemas, validator, and HTML renderer without redefining the data model.

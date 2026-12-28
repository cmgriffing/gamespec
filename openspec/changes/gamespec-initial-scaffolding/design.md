## Context

`gamespec` is a greenfield repository designed to make AI-assisted game prototyping systematic, testable, and iterative. Today, pitching a game idea to a coding agent usually fails in one of two ways: underspecified prompts yield floaty, generic prototypes that miss the core loop, while heavyweight traditional GDDs drown a one-shot generator in irrelevant narrative and late-game scope.

Our core workflow inverts that pattern:
1. Capture a tight, formal, **JSON Schema-validated** specification (`gamespec.json`) via a conversational **Agent Skill**.
2. Use the spec to one-shot throwaway playable prototype slice(s) (main loop and/or isolated mini-games).
3. Playtest, critique, and **iterate on the spec** (recording learnings and hypotheses) until the core loops genuinely work.
4. Progressively promote the **same** spec document from `loop` → `slices` → `proposal`, rendering a standalone visual HTML document for human review and art direction critique before committing to polished production code.

Runtime & stack constraints agreed during exploration:
- **Node.js + TypeScript (`tsx`)** for direct execution, CLI, and tests
- **Ajv (Draft 2020-12)** + `ajv-formats` for deterministic JSON Schema validation
- **Hono JSX (`hono/jsx`)** for compiling validated specs into standalone offline HTML documents (with optional `--inline-images` base64 embedding)

## Goals / Non-Goals

**Goals:**
- Establish a clean, additive, stage-gated JSON Schema Draft 2020-12 spec format (`loop` → `slices` → `proposal`) with strict `additionalProperties: false` and explicit creative escape hatches (`uniqueTwist`, `custom` genre).
- Support **composable genre blending** (`primaryGenre` + overlay modules in `mechanics.genres`) and **genre-typed embedded mini-games** (`mechanics.miniGames[]`) backed by shared cross-cutting `coreSystems` so genre schemas stay DRY and sharp.
- Deliver a comprehensive **65-module catalog** (64 genres & mini-game micro-modules across 8 families + `custom`), each with a strict JSON Schema and a paired progressive-disclosure Markdown interview pack, kept in lockstep via a canonical `registry.json` and automated parity tests.
- Deliver an installable **`gamespec` Agent Skill** (`skills/gamespec/SKILL.md` + `references/`) supporting `draft`, `iterate`, `expand`, `promote`, and `audit` workflows, pitch-first extraction, proactive mini-game brainstorming, and mandatory CLI validation/rendering.
- Deliver a **Node + `tsx` CLI** (`validate`, `render`, `list-genres`, `audit`, `init`) and a **Hono JSX HTML renderer** tailored for visual/art direction critique (hex swatches with WCAG contrast, prototype-vs-target visuals, moodboard with `--inline-images`, SVG loop diagrams, slice trackers, and print-to-PDF layout).
- Keep the schemas, registry, validator, and renderer cleanly decoupled so a future GUI or TUI spec builder can consume them directly.

**Non-Goals:**
- Building an interactive web GUI or TUI spec editor in this initial change (deferred until the schema and skill process stabilize in practice).
- Building an automated game-code generator or game-engine runner inside this repository (the spec is designed to *feed* one-shot prototype builders cleanly, not execute games itself).
- Supporting external database storage, remote SaaS hosting, or multi-user real-time collaboration.

## Decisions

### 1. Single Additive Spec Document with Stage-Gated Validation
**Decision:** Use one `gamespec.json` schema whose `meta.stage` (`"loop" | "slices" | "proposal"`) drives JSON Schema `allOf` + `if / then` conditional requirements, rather than separate schemas or file formats per stage.

**Rationale:** Users validate a core loop first, expand into multiple slices (and mini-games), and finally promote the validated concept into a full proposal. Making stages additive avoids throwaway rewrites, keeps validated playtest history right next to the pitch, and lets `gamespec validate --stage proposal` act as a promotion checklist showing exact missing fields.

**Alternatives considered:** Separate `loop.json` and `proposal.json` schemas (rejected: creates awkward conversion steps and splits playtest evidence from the proposal).

---

### 2. Composable Genre Map + First-Class Genre-Typed Mini-Games
**Decision:** Model genres via `mechanics.primaryGenre` + `mechanics.genres: Record<GenreId, GenreConfig>`, and model embedded/alternating sub-loops via `mechanics.miniGames[]`, where each mini-game specifies loop integration metadata (`trigger`, `durationSeconds`, `frequency`, `stakes`, `optionalInMainLoop`) plus a `config` validated against the **same** modular genre schema registry.

**Rationale:** Modern indie prototypes are routinely hybrids (*Balatro*, *Dave the Diver*, *Hollow Knight*, *Cult of the Lamb*). A single exclusive `oneOf` genre enum breaks hybrids immediately. Reusing the exact same lightweight genre schemas for both blended main-loop genres and embedded mini-games avoids maintaining two parallel schema catalogs and makes any mini-game trivial to target as an isolated playable slice.

**Alternatives considered:** Exclusive single-genre `oneOf` tree (rejected: hostile to hybrid games); ad-hoc untyped mini-game descriptions (rejected: loses validation and concrete mechanics for one-shotting mini-game slices).

---

### 3. Shared Cross-Cutting `coreSystems` Layer
**Decision:** Extract `dimension`/`framework`/`assetStrategy` into `technical`, and `camera`, `timeModel`, `controls`, `gameFeel`, `audio`, and `multiplayer` into `coreSystems`.

**Rationale:** With 65 modules, duplicating 2D/3D, camera, controls, or real-time-vs-turn-based questions inside every genre schema would cause massive bloat and conflicting definitions when blending two genres. Keeping cross-cutting concerns in `coreSystems` allows each genre schema to stay tight (~30–90 lines) and focused purely on genre-defining mechanics.

---

### 4. Strict `additionalProperties: false` + Light Mandatory Floor + Creative Escape Hatches
**Decision:** Enforce `additionalProperties: false` on every root, core, and genre schema, while keeping each genre module's `required` list small (2–5 load-bearing fields), providing sensible defaults on deeper tuning knobs, including `uniqueTwist` on every genre schema, and providing a `custom` genre module.

**Rationale:** LLM agents frequently hallucinate or misspell JSON property names if `additionalProperties` is left open. Strict schemas catch mistakes deterministically via Ajv, while `uniqueTwist` and `custom` prevent rigid enums from constraining inventive game mechanics.

---

### 5. Two-Stage Validation Engine (Ajv Draft 2020-12 + Semantic Integrity Pass)
**Decision:** Load `schemas/gamespec.schema.json`, shared domain schemas, and all 65 genre schemas into an `Ajv2020` instance keyed by `$id`, validate root + stage rules, dynamically dispatch validation for every key in `mechanics.genres` and every `mechanics.miniGames[].config` against its corresponding genre schema `$id`, and then run a deterministic TypeScript semantic validator for cross-field invariants (`primaryGenre in genres`, slice `includedGenres`/`includedMiniGames` referential checks, unique slice/mini-game IDs).

**Rationale:** Dispatching genre and mini-game validation programmatically via the canonical registry avoids generating a brittle 65-branch `if/then` megaschema in JSON, gives crystal-clear error paths (`/mechanics/miniGames/0/config/...`), and still allows `schemas/gamespec.schema.json` to reference `_registry.schema.json` cleanly for standalone JSON Schema tooling (`properties` map / `$ref` per genre ID on `mechanics.genres`).

*(Note: For `mechanics.genres`, we CAN declare explicit `$ref` properties for all 65 genre IDs with `additionalProperties: false` in a generated/maintained `schemas/genres/_map.schema.json` so standalone IDE/JSON-Schema validators like VS Code also get full autocomplete and validation out of the box! Meanwhile, `miniGames[].config` uses `allOf` / dynamic Ajv dispatch so both standalone tools and the CLI validate it accurately.)*

---

### 6. Registry-Governed Catalog & Progressive-Disclosure Agent Skill
**Decision:** Make `schemas/genres/registry.json` the single source of truth for module metadata (`id`, `name`, `family`, `roles`, `summary`, `exampleGames`, `pairsWellWith`, `suggestedMiniGames`, `schemaPath`, `guidePath`). Keep `skills/gamespec/SKILL.md` concise and route agents through `references/genres/_index.md` to load only the 1–4 selected genre Markdown guides. Enforce 100% parity between `registry.json`, `.schema.json` files, `.md` guides, `_map.schema.json`, and `_index.md` via automated tests.

**Rationale:** Loading 65 genre question packs simultaneously would waste tens of thousands of tokens of context window. Progressive disclosure keeps interviews fast and sharp, while parity tests guarantee schemas, skill docs, and CLI discovery never drift apart.

---

### 7. Hono JSX Static HTML Renderer with `--inline-images`
**Decision:** Use `hono/jsx` (`renderToString` / JSX evaluation to HTML string) in Node + `tsx` to render a single self-contained `.html` file containing inline CSS, accessible tab-switching vanilla JS, `@media print` proposal formatting, live palette swatches with WCAG contrast ratios, inline SVG loop diagrams, and opt-in `--inline-images` base64 embedding for local moodboard images.

**Rationale:** Game specs and especially art direction are difficult to critique in plain Markdown. Hono JSX gives full TypeScript type safety, automatic HTML escaping, clean component composition (`ArtBoard`, `LoopDiagram`, `SliceTracker`, `GenreCards`), and zero frontend bundler overhead. Keeping `--inline-images` opt-in preserves fast lightweight renders during rapid local iteration while allowing single-file portable sharing when pitching a proposal.

---

### 8. Repository Architecture

```
gamespec/
├── package.json                       # Node + tsx, ajv, ajv-formats, hono, typescript, vitest
├── tsconfig.json                      # jsx: react-jsx, jsxImportSource: hono/jsx, strict: true
├── schemas/
│   ├── gamespec.schema.json           # Root Draft 2020-12 schema (stage-gated if/then)
│   ├── core.schema.json               # meta, identity, technical, coreSystems
│   ├── art-direction.schema.json      # palette, prototypeVisuals, targetVisuals, moodboard
│   ├── slice.schema.json              # slices[], hypotheses[], iterations[]
│   ├── proposal.schema.json           # pillars, audience, narrativeAndWorld, progression, risks
│   ├── minigame.schema.json           # embedded mini-game wrapper
│   └── genres/
│       ├── registry.schema.json       # Schema validating registry.json
│       ├── registry.json              # Canonical manifest for all 65 modules
│       ├── _id.schema.json            # Enum of all 65 valid genre IDs
│       ├── _map.schema.json           # Property map referencing all 65 genre schemas (IDE autocomplete!)
│       └── <65-modules>.schema.json   # Dedicated per-genre JSON Schemas
├── skills/
│   └── gamespec/
│       ├── SKILL.md                   # Installable skill: 5 modes + progressive disclosure rules
│       └── references/
│           ├── core-interview.md      # Pitch extraction + core/art/slice interview playbook
│           ├── mini-game-advisor.md   # Pacing-contrast mini-game suggestion framework
│           ├── one-shot-guardrails.md # Scope-cutting & prototype-asset fidelity rules
│           └── genres/
│               ├── _index.md          # Compact 65-module routing table by family
│               └── <65-modules>.md    # Question bank, presets, guardrails & pitfalls per genre
├── src/
│   ├── index.ts                       # Public programmatic API exports
│   ├── cli.ts                         # CLI: validate | render | list-genres | audit | init
│   ├── types.ts                       # TypeScript interfaces matching schemas
│   ├── registry.ts                    # Loader & filter helpers for registry.json
│   ├── validator.ts                   # Ajv 2020-12 compiler + dynamic dispatch + semantic checks
│   ├── auditor.ts                     # Deterministic one-shot readiness heuristics
│   ├── starter.ts                     # Starter gamespec.json generator for `init`
│   └── render/
│       ├── index.tsx                  # Entry: validate, resolve/inline images, render HTML
│       ├── contrast.ts                # WCAG relative luminance & contrast ratio calculator
│       ├── images.ts                  # Local image resolver & --inline-images base64 encoder
│       ├── styles.ts                  # Embedded CSS (responsive dark/light-clean + @media print)
│       ├── clientScript.ts            # Tiny progressive-enhancement tab switcher
│       └── components/
│           ├── Document.tsx           # Full HTML5 shell + header + tab layout
│           ├── OverviewTab.tsx        # Pitch, pillars, tech constraints, core systems, controls
│           ├── SlicesTab.tsx          # Slice cards, hypotheses, outOfScope, playtest log
│           ├── MechanicsTab.tsx       # Genre cards, mini-game cards, generic config renderer
│           ├── LoopDiagram.tsx        # Inline SVG core loop + blended genres + mini-games graph
│           ├── ArtBoardTab.tsx        # Live swatches + WCAG badges, proto vs target, moodboard
│           └── ProposalTab.tsx        # Story/world, progression arc, scope/milestones, risks
├── examples/
│   ├── assets/                        # Small local SVG moodboard fixtures for --inline-images demo
│   ├── loop-neon-tether.gamespec.json # Stage 1 (loop) example
│   ├── slices-neon-tether.gamespec.json # Stage 2 (slices + mini-game + playtest log) example
│   └── proposal-neon-tether.gamespec.json # Stage 3 (proposal + art moodboard) example
└── tests/
    ├── registry-parity.test.ts        # Enforces 100% parity across 65 schemas, guides, map, index
    ├── validator.test.ts              # Stage progression, genre blending, mini-games, semantic errors
    ├── auditor.test.ts                # One-shot readiness heuristic checks
    ├── renderer.test.ts               # HTML output, escaping, SVG diagram, --inline-images, print CSS
    └── cli.test.ts                    # End-to-end CLI subcommand & exit code tests
```

## Risks / Trade-offs

- **[Breadth vs. depth across 65 genre modules]** → Authoring 65 schemas and 65 question packs risks shallow boilerplate if rushed. **Mitigation:** Author modules by family using a strict quality bar (specific domain enums, real feel/balance knobs, concrete presets, and real AI prototyping pitfalls per genre) and validate every schema against positive/negative assertions in tests.
- **[Schema & guide drift over time]** → Adding or renaming a genre could leave `_index.md`, `_id.schema.json`, `_map.schema.json`, or `registry.json` out of sync. **Mitigation:** `tests/registry-parity.test.ts` fails immediately on any mismatch across all five artifacts, plus cross-checks every `pairsWellWith` and `suggestedMiniGames` ID.
- **[Large HTML bundles with `--inline-images`]** → High-resolution PNG moodboard screenshots embedded as base64 can create multi-megabyte HTML files. **Mitigation:** Keep `--inline-images` opt-in (relative paths by default) and emit a stderr size warning when any inlined image exceeds 2 MB.
- **[Strict schemas slowing early ideation]** → `additionalProperties: false` can feel punishing if too many fields are required up front. **Mitigation:** Enforce a light 2–5 field `required` floor per genre, keep Stage 1 (`loop`) minimal, provide `uniqueTwist` on every module, and support the `custom` genre escape hatch.
- **[Node + `tsx` JSX configuration for Hono]** → `tsx` must honor `jsxImportSource: "hono/jsx"` consistently across CLI execution and tests. **Mitigation:** Configure `tsconfig.json` (`"jsx": "react-jsx"`, `"jsxImportSource": "hono/jsx"`) and verify both `tsx src/cli.ts` and `vitest` / `tsc --noEmit` in automated tests.

## Open Questions

- None blocking implementation of this scaffolding change.
- Future follow-up ideas (explicitly out of scope here): a companion one-shot prototype builder skill that consumes `gamespec.json` + a target slice ID; an interactive web/TUI spec editor driven directly by `schemas/`; and a spec-revision diff view in the HTML renderer.

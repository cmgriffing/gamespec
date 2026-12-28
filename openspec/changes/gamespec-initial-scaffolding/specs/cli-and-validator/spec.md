## ADDED Requirements

### Requirement: Node.js + TypeScript (tsx) runtime and CLI entry point
The package MUST run on Node.js with TypeScript (`tsx` for direct TypeScript execution alongside `tsc` typechecking/build) and expose a `gamespec` CLI executable supporting `validate`, `render`, `list-genres`, `audit`, and `init` subcommands.

#### Scenario: Running CLI via tsx or npm script succeeds
- **WHEN** a user or agent invokes `npx tsx src/cli.ts --help` or `npm run gamespec -- --help`
- **THEN** the CLI prints usage documentation for `validate`, `render`, `list-genres`, `audit`, and `init` and exits with code `0`

---

### Requirement: Ajv Draft 2020-12 structural and dynamic genre validation
The validator engine MUST compile `schemas/gamespec.schema.json`, all shared domain schemas, and all 65 modular genre schemas using Ajv Draft 2020-12 (`ajv/dist/2020`) and `ajv-formats`, validating root structure, stage-gated requirements, every entry in `mechanics.genres`, and every `mechanics.miniGames[].config` against its declared genre schema.

#### Scenario: Valid spec passes structural and genre validation
- **WHEN** `gamespec validate examples/loop-neon-tether.gamespec.json` is executed
- **THEN** the validator returns valid status and exits with code `0`

#### Scenario: Stage preview flag checks readiness for promotion
- **WHEN** `gamespec validate <loop-spec.json> --stage proposal` is executed on a Stage 1 (`loop`) spec
- **THEN** the validator evaluates the document as if `meta.stage` were `"proposal"` and lists every missing field required to promote, exiting with code `1`

---

### Requirement: Cross-field semantic integrity validation
In addition to JSON Schema validation, the validator MUST enforce cross-reference invariants:
- `mechanics.primaryGenre` MUST exist as a key in `mechanics.genres`
- Every entry in `slices[].includedGenres` MUST exist as a key in `mechanics.genres`
- Every entry in `slices[].includedMiniGames` MUST match an `id` in `mechanics.miniGames`
- All `slices[].id` values MUST be unique, and all `mechanics.miniGames[].id` values MUST be unique

#### Scenario: Slice referencing an undeclared mini-game ID is rejected
- **WHEN** a spec defines `slices[0].includedMiniGames: ["missing-id"]` and `"missing-id"` is not present in `mechanics.miniGames`
- **THEN** validation fails with a semantic error referencing `/slices/0/includedMiniGames/0`

#### Scenario: Primary genre missing from mechanics.genres map is rejected
- **WHEN** a spec declares `mechanics.primaryGenre: "fps"` while `mechanics.genres` only contains `"roguelike-roguelite"`
- **THEN** validation fails with a semantic error referencing `/mechanics/primaryGenre`

---

### Requirement: Structured human-readable and machine-readable diagnostics
Validation results MUST report every error with its JSON pointer `path`, `code`/`keyword`, and clear remediation `message`. The CLI MUST render concise human-readable diagnostics by default and valid JSON when `--json` is passed, returning exit code `0` on success, `1` on validation/audit failure, and `2` on invalid CLI usage or unreadable files.

#### Scenario: JSON output mode produces parseable error payload
- **WHEN** `gamespec validate broken.gamespec.json --json` is executed on an invalid spec
- **THEN** stdout contains a JSON object with `valid: false` and an `errors` array of `{ path, keyword, message }` items, and exit code is `1`

---

### Requirement: Genre catalog discovery and starter scaffolding commands
The CLI MUST provide:
- `list-genres [--family <family>] [--role <primary|overlay|mini-game>] [--json]` to inspect the 65-module catalog
- `init [out-path] [--stage <loop|slices|proposal>] [--genre <id>]` to emit a valid starter `gamespec.json`

#### Scenario: Filtering genres by mini-game role
- **WHEN** `gamespec list-genres --role mini-game --json` is executed
- **THEN** stdout outputs a JSON array of all registered modules supporting the `"mini-game"` role and exits with code `0`

#### Scenario: Scaffolding a starter spec creates a valid file
- **WHEN** `gamespec init /tmp/starter.gamespec.json --genre deckbuilder --stage loop` is executed and followed by `gamespec validate /tmp/starter.gamespec.json`
- **THEN** the generated file passes validation with exit code `0`

---

### Requirement: Deterministic one-shot readiness audit command
The CLI MUST provide `audit <spec-path> [--json]` which first runs full validation and then evaluates deterministic one-shot prototype readiness heuristics (reporting `pass`, `warn`, or `fail` checks), including:
- Flagging non-procedural external asset dependencies in Slice 1 (`loop` stage)
- Flagging slices lacking explicit `outOfScope` boundaries or testable `hypotheses`
- Flagging excessive genre/mini-game coupling inside a single initial loop slice (e.g., >3 genres/mini-games in one Stage 1 slice)
- Flagging missing or uncontrasted art palette colors

#### Scenario: Over-scoped Stage 1 slice triggers actionable readiness warnings
- **WHEN** `gamespec audit` runs on a valid spec whose Slice 1 relies on `"custom-hand-crafted-assets"` and includes 4 genres + 3 mini-games simultaneously
- **THEN** the audit reports targeted warnings recommending procedural/placeholder assets and splitting Slice 1 into isolated loop slices

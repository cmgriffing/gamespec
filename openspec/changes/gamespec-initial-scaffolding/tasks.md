## 1. Project Scaffolding & Tooling

- [x] 1.1 Initialize `package.json` for Node + TypeScript (`tsx`, `ajv`, `ajv-formats`, `hono`, `typescript`, `vitest`, `@types/node`) with `gamespec` bin entry and scripts (`gamespec`, `typecheck`, `test`, `build`)
- [x] 1.2 Create `tsconfig.json` configured for strict TypeScript, ESM Node resolution, and Hono JSX (`"jsx": "react-jsx"`, `"jsxImportSource": "hono/jsx"`) and add `.gitignore`
- [x] 1.3 Install dependencies and verify `tsx`, `tsc --noEmit`, and `vitest` execute cleanly

## 2. Core Domain & Root JSON Schemas

- [x] 2.1 Author `schemas/core.schema.json` covering `meta`, `identity`, `technical`, and cross-cutting `coreSystems` (`camera`, `timeModel`, `controls`, `gameFeel`, `audio`, `multiplayer`)
- [x] 2.2 Author `schemas/art-direction.schema.json` covering hex `palette` roles, `styleKeywords`, `prototypeVisuals`, `targetVisuals`, `typography`, `lightingAndMood`, and `moodboard[]` (`imagePath`/`imageUrl`, `take`, `avoid`)
- [x] 2.3 Author `schemas/slice.schema.json` covering `slices[]` (`id`, `name`, `purpose`, `stageTarget`, `includedGenres`, `includedMiniGames`, `runtimeOverride`, `outOfScope`, `hypotheses[]`, `iterations[]`, `status`)
- [x] 2.4 Author `schemas/proposal.schema.json` covering `pillars`, `targetAudience`, `narrativeAndWorld` (with `notApplicable` opt-out), `progressionArc`, `scopeAndMilestones`, and `risks`
- [x] 2.5 Author `schemas/minigame.schema.json` covering embedded sub-loop metadata (`id`, `name`, `genre`, `trigger`, `durationSeconds`, `frequency`, `stakes`, `optionalInMainLoop`, `config`)
- [x] 2.6 Author `schemas/gamespec.schema.json` composing all domain schemas with Draft 2020-12 stage-gated `allOf`/`if`/`then` validation rules (`loop` → `slices` → `proposal`) and `additionalProperties: false`

## 3. Genre Catalog Registry & 65 Modular JSON Schemas

- [x] 3.1 Author `schemas/genres/registry.schema.json` and canonical `schemas/genres/registry.json` enumerating all 65 modules across 8 families plus `custom` with roles, pairings, and mini-game suggestions
- [x] 3.2 Author `schemas/genres/_id.schema.json` (65-value enum) and `schemas/genres/_map.schema.json` (`$ref` map for all 65 modules with `additionalProperties: false`)
- [x] 3.3 Author JSON Schemas for **Action & Movement** (14 modules: `platformer-2d`, `platformer-3d`, `metroidvania`, `top-down-action`, `twin-stick-shooter`, `bullet-hell-shmup`, `bullet-heaven`, `fps`, `third-person-action`, `soulslike`, `fighting`, `beat-em-up`, `stealth`, `rhythm`)
- [x] 3.4 Author JSON Schemas for **Arcade, Vehicle & Sports** (5 modules: `endless-runner`, `arcade-bounce-pinball`, `racing`, `flight-space`, `sports`) and **Strategy & Tactics** (5 modules: `tower-defense`, `turn-based-tactics`, `rts`, `auto-battler`, `4x-grand-strategy`)
- [x] 3.5 Author JSON Schemas for **RPG, Runs & Risk** (6 modules: `roguelike-roguelite`, `extraction`, `action-rpg`, `turn-based-rpg`, `dungeon-crawler`, `creature-collector`) and **Narrative & Atmosphere** (7 modules: `visual-novel`, `interactive-fiction`, `point-and-click`, `mystery-deduction`, `exploration-walking-sim`, `dating-social-sim`, `survival-horror`)
- [x] 3.6 Author JSON Schemas for **Puzzle, Card, Dice & Board** (10 modules: `grid-match-puzzle`, `sokoban-logic-puzzle`, `physics-puzzle`, `spatial-escape-puzzle`, `inspection-paperwork`, `deckbuilder`, `card-battler`, `dice-slot-engine`, `word-trivia`, `board-tabletop`)
- [x] 3.7 Author JSON Schemas for **Sim, Sandbox & Management** (9 modules: `management-tycoon`, `city-base-builder`, `colony-sim`, `automation-factory`, `farming-life-sim`, `survival-crafting`, `idle-incremental`, `time-management-cooking`, `sandbox-physics-toy`)
- [x] 3.8 Author JSON Schemas for **Social & Micro/Mini-Game** (8 modules: `party-microgames`, `social-deduction`, `fishing-foraging`, `lockpicking-hacking`, `crafting-forging`, `haggling-shop`, `inventory-packing`, `timing-bar-qte`) and **Fallback** (`custom`)

## 4. Progressive-Disclosure Genre Interview Packs (65 Guides + Index)

- [x] 4.1 Author compact routing index `skills/gamespec/references/genres/_index.md` grouping all 65 modules by family with role tags and file links
- [x] 4.2 Author Markdown interview packs for **Action & Movement** (14 guides) with Stage 1 questions, Stage 2 tuning knobs, presets, one-shot guardrails, and common AI pitfalls
- [x] 4.3 Author Markdown interview packs for **Arcade, Vehicle & Sports** (5 guides) and **Strategy & Tactics** (5 guides)
- [x] 4.4 Author Markdown interview packs for **RPG, Runs & Risk** (6 guides) and **Narrative & Atmosphere** (7 guides)
- [x] 4.5 Author Markdown interview packs for **Puzzle, Card, Dice & Board** (10 guides)
- [x] 4.6 Author Markdown interview packs for **Sim, Sandbox & Management** (9 guides)
- [x] 4.7 Author Markdown interview packs for **Social & Micro/Mini-Game** (8 guides) and **Fallback** (`custom.md`)

## 5. Installable `gamespec` Agent Skill

- [x] 5.1 Author `skills/gamespec/SKILL.md` with standard skill frontmatter, progressive-disclosure rules, pitch-first extraction ergonomics, five operating modes (`draft`, `iterate`, `expand`, `promote`, `audit`), and mandatory CLI validation/render verification
- [x] 5.2 Author `skills/gamespec/references/core-interview.md` covering identity, technical/framework choices, cross-cutting core systems, art direction, slices, and Stage 3 proposal promotion questions
- [x] 5.3 Author `skills/gamespec/references/mini-game-advisor.md` defining pacing-contrast heuristics and curated mini-game recommendations by primary genre family
- [x] 5.4 Author `skills/gamespec/references/one-shot-guardrails.md` codifying prototype asset strategies, slice scoping caps, playtest hypothesis design, and post-playtest iteration checklists

## 6. Validation Engine, Readiness Auditor & CLI (`Node + tsx`)

- [x] 6.1 Author `src/types.ts` and `src/registry.ts` providing typed access and family/role filtering over `schemas/genres/registry.json`
- [x] 6.2 Author `src/validator.ts` compiling all Draft 2020-12 schemas via `ajv/dist/2020` + `ajv-formats`, supporting `--stage` override evaluation, dynamic genre and mini-game config validation, cross-reference semantic checks, and structured error formatting
- [x] 6.3 Author `src/auditor.ts` implementing deterministic one-shot readiness checks (procedural asset strategy for Slice 1, `outOfScope` presence, testable hypotheses, slice genre/mini-game coupling cap, palette contrast check)
- [x] 6.4 Author `src/starter.ts` generating valid starter `gamespec.json` scaffolds for any registered genre and stage
- [x] 6.5 Author `src/cli.ts` and `src/index.ts` exposing `validate`, `render`, `list-genres`, `audit`, and `init` subcommands with `--json`, `--stage`, `--inline-images`, `--out`, and standardized exit codes (`0`, `1`, `2`)

## 7. Hono JSX Static HTML Renderer

- [x] 7.1 Author `src/render/contrast.ts` (WCAG luminance & contrast ratio badges) and `src/render/images.ts` (relative path resolution, `--inline-images` base64 `data:` URI encoder, >2 MB warning, missing-file graceful fallback)
- [x] 7.2 Author `src/render/styles.ts` (responsive offline CSS with `@media print` proposal mode) and `src/render/clientScript.ts` (accessible ARIA tab switching)
- [x] 7.3 Author Hono JSX components: `Document.tsx`, `OverviewTab.tsx`, `SlicesTab.tsx`, `MechanicsTab.tsx` (with schema-agnostic structured config renderer), `LoopDiagram.tsx` (inline SVG primary/overlay/mini-game graph), `ArtBoardTab.tsx` (swatches, WCAG contrast, prototype vs. target visuals, moodboard gallery), and `ProposalTab.tsx`
- [x] 7.4 Author `src/render/index.tsx` integrating validation, image resolution/inlining, and static HTML rendering into `gamespec render`

## 8. Examples, Documentation & Automated Verification

- [x] 8.1 Create local sample moodboard SVG assets in `examples/assets/` and three validated example specs (`loop-neon-tether.gamespec.json`, `slices-neon-tether.gamespec.json`, `proposal-neon-tether.gamespec.json`) demonstrating stage progression, composable genres, mini-games, and playtest logs
- [x] 8.2 Write `tests/registry-parity.test.ts` verifying 100% parity across all 65 modules (`registry.json`, `.schema.json`, `.md` guides, `_id.schema.json`, `_map.schema.json`, `_index.md`, Ajv compilation, and cross-reference validity)
- [x] 8.3 Write `tests/validator.test.ts`, `tests/auditor.test.ts`, `tests/renderer.test.ts`, and `tests/cli.test.ts` covering stage gates, genre blending, mini-game validation, semantic errors, readiness heuristics, HTML escaping, SVG loop diagram, `--inline-images`, print CSS, and CLI exit codes
- [x] 8.4 Update `README.md` with quickstart, skill installation/usage, CLI reference, genre catalog summary, and example render instructions
- [x] 8.5 Run full verification (`npm run typecheck`, `npm test`, and end-to-end `validate`/`audit`/`render --inline-images` checks on all example specs)

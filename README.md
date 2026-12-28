# gamespec

Formal **JSON Schema Draft 2020-12** specification, progressive-disclosure **Agent Skill**, **Ajv validator & readiness auditor CLI**, and **Hono JSX static HTML renderer** built for iterative, one-shot AI game prototyping.

Instead of drowning an AI prototype builder in a 40-page static GDD—or starving it with a two-line prompt—`gamespec` anchors an iterative loop on one additive `gamespec.json` file:

1. **Stage 1 (`loop`):** Capture the core verb, blended genres, runtime constraints, and geometric prototype palette → one-shot a throwaway playable slice.
2. **Stage 2 (`slices`):** Playtest, record structured iteration feedback & hypothesis outcomes, add isolated mini-game slices, tune `gameFeel`, and lock `targetVisuals`.
3. **Stage 3 (`proposal`):** Promote the *exact same* validated JSON spec into a full proposal (pillars, audience, narrative/world or abstract opt-out, milestones, risks) and render a standalone, print-ready visual critique board in HTML.

---

## Quickstart

Requires **Node.js >= 20**.

```bash
npm install

# 1. Inspect the 65-module genre & mini-game catalog
npm run gamespec -- list-genres
npm run gamespec -- list-genres --role mini-game

# 2. Scaffold a valid starter spec for any registered genre
npm run gamespec -- init my-game.gamespec.json --genre deckbuilder --stage loop

# 3. Validate a spec (or preview gaps for promoting to a higher stage)
npm run gamespec -- validate examples/loop-neon-tether.gamespec.json
npm run gamespec -- validate examples/loop-neon-tether.gamespec.json --stage proposal

# 4. Run deterministic one-shot readiness checks
npm run gamespec -- audit examples/loop-neon-tether.gamespec.json

# 5. Render a standalone offline HTML critique board
npm run gamespec -- render examples/proposal-neon-tether.gamespec.json --out neon-tether.html

# Embed local moodboard images as base64 data URIs for single-file sharing
npm run gamespec -- render examples/proposal-neon-tether.gamespec.json --out neon-tether-portable.html --inline-images
```

You can also invoke the CLI directly with `npx tsx src/cli.ts <command>` or build with `npm run build` (`dist/cli.js`).

---

## CLI Reference

| Command | Description |
| --- | --- |
| `gamespec validate <spec-path> [--stage <loop\|slices\|proposal>] [--json]` | Compiles Draft 2020-12 schemas via Ajv, validates stage gates, blended genres, embedded mini-game configs, and semantic cross-references. |
| `gamespec render <spec-path> [--out <html-path>] [--inline-images] [--json]` | Validates and renders a standalone offline HTML5 specification & Art Board via Hono JSX with accessible tabs, SVG loop diagram, WCAG contrast badges, and `@media print` proposal layout. |
| `gamespec audit <spec-path> [--json] [--strict]` | Runs full validation plus deterministic one-shot readiness heuristics (procedural Slice 1 assets, `outOfScope` boundaries, falsifiable hypotheses, Slice 1 coupling cap, palette WCAG contrast). |
| `gamespec list-genres [--family <family>] [--role <primary\|overlay\|mini-game>] [--json]` | Lists and filters all 65 registered genre and mini-game modules from `schemas/genres/registry.json`. |
| `gamespec init [out-path] [--stage <loop\|slices\|proposal>] [--genre <id>] [--title <title>] [--force]` | Generates a schema-valid starter `gamespec.json` for any registered genre and lifecycle stage. |

**Exit Codes:** `0` success · `1` validation or audit failure · `2` invalid CLI usage or unreadable file.

---

## Agent Skill (`skills/gamespec/`)

`skills/gamespec/` packages an installable Agent Skill designed around **progressive disclosure** (agents consult `references/genres/_index.md` and load only the 1–4 selected genre interview packs rather than all 65 files).

### Installing the Skill
Copy or symlink `skills/gamespec` into your agent's skills directory (for example `~/.agents/skills/gamespec` or `.claude/skills/gamespec`).

### Operating Modes
- **`draft`** — Pitch-first extraction, compact thematic interview beats, proactive mini-game brainstorming (`mini-game-advisor.md`), Slice 1 scope guardrails, and mandatory CLI validation/rendering.
- **`iterate`** — Translates post-playtest feedback into concrete schema tuning edits, bumps `meta.revision`, appends to `slices[].iterations[]`, updates hypothesis statuses, and re-renders.
- **`expand`** — Adds blended overlay genres, embedded mini-games (`mechanics.miniGames[]`), or isolated follow-up playable slices.
- **`promote`** — Runs `validate --stage <target>` to discover exact missing fields and interviews only for the delta (`loop` → `slices` → `proposal`) while preserving validated playtest history.
- **`audit`** — Combines `gamespec audit` heuristics with qualitative scope and readability critique.

---

## Genre Catalog (65 Modules across 8 Families + `custom`)

Every module pairs a strict Draft 2020-12 JSON Schema (`schemas/genres/<id>.schema.json`) with a progressive-disclosure Markdown interview pack (`skills/gamespec/references/genres/<id>.md`), governed by `schemas/genres/registry.json` and enforced by automated parity tests:

| Family | Count | Highlights |
| --- | --- | --- |
| **Action & Movement** (`action-movement`) | 14 | `platformer-2d`, `platformer-3d`, `metroidvania`, `top-down-action`, `twin-stick-shooter`, `bullet-hell-shmup`, `bullet-heaven`, `fps`, `third-person-action`, `soulslike`, `fighting`, `beat-em-up`, `stealth`, `rhythm` |
| **Arcade, Vehicle & Sports** (`arcade-vehicle-sports`) | 5 | `endless-runner`, `arcade-bounce-pinball`, `racing`, `flight-space`, `sports` |
| **Strategy & Tactics** (`strategy-tactics`) | 5 | `tower-defense`, `turn-based-tactics`, `rts`, `auto-battler`, `4x-grand-strategy` |
| **RPG, Runs & Risk** (`rpg-runs-risk`) | 6 | `roguelike-roguelite`, `extraction`, `action-rpg`, `turn-based-rpg`, `dungeon-crawler`, `creature-collector` |
| **Narrative & Atmosphere** (`narrative-atmosphere`) | 7 | `visual-novel`, `interactive-fiction`, `point-and-click`, `mystery-deduction`, `exploration-walking-sim`, `dating-social-sim`, `survival-horror` |
| **Puzzle, Card, Dice & Board** (`puzzle-card-dice-board`) | 10 | `grid-match-puzzle`, `sokoban-logic-puzzle`, `physics-puzzle`, `spatial-escape-puzzle`, `inspection-paperwork`, `deckbuilder`, `card-battler`, `dice-slot-engine`, `word-trivia`, `board-tabletop` |
| **Sim, Sandbox & Management** (`sim-sandbox-management`) | 9 | `management-tycoon`, `city-base-builder`, `colony-sim`, `automation-factory`, `farming-life-sim`, `survival-crafting`, `idle-incremental`, `time-management-cooking`, `sandbox-physics-toy` |
| **Social & Micro/Mini-Game** (`social-minigame`) | 8 | `party-microgames`, `social-deduction`, `fishing-foraging`, `lockpicking-hacking`, `crafting-forging`, `haggling-shop`, `inventory-packing`, `timing-bar-qte` |
| **Fallback** (`custom`) | 1 | `custom` — strict creative escape hatch for novel verbs outside standard genres |

---

## Example Specifications

The `examples/` directory walks a single game (**Neon Tether**, a 2D grappling platformer blended with a roguelite loop and an embedded `lockpicking-hacking` vault mini-game) across all three stages:

- `examples/loop-neon-tether.gamespec.json` — Stage 1 (`loop`) tight one-shot prototype spec
- `examples/slices-neon-tether.gamespec.json` — Stage 2 (`slices`) with playtest iteration logs, embedded mini-game, `gameFeel`, and `targetVisuals`
- `examples/proposal-neon-tether.gamespec.json` — Stage 3 (`proposal`) with design pillars, milestones, risks, and local SVG moodboard assets (`examples/assets/`)

---

## Development & Verification

```bash
npm run typecheck   # Strict TypeScript check (src + tests)
npm test            # Full Vitest suite (65-module parity, validator, auditor, renderer, CLI)
npm run build       # Compile TypeScript to dist/
```

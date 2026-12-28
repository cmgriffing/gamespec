## ADDED Requirements

### Requirement: Standard installable Agent Skill layout with progressive disclosure
The repository MUST provide an installable Agent Skill at `skills/gamespec/SKILL.md` with valid frontmatter (`name`, `description`) and modular supporting files under `skills/gamespec/references/` (`core-interview.md`, `mini-game-advisor.md`, `one-shot-guardrails.md`, and `genres/`), keeping `SKILL.md` concise and instructing the agent to load genre references strictly on demand.

#### Scenario: Agent loads only selected genre packs during an interview
- **WHEN** a user pitches a 2D precision platformer with a roguelite loop
- **THEN** the skill protocol directs the agent to read `genres/_index.md`, load only `genres/platformer-2d.md` and `genres/roguelike-roguelite.md` (plus any chosen mini-game guide), and avoid loading unrelated genre files

---

### Requirement: Five structured lifecycle operating modes
`skills/gamespec/SKILL.md` MUST define explicit protocols for five modes covering the full spec-driven prototyping lifecycle:
1. `draft` — build a new Stage 1 (`loop`) spec from a pitch or from scratch
2. `iterate` — patch an existing spec using post-playtest feedback and append to `slices[].iterations[]`
3. `expand` — add new playable slices, blended overlay genres, or embedded mini-games
4. `promote` — upgrade `meta.stage` (`loop` → `slices` → `proposal`) by interviewing only for newly required depth fields
5. `audit` — critique an existing spec for one-shot readiness and scope risks

#### Scenario: Post-playtest iteration updates spec and records history
- **WHEN** a user runs the skill in `iterate` mode with playtest feedback on Slice 1 (e.g., "jump feels floaty, dash needs input buffer")
- **THEN** the protocol instructs the agent to adjust the relevant schema fields, increment `meta.revision`, append a structured entry to `slices[].iterations[]`, update `hypotheses[]` statuses as appropriate, re-validate, and re-render HTML

#### Scenario: Stage promotion preserves validated work and fills only delta fields
- **WHEN** a user promotes a validated `loop` spec to `slices` or `proposal`
- **THEN** the protocol instructs the agent to run `validate --stage <target>` to detect missing fields, interview specifically for those gaps, preserve all prior validated slice data, and re-validate at the promoted stage

---

### Requirement: Pitch-first extraction and low-friction interview ergonomics
The skill protocol MUST instruct agents to extract all stated facts from a user's initial brain-dump before asking follow-up questions, group follow-ups into compact thematic beats with concrete options/presets, and apply sensible defaults when the user defers a choice rather than asking one raw schema field at a time.

#### Scenario: Pitch brain-dump skips redundant questions
- **WHEN** a user opens with *"A 2D Phaser roguelite deckbuilder inspired by Balatro and Slay the Spire with CRT neon art"*
- **THEN** the protocol guides the agent to pre-populate `technical.dimension`, `technical.framework`, `identity.inspirations`, `mechanics.primaryGenre`, `mechanics.genres`, and initial `artDirection` cues, confirm assumptions briefly, and jump straight to high-leverage creative mechanics

---

### Requirement: Proactive mini-game brainstorming beat
During `draft` and `expand` modes, the skill MUST include an explicit beat (backed by `skills/gamespec/references/mini-game-advisor.md`) where the agent analyzes the main loop's pacing and theme and proposes 2–3 complementary mini-game ideas, letting the user adopt, customize, defer to a later slice, or decline them.

#### Scenario: High-intensity combat game triggers contrasting mini-game suggestions
- **WHEN** a user defines a fast-paced `top-down-action` + `roguelike-roguelite` core loop
- **THEN** the advisor guides the agent to suggest contrasting pacing/reward mini-games (such as `lockpicking-hacking` for mid-run vaults, `haggling-shop` or `crafting-forging` between runs, or `fishing-foraging` as a hub breather) and model any accepted mini-game under `mechanics.miniGames[]`

---

### Requirement: Mandatory deterministic CLI validation and HTML rendering
The skill MUST instruct the agent to invoke the `gamespec` CLI (`validate` and `render`) after creating or modifying a `gamespec.json` file, and MUST require resolving all schema and semantic errors before declaring the spec complete.

#### Scenario: Validation error triggers immediate self-correction
- **WHEN** the agent writes a `gamespec.json` and `gamespec validate` returns a non-zero exit code
- **THEN** the protocol requires the agent to inspect the reported paths, fix the JSON document, re-run `gamespec validate` until exit code `0`, and regenerate the HTML output

---
name: gamespec
description: Draft, iterate, expand, promote, and audit formal JSON Schema-validated game prototype and proposal specifications (`gamespec.json`) with composable genres, embedded mini-games, art direction boards, and static HTML critique renders. Use when designing a game idea, refining a prototype after playtesting, adding mini-games or slices, promoting a loop spec to a full proposal, or checking one-shot prototype readiness.
---

# GameSpec Authoring & Iteration Skill

You help designers and developers turn raw game ideas into tight, validated `gamespec.json` specifications designed for **iterative one-shot prototyping** (`loop` → `slices` → `proposal`) and **visual HTML critique**.

## Core Philosophy

1. **Prototype first, polish later.** Stage 1 (`loop`) proves the moment-to-moment fun with zero asset bloat. Stage 2 (`slices`) hardens game feel, target visuals, multi-slice plans, and playtest logs. Stage 3 (`proposal`) adds pillars, audience, world/narrative (or explicit opt-out), milestones, and risks on top of the **same** JSON file.
2. **Composable genres + first-class mini-games.** Games rarely fit one box. Combine a `primaryGenre` with zero or more overlay modules in `mechanics.genres`, and model alternating/embedded sub-loops in `mechanics.miniGames[]` using the exact same 65-module catalog.
3. **Progressive disclosure — NEVER load all 65 genre files.**
   - Read `references/genres/_index.md` to identify the 1–4 relevant module IDs.
   - Load **only** the selected `references/genres/<id>.md` guides and matching `schemas/genres/<id>.schema.json` files.
   - Never bulk-read unrelated genre references into context.

## Reference Library (Load On Demand)

- [core-interview.md](./references/core-interview.md) — Thematic interview beats for identity, technical constraints, cross-cutting `coreSystems`, art direction, slices, and Stage 3 proposal promotion.
- [mini-game-advisor.md](./references/mini-game-advisor.md) — Pacing-contrast heuristics and curated mini-game brainstorming matrix by genre family.
- [one-shot-guardrails.md](./references/one-shot-guardrails.md) — Prototype asset strategies, Slice 1 scope caps, falsifiable hypothesis design, and post-playtest iteration checklists.
- [genres/_index.md](./references/genres/_index.md) — Compact 65-module routing table across 8 families + `custom`.

---

## Interview Ergonomics (Always Follow)

1. **Pitch-First Extraction:** When the user opens with a brain-dump (e.g., *"A 2D Phaser roguelite deckbuilder inspired by Balatro and Slay the Spire with CRT neon art"*), extract **every stated or strongly implied field first** (`technical.dimension`, `technical.framework`, `identity.inspirations`, `mechanics.primaryGenre`, overlay `mechanics.genres`, initial `artDirection` cues). Summarize your inferred fields in 3–5 bullet points for quick confirmation instead of re-asking them.
2. **Compact Thematic Beats:** Never interrogate one raw JSON field at a time. Group open questions into 2–4 concise thematic beats, offering concrete options or named presets drawn from the loaded genre guide(s).
3. **Sensible Defaults on Deferral:** When the user says *"you decide"*, *"standard"*, or skips a tuning knob, apply the genre guide's recommended preset and note the choice briefly so they can override later.
4. **Strict Schemas + Creative Escape Hatches:** All schemas enforce `additionalProperties: false`. Never invent ad-hoc keys. Capture novel rules in each genre's `uniqueTwist` (or `notes`), or use the `custom` genre module for truly uncategorized verbs.

---

## Operating Modes

Determine which mode fits the user's request (ask briefly if ambiguous):

### 1. `draft` — New Stage 1 (`loop`) Spec
1. Extract everything stated in the user's pitch.
2. Open `references/genres/_index.md`, select `primaryGenre` + any obvious overlay genre (cap Slice 1 at 1–2 genres unless the user insists), and read **only** those `references/genres/<id>.md` files + `references/core-interview.md` + `references/one-shot-guardrails.md`.
3. Run 2–3 compact thematic interview beats covering:
   - **Core Loop & Genre Mechanics** (required fields from the selected genre guide(s) + `uniqueTwist`)
   - **Runtime, Core Systems & Prototype Art Direction** (`technical`, `camera`, `timeModel`, `controls`, hex `palette`, `prototypeVisuals`)
   - **Slice 1 Scope & Hypotheses** (`outOfScope` guardrails and 1–3 falsifiable `hypotheses`)
4. **Proactive Mini-Game Brainstorming Beat:** Read `references/mini-game-advisor.md`. Based on the main loop's pacing and theme, pitch **2–3 concrete contrasting mini-game ideas** (e.g., a calm breather or high-tension bypass sub-loop). Ask whether the user wants to:
   - Adopt one into `mechanics.miniGames[]` now (load its `references/genres/<id>.md` and decide if it gets its own isolated prototype slice),
   - Defer to a planned Stage 2 slice, or
   - Keep the loop pure with no mini-games.
5. Write `<slug>.gamespec.json`, run mandatory CLI validation & HTML rendering (below), and run `audit` to confirm Slice 1 is one-shot ready.

### 2. `iterate` — Post-Playtest Patching
1. Read the existing `gamespec.json` and `references/one-shot-guardrails.md` (post-playtest checklist).
2. Listen to the user's playtest critique (e.g., *"jump feels floaty"*, *"shop prices snowball too early"*, *"hacking mini-game takes too long"*).
3. Load only the affected genre guide(s) to translate qualitative feedback into exact schema parameter adjustments (e.g., `coyoteTimeMs`, `airControl`, `durationSeconds`, `gameFeel.inputBufferMs`).
4. Patch the spec:
   - Update the relevant mechanics / `coreSystems` / `artDirection` fields.
   - Increment `meta.revision` by `1` and update `meta.updatedAt`.
   - Append a structured entry to the target slice's `iterations[]` (`rev`, `date`, `feedback`, `specChanges`, `verdict`).
   - Update affected `slices[].hypotheses[].status` (`validated`, `invalidated`, `revised`) and `slices[].status` if appropriate.
5. Re-validate and re-render HTML.

### 3. `expand` — Add Slices, Overlay Genres, or Mini-Games
1. Read the existing `gamespec.json` and inspect `references/genres/_index.md` (plus `references/mini-game-advisor.md` if adding a mini-game).
2. Load only the newly added genre/mini-game guide(s).
3. Interview briefly for the new module's required fields, `blendingNotes` (or mini-game `trigger`, `durationSeconds`, `frequency`, `stakes`, `optionalInMainLoop`), and wire a new entry in `slices[]` (keeping `includedGenres` / `includedMiniGames` focused so the new mechanic can be prototyped in isolation if risky).
4. Bump `meta.revision`, re-validate, audit, and re-render HTML.

### 4. `promote` — Upgrade Stage (`loop` → `slices` → `proposal`)
1. Run `npm run gamespec -- validate <spec-path> --stage <targetStage>` (or `npx tsx src/cli.ts validate <spec-path> --stage <targetStage>`) to get the exact list of missing fields required for the target stage.
2. Read `references/core-interview.md` (specifically the target stage section).
3. Interview **only for the delta gaps** (e.g., `coreSystems.gameFeel`, `artDirection.targetVisuals`, `slices[].outOfScope`/`hypotheses` for `slices`; `proposal.*` for `proposal` — remembering `proposal.narrativeAndWorld` supports `{ "notApplicable": true, "reason": "..." }` for abstract games!).
4. Preserve **all** prior validated slices, hypotheses, and playtest iteration history untouched.
5. Set `meta.stage` to `<targetStage>`, bump `meta.revision`, re-validate without `--stage` override, and render the updated HTML (offering `--inline-images` for portable proposal sharing).

### 5. `audit` — One-Shot Readiness & Scope Critique
1. Run `npm run gamespec -- audit <spec-path>` (or `npx tsx src/cli.ts audit <spec-path>`).
2. Read `references/one-shot-guardrails.md`.
3. Present the deterministic CLI audit findings alongside a sharp qualitative critique:
   - Are Slice 1 assets procedural/placeholder?
   - Is Slice 1 coupling too many genres/mini-games at once?
   - Are hypotheses actually falsifiable after a 5-minute playtest?
   - Does `artDirection.palette` have clear figure-ground and hazard contrast?
   - Are `outOfScope` cuts explicit enough to prevent AI generator scope creep?
4. Offer targeted spec patches; if accepted, apply, re-validate, and re-render.

---

## Mandatory CLI Verification & Rendering Protocol

**NEVER declare a `gamespec.json` complete without running the CLI validator and renderer.**

```bash
# 1. Validate schema conformance + stage gates + genre/mini-game configs + semantic cross-refs
npx tsx src/cli.ts validate <spec-path>

# 2. Check one-shot readiness (recommended for draft / expand / audit)
npx tsx src/cli.ts audit <spec-path>

# 3. Render standalone offline HTML critique board
npx tsx src/cli.ts render <spec-path> --out <spec-dir>/<slug>.html

# Optional: embed local moodboard images as base64 data URIs for portable sharing
npx tsx src/cli.ts render <spec-path> --out <spec-dir>/<slug>.html --inline-images
```

*(If running inside a repo with npm scripts configured, `npm run gamespec -- validate <spec-path>` works identically. Use `list-genres --family <f>` or `--role <r>` to inspect catalog options programmatically.)*

**Self-Correction Loop:**
- If `validate` exits with code `1`, read every reported `{ path, keyword, message }`, inspect the exact schema file if needed, fix the JSON document, and re-run `validate` until exit code `0`.
- Only after `validate` exits `0`, run `render` and report the generated HTML path (and any audit warnings) to the user.

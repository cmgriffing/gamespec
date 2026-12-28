# Interactive Fiction (`interactive-fiction`)

- **Family:** Narrative & Atmosphere (`narrative-atmosphere`)
- **Roles:** `primary`, `overlay`
- **Example Games:** 80 Days, Citizen Sleeper, Disco Elysium
- **Pairs Well With:** `dice-slot-engine`, `mystery-deduction`, `roguelike-roguelite`, `management-tycoon`
- **Suggested Mini-Games:** `dice-slot-engine`, `inspection-paperwork`, `haggling-shop`, `lockpicking-hacking`
- **Schema:** `schemas/genres/interactive-fiction.schema.json`

## Stage 1: Core Loop Questions

Ask these 4 questions to lock down the prose engine and systemic stakes:

1. **Interaction Model (`interactionModel`)**: How does the player engage with the text?
   - `choice-list-hypertext` — Crisp prose beats followed by structured branching choices (80 Days / Choice of Games).
   - `inline-word-cycling` — Clicking highlighted words inside the prose mutates tone, memory, or details directly in place.
   - `verb-noun-text-parser` — Typed command prompt (`EXAMINE LOCK`, `ASK GUARD ABOUT KEY`) with smart autocomplete hints.
   - `storylet-deck-quality-based` — Fallen London / Sunless Sea-style hub of dynamically unlocked story cards filtered by current state.
   - `dice-allocation-prose` — Citizen Sleeper-style rolled dice or tokens placed onto narrative actions to resolve outcomes.

2. **State Engine (`stateEngine`)**: What tracks memory and world reactivity beneath the prose?
   - `flag-and-passage-graph` — Directed passage graph augmented by boolean flags and counters.
   - `quality-based-storylets` — Storylets appear and vanish dynamically based on numeric qualities and thresholds.
   - `resource-clock-simulation` — Blades-in-the-Dark-style progress/danger clocks and depleting supplies drive urgency.
   - `world-model-object-graph` — True room/container/entity state graph tracking object locations, states, and NPC knowledge.

3. **Skill Check Model (`skillCheckModel`)**: How are risky or specialized actions resolved?
   - `none-deterministic` — Pure authored consequence without randomness or stat gating.
   - `stat-threshold-gate` — Succeeds automatically if a character trait or quality meets the visible threshold.
   - `probabilistic-dice-roll` — Disco Elysium / tabletop roll (`2d6 + stat >= target`) with transparent odds.
   - `resource-spend-to-guarantee` — Spend finite stamina, stress, or currency to force success or boost shaky odds.
   - `hidden-passive-checks` — Internal voices or clues chime in automatically based on high stats without rolling.

4. **Failure Philosophy (`failurePhilosophy`)**: What happens when a check fails?
   - `fail-forward-branching` — Failure never blocks progress; it produces hilarious, messy, or revealing alternative branches.
   - `resource-or-clock-cost` — The attempt succeeds partially or drains health, money, reputation, or ticks a threat clock.
   - `retry-after-stat-growth` — Locked "white checks" reopen once you gain a clue, tool, or stat bump.
   - `lethal-bad-endings-with-undo` — Dramatic fatal consequences mitigated by clean undo or checkpoint rewind.

## Stage 2: Tuning & Feel Knobs

- **`proseLengthPerBeat`** (`micro-1-to-3-lines` | `punchy-single-paragraph` | `literary-multi-paragraph`, default `punchy-single-paragraph`): Keep Slice 1 beats scannable and crisp so interaction cadence stays lively.
- **`trackedStateAxes`** (`string[]`, 1–10 unique tags): Define 3–5 concrete, visible qualities/clocks (e.g., `["condition", "energy", "suspicion", "clock-escape"]`). Every tracked variable should gate at least 2 meaningful choices.
- **`choiceVisibility`** (`show-all-with-lock-reasons` | `hide-unavailable-options` | `show-odds-percentage` | `opaque-narrative-only`, default `show-all-with-lock-reasons`): Showing locked options with their requirement or odds teaches players how the simulation works and builds replay curiosity.
- **`undoAndBookmarkSupport`** (`unlimited-undo` | `single-step-undo` | `checkpoint-saves-only` | `ironman-no-undo`, default `checkpoint-saves-only`): Align rewind friction with your stakes (`fail-forward-branching` shines with `ironman-no-undo` or `checkpoint-saves-only`).
- **`prototypePassageCount`** (`integer`, `5..150`, default `25`): Aim for 15–30 tightly linked passages or 8–12 storylets for Slice 1.
- **`clockOrTurnBudget`** (`integer`, `0..100`, default `0`): Adding a 5–7 cycle deadline creates immediate strategic triage across storylets (`0` = untimed).
- **`uniqueTwist`** (`string`): Signature systemic prose twist (e.g., "Your four internal instincts argue in the margins and overwrite your choices when stress exceeds 70%").
- **`notes`** (`string`): Notes on typographic hierarchy, clock widgets, or parser synonyms.

## Quick Presets

### Preset 1: Clock-and-Dice Survival Storylets (Citizen Sleeper-style)

```json
{
  "interactionModel": "dice-allocation-prose",
  "stateEngine": "resource-clock-simulation",
  "skillCheckModel": "probabilistic-dice-roll",
  "failurePhilosophy": "resource-or-clock-cost",
  "proseLengthPerBeat": "punchy-single-paragraph",
  "trackedStateAxes": ["condition", "funds", "trust-dockers", "clock-hunter"],
  "choiceVisibility": "show-odds-percentage",
  "undoAndBookmarkSupport": "ironman-no-undo",
  "prototypePassageCount": 24,
  "clockOrTurnBudget": 6,
  "uniqueTwist": "Low dice can still be slotted into safe maintenance jobs or fed to shady brokers to stall the hunter clock."
}
```

### Preset 2: Fail-Forward Skill-Check Investigation (Disco Elysium-style)

```json
{
  "interactionModel": "choice-list-hypertext",
  "stateEngine": "quality-based-storylets",
  "skillCheckModel": "probabilistic-dice-roll",
  "failurePhilosophy": "fail-forward-branching",
  "proseLengthPerBeat": "punchy-single-paragraph",
  "trackedStateAxes": ["logic", "empathy", "nerve", "composure"],
  "choiceVisibility": "show-odds-percentage",
  "undoAndBookmarkSupport": "checkpoint-saves-only",
  "prototypePassageCount": 30,
  "clockOrTurnBudget": 0,
  "uniqueTwist": "Passive skill interjections interrupt paragraphs inline, occasionally giving terrible advice when a stat is over-leveled."
}
```

## One-Shot Guardrails

- **Cap Slice 1 to 15–30 passages (or 6–10 storylets), 3–4 visible `trackedStateAxes`, and 1 complete 5-minute narrative arc** with clear beginning, escalating clock/tension, and 2–3 distinct outcomes.
- **Give typography and layout genuine care**: narrow readable line measure (`60–68ch`), persistent sidebar or header for live clocks/stats, and distinct visual callouts for stat changes (`+1 Suspicion`, `Clock: 3/4`).
- **If building a text parser (`verb-noun-text-parser`)**, restrict Slice 1 to 6–8 core verbs (`LOOK`, `TAKE`, `USE`, `TALK`, `GO`, `EXAMINE`), show clickable noun pills or verb hints, and include generous synonym tables.
- **Keep prose data-driven** in clean JSON or Ink-like passage structures so dead links and unreachable state gates can be linted automatically.

## Common AI Prototyping Pitfalls

1. **Guess-the-verb parser frustration** — Strict regex matching rejects `OPEN CRATE` because the author wrote `PRY BOX`. *Fix:* Normalize input, map rich verb/noun synonyms, and echo helpful disambiguation prompts—or use clickable inline keywords alongside typed input.
2. **Dead stats that never pay off** — Displaying 6 stats in the HUD when only 2 ever gate a passage breaks player trust. *Fix:* Audit every entry in `trackedStateAxes` so each affects at least two visible checks or unlocks an ending variant.
3. **Unreadable wall-of-text scrolling dumps** — Printing 10 unformatted paragraphs with unstyled HTML buttons makes playtesters skim and bounce. *Fix:* Pace prose into short rhythmic beats, animate new text transitions gently, and style state changes and roll breakdowns cleanly.
4. **Punishing fail-stops that kill momentum** — Failing a 65% roll returns "You failed. Try again." with zero narrative movement. *Fix:* Author memorable fail-forward complications or partial-success costs so failed rolls feel as fun to read as successes.

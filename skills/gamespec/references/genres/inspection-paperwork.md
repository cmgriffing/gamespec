# Inspection & Paperwork (`inspection-paperwork`)

- **Family:** Puzzle, Card, Dice & Board (`puzzle-card-dice-board`)
- **Roles:** `primary`, `overlay`, `mini-game`
- **Example Games:** Papers, Please, Death and Taxes, Strange Horticulture
- **Pairs Well With:** `mystery-deduction`, `management-tycoon`, `visual-novel`, `survival-horror`
- **Suggested Mini-Games:** `haggling-shop`, `lockpicking-hacking`, `word-trivia`
- **Schema:** `schemas/genres/inspection-paperwork.schema.json`

## Stage 1: Core Loop Questions

Lock all five bureaucratic inspection primitives before authoring cases:

1. **Which document or artifact types appear on the desk (`documentTypes`)?**
   - Choose `1..8` unique values: `passport-id`, `entry-permit`, `cargo-manifest`, `medical-certificate`, `warrant-bulletin`, `financial-ledger`, `botanical-specimen`, `magic-contract`, `incident-report`.
   - For Slice 1, pick **2–3 document types** so players cross-reference real fields without desk clutter.
2. **How quickly do inspection rules escalate (`ruleEscalationCadence`)?**
   - `daily-new-rule` — Each shift adds 1–2 new directives to the rulebook (Papers, Please cadence).
   - `per-shift-wave` — Rules tighten mid-way through a multi-wave shift.
   - `mid-shift-bulletins` — Urgent memos slide onto the desk overriding rules live.
   - `case-by-case-modifiers` — Each applicant/dossier brings a special clause or exception.
   - `static-ruleset` — Fixed reference manual tested across increasingly subtle cases.
3. **What verdicts can the inspector stamp or trigger (`decisionVerdicts`)?**
   - Choose `2..6` unique values: `approve`, `deny`, `detain`, `interrogate`, `escalate-supervisor`, `stamp-conditional`, `confiscate`, `forge-override`.
4. **What drives shift pacing and throughput (`quotaOrTimer`)?**
   - `shift-clock-only` — Process as many applicants as possible before the whistle blows; pay scales per correct call.
   - `applicant-quota-only` — Finish a fixed stack of cases with no countdown clock.
   - `clock-plus-minimum-quota` — Hit a minimum throughput before shift end or face penalties.
   - `untimed-case-stack` — Thoughtful, untimed investigative paperwork (Strange Horticulture style).
5. **How and when are mistakes surfaced (`mistakeFeedback`)?**
   - `immediate-citation` — Printer immediately spits out a citation explaining the missed discrepancy.
   - `delayed-end-of-shift-audit` — Summary ledger at shift end breaks down hits, misses, and fines.
   - `silent-consequence-drift` — World events/reputation quietly shift based on who slipped through.
   - `grace-warnings-then-fine` — First `N` errors issue non-monetary warnings before fines escalate.

## Stage 2: Tuning & Feel Knobs

- **`discrepancyCategories`** (array of `expired-date` | `forged-seal` | `name-mismatch` | `photo-appearance-mismatch` | `missing-document` | `contraband-weight-mismatch` | `rule-clause-violation` | `alibi-contradiction`, default `["expired-date", "name-mismatch", "missing-document"]`): Defines the exact bug/anomaly taxonomy your case generator or hand-authored JSON uses.
- **`crossReferenceTool`** (`manual-visual-scan` | `highlight-contradiction-linker` | `draggable-overlay-scanner` | `rulebook-tab-lookup`, default `highlight-contradiction-linker`): Clicking two contradicting fields to expose a discrepancy makes inspection feel tactile and unmistakable.
- **`deskWorkspaceLayout`** (`free-draggable-papers` | `snapped-comparison-slots` | `split-pane-dossier`, default `free-draggable-papers`): Free draggable papers boost authenticity; snapped slots boost web/mobile usability.
- **`moralPressureLayer`** (`none` | `bribes-and-pleas` | `family-upkeep-economy` | `faction-reputation-consequences`, default `bribes-and-pleas`): Gives players a reason to agonize over an "easy" deny.
- **`dailyTargetApplicants`** (`integer`, `2..30`, default `8`): Slice 1 shines at `5–8` applicants per shift (3–5 minutes).
- **`freeMistakesPerShift`** (`integer`, `0..5`, default `2`): Mirrors the classic 2-warning grace buffer before fines bite.
- **`uniqueTwist`** (`string`): Thematic or mechanical hook (e.g., "inspecting time-travel visas where future stamps decay under UV light").
- **`notes`** (`string`): Exact rulebook text, date-format standard (`YYYY-MM-DD`), and seal-lookup table notes.

## Quick Presets

### 1. Classic Border Checkpoint Booth (Papers, Please Style)
```json
{
  "documentTypes": ["passport-id", "entry-permit", "warrant-bulletin"],
  "ruleEscalationCadence": "daily-new-rule",
  "decisionVerdicts": ["approve", "deny", "interrogate", "detain"],
  "quotaOrTimer": "shift-clock-only",
  "mistakeFeedback": "grace-warnings-then-fine",
  "discrepancyCategories": [
    "expired-date",
    "forged-seal",
    "name-mismatch",
    "missing-document"
  ],
  "crossReferenceTool": "highlight-contradiction-linker",
  "deskWorkspaceLayout": "free-draggable-papers",
  "moralPressureLayer": "family-upkeep-economy",
  "dailyTargetApplicants": 8,
  "freeMistakesPerShift": 2,
  "uniqueTwist": "A mechanical UV slide bar exposes hidden watermarks while draining a shared booth battery."
}
```

### 2. Cozy Occult Specimen & Contract Desk
```json
{
  "documentTypes": ["botanical-specimen", "magic-contract", "financial-ledger"],
  "ruleEscalationCadence": "case-by-case-modifiers",
  "decisionVerdicts": ["approve", "deny", "stamp-conditional"],
  "quotaOrTimer": "untimed-case-stack",
  "mistakeFeedback": "delayed-end-of-shift-audit",
  "discrepancyCategories": [
    "rule-clause-violation",
    "forged-seal",
    "alibi-contradiction"
  ],
  "crossReferenceTool": "rulebook-tab-lookup",
  "deskWorkspaceLayout": "snapped-comparison-slots",
  "moralPressureLayer": "faction-reputation-consequences",
  "dailyTargetApplicants": 6,
  "freeMistakesPerShift": 1,
  "uniqueTwist": "Contracts contain glowing fine-print clauses that only reveal themselves when held next to the matching dried herb."
}
```

## One-Shot Guardrails

- Cap Slice 1 to **2–3 document types**, **3–4 discrepancy categories**, **2–3 shifts**, and **5–8 cases per shift** (mix 2 scripted story cases with procedurally valid/invalid cases).
- Build a **single source-of-truth validator function** `evaluateCase(caseData, activeRules)` that computes both the ground-truth verdict AND the human-readable citation reason—never hardcode verdicts separately from the displayed document fields!
- Use crisp typography, clear date formatting (explicit `CURRENT DATE` displayed on the desk clock), and unmistakable tactile stamp sound + ink mark feedback.
- Give the rulebook **tabbed pages** that remain readable side-by-side with active documents.

## Common AI Prototyping Pitfalls

1. **Contradictory ground-truth verdicts vs. displayed fields:** Generating random document fields independently of the expected `isValid` flag creates unfair citations where a valid passport gets flagged as expired. *Fix:* Generate a clean valid applicant first, then apply 0 or 1 explicit discrepancy mutation function (e.g., `mutateExpiredDate()`), and run `evaluateCase()` to derive the verdict directly from the final rendered data.
2. **Unreadable overlapping paper pile:** Free-draggable DOM/canvas papers easily drift off-screen or trap the stamp bar underneath. *Fix:* Clamp document drag bounds strictly inside the desk viewport, raise clicked papers to top z-index, and keep the stamp tray docked in a dedicated zone.
3. **Ambiguous date or spelling rules:** Players lose to formatting confusion (`04/07` US vs. EU dates, minor capitalization diffs). *Fix:* Always display ISO-like unambiguous dates (`1984-NOV-12`) alongside a visible desk calendar showing today's exact date.
4. **Silent pass/fail with no explanation:** Saying only `"Wrong decision! -$5"` teaches the player nothing. *Fix:* Citations and audits must quote the exact violated rule and field pair (e.g., `"Permit expired 1984-NOV-09; today is 1984-NOV-12"`).

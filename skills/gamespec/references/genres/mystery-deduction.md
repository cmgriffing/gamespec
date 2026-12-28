# Mystery & Deduction (`mystery-deduction`)

- **Family:** Narrative & Atmosphere (`narrative-atmosphere`)
- **Roles:** `primary`, `overlay`, `mini-game`
- **Example Games:** Return of the Obra Dinn, The Case of the Golden Idol, Outer Wilds
- **Pairs Well With:** `point-and-click`, `visual-novel`, `inspection-paperwork`, `exploration-walking-sim`
- **Suggested Mini-Games:** `inspection-paperwork`, `lockpicking-hacking`, `word-trivia`
- **Schema:** `schemas/genres/mystery-deduction.schema.json`

## Stage 1: Core Loop Questions

Ask these 4 questions to ensure the player is genuinely deducing rather than clicking through linear dialogue:

1. **Evidence Model (`evidenceModel`)**: In what form do facts, alibis, and contradictions live?
   - `physical-clues-and-statements` — Crime scene objects paired with witness interviews and forensic details.
   - `frozen-tableau-scenes` — Obra Dinn / Golden Idol-style frozen moments of action examined closely for visual tells.
   - `document-and-log-crossref` — Receipts, ship manifests, emails, and timelines whose small discrepancies expose lies.
   - `time-loop-observation` — Repeating clockwork schedules where observing who went where solves causal chains.
   - `witness-testimony-contradictions` — Ace Attorney-style cross-examination pressing statements against hard evidence.

2. **Deduction Mechanic (`deductionMechanic`)**: How does the player prove they actually figured it out?
   - `fill-in-blank-sentences` — Golden Idol-style mad-libs slots assembling Who did What, How, and Why from collected keywords.
   - `fate-matrix-identity-cause` — Obra Dinn-style ledger matching every character's identity, fate, and killer.
   - `contradiction-present-evidence` — Pinpointing a specific false statement and presenting the exact contradicting clue.
   - `node-link-hypothesis-graph` — Connecting evidence cards on a board to synthesize new conclusions or theories.
   - `culprit-motive-method-accusation` — Final structured accusation naming culprit, method, and supporting proof.

3. **Wrong Guess Penalty (`wrongGuessPenalty`)**: How do you stop players from brute-forcing every dropdown combination?
   - `none-free-experimentation` — Instant check with no penalty (works best when the answer space is huge or open-ended).
   - `batch-validation-anti-bruteforce` — Only confirms answers once N deductions are simultaneously correct (Obra Dinn's rule of 3), or reports "2 or fewer errors" (Golden Idol).
   - `limited-strikes-credibility` — Wrong accusations cost finite credibility badges before case failure.
   - `narrative-consequence-wrong-verdict` — Game accepts even wrong accusations and plays out the tragic fallout.
   - `cooldown-or-hint-unlock` — Incorrect tries cost investigation turns or gently nudge which premise conflicts.

4. **Clue Link Board (`clueLinkBoard`)**: Where do players organize and cross-reference what they found?
   - `none-journal-only` — Clean tabbed notebook listing discovered clues and portraits.
   - `corkboard-string-graph` — Spatial pinboard letting players drag cards, tag suspects, and draw red strings.
   - `structured-case-ledger` — Matrix or fill-in-the-blank dossier paired neatly beside evidence tabs.
   - `timeline-reconstruction-strip` — Chronological horizontal strip snapping events and alibis into time slots.

## Stage 2: Tuning & Feel Knobs

- **`caseCountPrototype`** (`integer`, `1..10`, default `1`): Ship **1 airtight, deeply satisfying mystery** in Slice 1 before authoring a multi-case campaign.
- **`batchConfirmThreshold`** (`integer`, `1..5`, default `3`): For matrix/sentence deductions, `3` (or Golden Idol's "2 or fewer mistakes" hint) kills brute-forcing while still giving frequent eureka dopamine.
- **`redHerringRatio`** (`none-pure-signal` | `light-one-or-two-decoys` | `moderate-misdirection` | `heavy-unreliable-narrators`, default `light-one-or-two-decoys`): In Slice 1, keep signal crystal clear; 1 deliberate decoy beats muddying every clue.
- **`suspectOrEntityCount`** (`integer`, `2..20`, default `5`): Four to six named characters create rich alibi cross-referencing without overwhelming short-term memory.
- **`clueDiscoveryPacing`** (`all-clues-open-from-start` | `gated-by-mini-deductions` | `time-scheduled-events` | `interrogation-unlocks`, default `all-clues-open-from-start`): Open access lets players follow their own curiosity; mini-deduction gates scaffold harder cases cleanly.
- **`knowledgeGating`** (`boolean`, default `false`): True Outer Wilds / Tunic-style progression where knowing a password, rule, or name lets you act immediately without an inventory flag.
- **`uniqueTwist`** (`string`): Signature investigative lens (e.g., "You can scrub a 60-second audio waveform of the crime scene and isolate overlapping footsteps and voices").
- **`notes`** (`string`): Notes on ground-truth logic tables, hint scaffolding, or fair-play deduction rules.

## Quick Presets

### Preset 1: Frozen Tableau Fill-in-the-Blank (Golden Idol-style)

```json
{
  "evidenceModel": "frozen-tableau-scenes",
  "deductionMechanic": "fill-in-blank-sentences",
  "wrongGuessPenalty": "batch-validation-anti-bruteforce",
  "clueLinkBoard": "structured-case-ledger",
  "caseCountPrototype": 1,
  "batchConfirmThreshold": 3,
  "redHerringRatio": "light-one-or-two-decoys",
  "suspectOrEntityCount": 5,
  "clueDiscoveryPacing": "all-clues-open-from-start",
  "knowledgeGating": false,
  "uniqueTwist": "Inspecting pockets, letters, and room objects harvests highlighted keyword tokens that slot directly into your incident summary."
}
```

### Preset 2: Cross-Reference Document & Timeline Case (Obra Dinn / Her Story-style)

```json
{
  "evidenceModel": "document-and-log-crossref",
  "deductionMechanic": "fate-matrix-identity-cause",
  "wrongGuessPenalty": "batch-validation-anti-bruteforce",
  "clueLinkBoard": "timeline-reconstruction-strip",
  "caseCountPrototype": 1,
  "batchConfirmThreshold": 3,
  "redHerringRatio": "moderate-misdirection",
  "suspectOrEntityCount": 6,
  "clueDiscoveryPacing": "gated-by-mini-deductions",
  "knowledgeGating": true,
  "uniqueTwist": "Every suspect's badge swipe logs an exact corridor timestamp, letting players prove who swapped uniforms between floors."
}
```

## One-Shot Guardrails

- **Author the complete ground-truth solution matrix first** (who was where, holding what, at what time, with what motive) *before* writing clue descriptions—every single deduction must be logically derivable from at least two independent clues.
- **Limit Slice 1 to 1 self-contained case (4–6 suspects, 8–14 clues, 1 primary deduction board)** solvable in 8–15 minutes.
- **Support clean side-by-side or instant-toggle evidence viewing**: players should never have to close their deduction ledger just to re-read a clue date or suspect name.
- **Make player notes effortless**: allow highlighting/starring clues or marking tentative guesses (uncertain vs. locked) inside the board UI.

## Common AI Prototyping Pitfalls

1. **Logical leaps and under-determined mysteries** — AI-written detective cases often invent a clever twist whose clues don't actually rule out two other suspects. *Fix:* Build a deductive proof chain (`Clue A + Clue B => Fact 1; Fact 1 + Clue C => Culprit`) and verify no alternative suspect fits all clues.
2. **Trivially brute-forceable accusations** — Giving immediate green/red checks on a 4-option single dropdown invites clicking all 4 choices in 3 seconds. *Fix:* Use multi-slot batch verification (`batchConfirmThreshold: 3`), require pairing a culprit with the proving evidence, or show only aggregate correctness ("1 slot is wrong").
3. **Buried UI friction hiding already-found clues** — Forcing players to re-walk across 4 scenes just to re-check a note kills deduction flow. *Fix:* Auto-archive every inspected clue, transcript snippet, and portrait into the persistent case ledger with source tags.
4. **Spoiler-leaking keyword lists** — Only populating the dropdown with the 3 words needed for the answer makes solving trivial. *Fix:* Populate word banks with plausible extra verbs, causes, and every named character so deduction requires real reasoning.

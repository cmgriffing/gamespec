# Visual Novel (`visual-novel`)

- **Family:** Narrative & Atmosphere (`narrative-atmosphere`)
- **Roles:** `primary`, `overlay`
- **Example Games:** VA-11 Hall-A, Slay the Princess, Ace Attorney
- **Pairs Well With:** `dating-social-sim`, `mystery-deduction`, `inspection-paperwork`, `time-management-cooking`
- **Suggested Mini-Games:** `time-management-cooking`, `inspection-paperwork`, `word-trivia`, `card-battler`
- **Schema:** `schemas/genres/visual-novel.schema.json`

## Stage 1: Core Loop Questions

Ask these 4 questions to nail the branching architecture and reading experience:

1. **Branching Topology (`branchingTopology`)**: How do choices reshape the narrative arc?
   - `linear-kinetic` — Unbranching authored drama focused on atmosphere, art direction, and pacing.
   - `branch-and-bottleneck` — Choices create meaningful local variations and callbacks while converging back onto shared major acts.
   - `multi-route-character-arcs` — Shared prologue splitting into distinct character or faction storylines.
   - `time-loop-knowledge-gates` — Short repeating arcs where discoveries from one loop unlock new branches on the next (Slay the Princess / Zero Escape).
   - `state-tracked-reactive-scenes` — Persistent flags and mood states reshape dialogue lines and outcomes dynamically across scenes.

2. **Presentation Layout (`presentationLayout`)**: How are text, portraits, and staging composed on screen?
   - `classic-bottom-textbox` — Character sprites above a translucent bottom dialogue box with speaker nameplate.
   - `nvl-full-screen-overlay` — Literary paragraphs layered across a dimmed full-frame illustration.
   - `comic-panel-and-bubbles` — Sequential illustrated panels with anchored speech bubbles and dynamic cuts.
   - `split-portrait-stage` — Expressive dual-bust framing emphasizing banter, tension, or interrogation.
   - `diegetic-terminal-or-chat` — Dialogue unfolds inside an in-world messenger app, ship log, or CRT console.

3. **Choice Consequence Model (`choiceConsequenceModel`)**: What state does a choice actually mutate?
   - `affinity-points-and-routes` — Choices raise or lower character bond counters that unlock route endings.
   - `boolean-story-flags` — Key decisions flip narrative flags remembered later in scenes and callbacks.
   - `stat-checks-and-thresholds` — Personality or skill values gate special responses and outcomes.
   - `inventory-or-evidence-presents` — Presenting a specific item, drink, or clue steers the scene (VA-11 Hall-A / Ace Attorney).
   - `tone-and-personality-tracking` — Tracks protagonist demeanor (sarcastic, empathetic, ruthless) to flavor future lines automatically.

4. **Prototype Ending Count (`prototypeEndingCount`)**: How many distinct endings should be reachable in Slice 1? (`integer`, `1..12`, default `3` — aim for `2–3` crisp, contrasting endings to prove branching payoff.)

## Stage 2: Tuning & Feel Knobs

- **`prototypeSceneCount`** (`integer`, `2..40`, default `6`): Number of distinct beats/scenes in Slice 1. Four to eight tight scenes keep dialogue sharp and playtestable in 5–10 minutes.
- **`castSizePrototype`** (`integer`, `1..15`, default `3`): Keep Slice 1 to 2–3 strongly contrasted speakers so every character has an unmistakable voice and visual silhouette.
- **`expressionStatesPerCharacter`** (`integer`, `1..12`, default `4`): Even procedural SVG/abstract busts feel alive with 4 clear moods (neutral, amused, tense, shocked) plus slight pose/bounce cues.
- **`readingQolFeatures`** (`string[]`, enum `backlog-history` | `skip-read-text` | `auto-advance` | `branch-flowchart-jump` | `instant-text-reveal` | `rollback-choice`): Always include `backlog-history` and `instant-text-reveal` (click once to finish typewriter, click again to advance).
- **`timedChoicePressure`** (`none` | `optional-silence-timeout` | `urgent-countdown-bar`, default `none`): Silence-as-a-choice adds sharp dramatic tension during arguments or interrogations.
- **`scriptDataFormat`** (`json-node-graph` | `ink-script` | `yarn-spinner` | `custom-dsl`, default `json-node-graph`): Keeps narrative prose strictly separated from UI code so writers can iterate fast.
- **`uniqueTwist`** (`string`): The non-standard interactive hook (e.g., "Players never pick dialogue options directly—serving a sweet, bitter, or strong drink steers every customer's confession").
- **`notes`** (`string`): Notes on typewriter cadence, voice-blip synthesis, or transition choreography.

## Quick Presets

### Preset 1: Diegetic Choice-Through-Action VN (VA-11 Hall-A-style)

```json
{
  "branchingTopology": "state-tracked-reactive-scenes",
  "presentationLayout": "split-portrait-stage",
  "choiceConsequenceModel": "inventory-or-evidence-presents",
  "prototypeEndingCount": 3,
  "prototypeSceneCount": 5,
  "castSizePrototype": 3,
  "expressionStatesPerCharacter": 4,
  "readingQolFeatures": ["backlog-history", "auto-advance", "instant-text-reveal"],
  "timedChoicePressure": "none",
  "scriptDataFormat": "json-node-graph",
  "uniqueTwist": "Instead of dialogue trees, mixing and serving drinks alters patrons' inhibitions and unlocks secret confessions."
}
```

### Preset 2: Time-Loop Escalation VN (Slay the Princess-style)

```json
{
  "branchingTopology": "time-loop-knowledge-gates",
  "presentationLayout": "classic-bottom-textbox",
  "choiceConsequenceModel": "tone-and-personality-tracking",
  "prototypeEndingCount": 4,
  "prototypeSceneCount": 8,
  "castSizePrototype": 2,
  "expressionStatesPerCharacter": 6,
  "readingQolFeatures": [
    "backlog-history",
    "skip-read-text",
    "branch-flowchart-jump",
    "instant-text-reveal"
  ],
  "timedChoicePressure": "optional-silence-timeout",
  "scriptDataFormat": "json-node-graph",
  "uniqueTwist": "The antagonist visually transforms in the next loop based on the emotional lens you projected onto them last loop."
}
```

## One-Shot Guardrails

- **Cap Slice 1 to 1 focused dramatic situation (4–8 scenes, 2–3 speakers, 2–3 genuinely distinct endings)** playable in under 8 minutes, with a visible branch summary or restart-from-choice button so playtesters can verify reactivity immediately.
- **Keep dialogue lines punchy (1–3 sentences per text box)**; never dump 200-word walls of exposition into a single frame.
- **Store the entire script in a separate declarative data file** (`script.json` or Ink) instead of hardcoding prose inside React/canvas conditionals.
- **Use expressive procedural SVG/layered portraits with subtle motion** (speaking bounce, dim inactive speaker, shake on shock, crossfade expressions) rather than static placeholder boxes.

## Common AI Prototyping Pitfalls

1. **Combinatorial branch explosion with empty dead ends** — Splitting every choice into 3 wholly separate paths yields 27 shallow stubs and broken node references. *Fix:* Use `branch-and-bottleneck` or flag-reactive beats, and validate every `nextNodeId` target automatically at load time.
2. **Broken typewriter input pacing** — Clicks either skip unread text accidentally or get ignored while characters are still typing. *Fix:* Implement the classic two-tap rule: clicking mid-type instantly completes the current line; clicking a finished line advances to the next node.
3. **Invisible choice consequences ("illusion of choice")** — Choices alter a single throwaway reply and never matter again. *Fix:* Surface immediate expression/mood shifts, play at least one unmistakable flag callback within 2 scenes, and unlock a visibly distinct ending state.
4. **Hardcoded prose tangled inside render loops** — Makes editing tone or adding a branch painfully fragile. *Fix:* Drive the runner from a strict node graph schema (`{ id, speaker, expression, text, condition?, effects?, choices[] }`) with a clean backlog log.

# Dating & Social Sim (`dating-social-sim`)

- **Family:** Narrative & Atmosphere (`narrative-atmosphere`)
- **Roles:** `primary`, `overlay`
- **Example Games:** Monster Prom, Boyfriend Dungeon, Persona Social Links
- **Pairs Well With:** `visual-novel`, `farming-life-sim`, `turn-based-rpg`, `management-tycoon`
- **Suggested Mini-Games:** `haggling-shop`, `time-management-cooking`, `fishing-foraging`, `word-trivia`
- **Schema:** `schemas/genres/dating-social-sim.schema.json`

## Stage 1: Core Loop Questions

Ask these 4 questions to define the social scheduling loop and bond stakes:

1. **Schedule Model (`scheduleModel`)**: How does time constrain who you spend it with?
   - `day-period-action-slots` — Persona / Monster Prom-style discrete time blocks (Morning, After School, Evening) forcing opportunity-cost choices.
   - `weekly-planner-calendar` — Assign an entire week's study, work, and hangout schedule upfront, then watch outcomes unfold.
   - `open-roam-daily-clock` — Real-time town clock where characters follow physical routines and locations across the day.
   - `event-node-dates-only` — Streamlined sequence of curated dates and hangout cards with minimal calendar overhead.

2. **Affinity Model (`affinityModel`)**: How are relationships measured and unlocked?
   - `single-bond-rank-ladder` — Clean 1-to-5 or 1-to-10 heart/rank tiers unlocking milestone events and perks.
   - `multi-axis-trust-passion-spark` — Multiple emotional axes (e.g., Trust vs. Spark or Comfort vs. Intrigue) shaping distinct relationship dynamics.
   - `hidden-preference-scoring` — Characters silently evaluate your vibe, stat profile, and answers without showing raw numbers.
   - `faction-and-group-reputation` — Impressing one character ripples positively or negatively across their social circle.

3. **Social Interaction Loop (`socialInteractionLoop`)**: What is the main gameplay verb when hanging out?
   - `dialogue-choice-dates` — Reading character personality and picking witty, vulnerable, or bold responses.
   - `gift-economy-and-preferences` — Earning money/items and matching liked/loved gifts to character clues.
   - `shared-activity-minigames` — Playing interactive dates (cooking, arcade, trivia, dungeon runs) that boost affinity based on performance.
   - `stat-raising-and-dates-hybrid` — Balancing self-improvement slots (Charm, Wit, Courage) to pass high-tier date checks.

4. **Relationship Scope (`relationshipScope`)**: What relational outcomes are supported?
   - `exclusive-single-route` — Commit to one chosen partner for the climactic event or ending.
   - `poly-or-ensemble-bonds` — Openly build multiple simultaneous romances or ensemble constellation endings.
   - `platonic-and-romantic-paths` — Every bond rank can culminate in deep friendship or romance without punishing platonic picks.
   - `competitive-multiplayer-chaos` — Monster Prom-style pass-and-play or solo rivalry chasing chaotic social wins before a deadline.

## Stage 2: Tuning & Feel Knobs

- **`romanceableCastPrototype`** (`integer`, `1..12`, default `3`): Two to three sharply contrasted characters (e.g., guarded perfectionist, chaotic prankster, warm daydreamer) make Slice 1 immediately replayable.
- **`actionsPerDay`** (`integer`, `1..8`, default `2`): Two slots per day (Daytime + Evening) create crisp "work/train vs. hang out" opportunity costs without tedious repetition.
- **`calendarLengthDays`** (`integer`, `3..90`, default `7`): A tight 5-to-7 day countdown to a festival, gala, or deadline gives Slice 1 natural urgency and a clean climax.
- **`personalStatAxes`** (`string[]`, 0–8 unique strings): Keep Slice 1 to 3–4 crisp stats (e.g., `["charm", "wit", "boldness"]`) that characters explicitly care about.
- **`affinityVisibility`** (`exact-meter-and-ranks` | `qualitative-mood-icons` | `hidden-dialogue-cues-only`, default `exact-meter-and-ranks`): Immediate heart/rank feedback (floating `+2 ♥` or sparkle icons) makes choices feel responsive and rewarding.
- **`rejectionOrDecayRule`** (`no-decay-forgiving` | `affinity-drops-on-bad-choices` | `neglect-decay-over-time` | `jealousy-cross-character-tension`, default `affinity-drops-on-bad-choices`): Decide early whether tone is cozy (`no-decay-forgiving`) or dramatically messy (`jealousy-cross-character-tension`).
- **`uniqueTwist`** (`string`): Signature social hook (e.g., "Every character doubles as a sentient weapon whose combat moveset evolves as your bond rank increases").
- **`notes`** (`string`): Notes on gift preference tables, confession thresholds, or seasonal events.

## Quick Presets

### Preset 1: Stat-Raising Countdown Chaos (Monster Prom-style)

```json
{
  "scheduleModel": "day-period-action-slots",
  "affinityModel": "single-bond-rank-ladder",
  "socialInteractionLoop": "stat-raising-and-dates-hybrid",
  "relationshipScope": "exclusive-single-route",
  "romanceableCastPrototype": 3,
  "actionsPerDay": 2,
  "calendarLengthDays": 5,
  "personalStatAxes": ["charm", "boldness", "fun", "smarts"],
  "affinityVisibility": "qualitative-mood-icons",
  "rejectionOrDecayRule": "affinity-drops-on-bad-choices",
  "uniqueTwist": "Locations both train a specific personal stat AND trigger absurd random encounters where stat checks impress whoever sits nearby."
}
```

### Preset 2: Cozy Bond-Rank & Gift Loop (Persona / Stardew-style)

```json
{
  "scheduleModel": "day-period-action-slots",
  "affinityModel": "single-bond-rank-ladder",
  "socialInteractionLoop": "gift-economy-and-preferences",
  "relationshipScope": "platonic-and-romantic-paths",
  "romanceableCastPrototype": 3,
  "actionsPerDay": 2,
  "calendarLengthDays": 7,
  "personalStatAxes": ["charm", "empathy", "craft"],
  "affinityVisibility": "exact-meter-and-ranks",
  "rejectionOrDecayRule": "no-decay-forgiving",
  "uniqueTwist": "Each character's rank-up unlocks a practical town buff or special craftable gift liked by another cast member."
}
```

## One-Shot Guardrails

- **Scope Slice 1 to 3 characters, 5–7 in-game days, 2 action slots/day, and 3 bond ranks per character** culminating in a single climax scene (e.g., Solstice Dance / Confession Night).
- **Give every character an unmistakable preference profile** (1 preferred stat, 1 loved gift, 1 pet peeve, and 3 distinct portrait expressions) surfaced organically in dialogue so players feel clever reading them.
- **Avoid grindy filler days**: every time slot should present a meaningful location/activity map showing where each character currently is.
- **Separate character profiles, gift matrices, and rank-up event scripts into clean JSON data** so tuning affinity math never breaks UI logic.

## Common AI Prototyping Pitfalls

1. **Mathematically impossible confession thresholds** — Requiring 100 affinity across 5 days when max daily gain is 12 makes every romance fail. *Fix:* Calculate max achievable affinity explicitly (`days * slots * avgGain`) and set milestone/confession thresholds at ~65–75% of optimal play so experimentation still succeeds.
2. **Interchangeable cast with identical dialogue answers** — Every character rewards the "polite generic option," removing social deduction. *Fix:* Make a choice that thrills Character A actively bore or annoy Character B, reflecting their distinct values.
3. **Repetitive hangout loops with no visual progression** — Clicking "Talk to Alex" 6 times displaying the exact same message kills delight. *Fix:* Guarantee at least 3 distinct rank-up milestone vignettes per character and track seen generic scenes so lines don't repeat back-to-back.
4. **Opaque stat requirements** — Players grind Charm all week only to discover at Day 7 that their favorite character secretly gated on Boldness. *Fix:* Hint character preferences early in their bio card, favorite hangout spot, or Rank 1 dialogue.

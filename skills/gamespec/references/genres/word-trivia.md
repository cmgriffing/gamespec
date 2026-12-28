# Word & Trivia (`word-trivia`)

- **Family:** Puzzle, Card, Dice & Board (`puzzle-card-dice-board`)
- **Roles:** `primary`, `mini-game`
- **Example Games:** Wordle, Bookworm Adventures, Chants of Sennaar
- **Pairs Well With:** `roguelike-roguelite`, `mystery-deduction`, `deckbuilder`, `party-microgames`
- **Suggested Mini-Games:** `timing-bar-qte`, `dice-slot-engine`, `inspection-paperwork`
- **Schema:** `schemas/genres/word-trivia.schema.json`

## Stage 1: Core Loop Questions

Define the linguistic or knowledge challenge and offline corpus before writing validation code:

1. **What is the core word or trivia challenge (`challengeMode`)?**
   - `daily-hidden-word-deduction` — Guess a secret target word using iterative letter clues (Wordle style).
   - `tile-rack-word-builder` — Spell valid words from a drawn rack of letter tiles to score or attack (Bookworm style).
   - `grid-boggle-pathing` — Trace adjacent letter chains across a 2D letter board.
   - `anagram-unscramble` — Rearrange scrambled letters into valid words or phrases under constraints.
   - `symbol-language-decipherment` — Deduce meanings of unknown glyphs from contextual scenes and sentences (Chants of Sennaar style).
   - `multiple-choice-trivia` — Timed or streaked knowledge prompts with 3–4 answer options.
   - `free-text-trivia` — Open-entry answers evaluated with normalized/fuzzy string matching.
2. **What feedback does the player receive after each submission (`feedbackModel`)?**
   - `color-positional-clues` — Exact-position / wrong-position / absent color tiles.
   - `validity-plus-score-breakdown` — Word accepted/rejected with per-letter points, length bonus, and multiplier readout.
   - `instant-right-wrong-reveal` — Immediate correct answer reveal with optional short factoid explanation.
   - `batch-hypothesis-validation` — Player assigns multiple glyph meanings; game confirms batches once `N` (e.g., 3) are simultaneously right.
   - `category-hot-cold-hints` — Semantic proximity, alphabetical distance, or category-match warmth indicators.
3. **How do correct answers drive progression or scoring (`scoringMechanic`)?**
   - `attempt-efficiency` — Fewer guesses yield higher rank or bonus carries.
   - `letter-rarity-and-length` — Scrabble-style letter weights multiplied by word length.
   - `streak-multiplier` — Consecutive correct answers escalate point multipliers; one miss resets streak.
   - `combat-damage-conversion` — Word quality converts into RPG damage, healing, or status triggers.
   - `time-bonus-points` — Faster answers earn steeper speed bonuses.
4. **Where does the offline validation dictionary or question bank live (`dictionaryOrQuestionSource`)?**
   - `bundled-curated-wordlist` — Embedded JSON array/Set of valid words (split into curated targets vs. broader accepted guesses).
   - `bundled-topic-question-bank` — Embedded structured JSON of authored trivia questions, distractors, and categories.
   - `procedural-cipher-grammar` — Rule-generated symbolic alphabet or substitution cipher with deterministic solver.
   - `authored-narrative-lexicon` — Hand-crafted fictional language dictionary paired with environmental clues.

## Stage 2: Tuning & Feel Knobs

- **`attemptsOrLives`** (`integer`, `1..20`, default `6`): `6` guesses is the gold standard for 5-letter deduction; `3` hearts works great for streak trivia.
- **`wordLengthRange`** (`{ min: 2..12, max: 3..20 }`, default `{ min: 3, max: 8 }`): Lock `min: 5, max: 5` for fixed-length deduction, or `3..10` for tile-rack/Boggle games.
- **`constraintModifiers`** (array of `none` | `required-center-letter` | `forbidden-letters` | `bonus-tile-multipliers` | `theme-category-bonus` | `locked-letter-positions` | `turn-timer`, default `["bonus-tile-multipliers"]`): Adds fresh tactical variety between rounds without bloating rules.
- **`vowelDistributionGuard`** (`boolean`, default `true`): Essential for tile-rack and Boggle prototypes so players never draw `Q Z X K J V W`.
- **`hintEconomy`** (`none` | `score-penalty-reveal` | `limited-free-hints` | `earn-hints-from-streaks`, default `limited-free-hints`): Keeps players unblocked on obscure words or tough trivia questions.
- **`allowProperNounsOrSlang`** (`boolean`, default `false`): Set explicitly so expectations match the bundled corpus.
- **`uniqueTwist`** (`string`): The memorable wrinkle (e.g., "emerald and ruby tiles multiply spell damage when placed at the start or end of a word").
- **`notes`** (`string`): Exact duplicate-letter evaluation rule, keyboard layout support, or fuzzy-match Levenshtein tolerance.

## Quick Presets

### 1. Lexical RPG Tile-Rack Battler (Bookworm Adventures Style)
```json
{
  "challengeMode": "tile-rack-word-builder",
  "feedbackModel": "validity-plus-score-breakdown",
  "scoringMechanic": "combat-damage-conversion",
  "dictionaryOrQuestionSource": "bundled-curated-wordlist",
  "attemptsOrLives": 5,
  "wordLengthRange": {
    "min": 3,
    "max": 12
  },
  "constraintModifiers": ["bonus-tile-multipliers", "theme-category-bonus"],
  "vowelDistributionGuard": true,
  "hintEconomy": "earn-hints-from-streaks",
  "allowProperNounsOrSlang": false,
  "uniqueTwist": "Enemies curse specific grid tiles with burn or lock icons that clear only when spelled into a 5+ letter word."
}
```

### 2. Daily-Style Positional Word Deduction with Twist
```json
{
  "challengeMode": "daily-hidden-word-deduction",
  "feedbackModel": "color-positional-clues",
  "scoringMechanic": "attempt-efficiency",
  "dictionaryOrQuestionSource": "bundled-curated-wordlist",
  "attemptsOrLives": 6,
  "wordLengthRange": {
    "min": 5,
    "max": 5
  },
  "constraintModifiers": ["forbidden-letters", "locked-letter-positions"],
  "vowelDistributionGuard": false,
  "hintEconomy": "score-penalty-reveal",
  "allowProperNounsOrSlang": false,
  "uniqueTwist": "Every third row shifts the target word by one letter along a linked word-ladder while preserving prior clues."
}
```

## One-Shot Guardrails

- Bundle a **real, self-contained offline dictionary or question bank** inside the prototype (never rely on live external dictionary APIs that fail offline or hit CORS). For lexical games, include a compact compressed common-English list (`2,000–5,000+` words) or a focused curated theme bank (`30–60` verified trivia questions) for Slice 1.
- Support **both physical keyboard typing AND clickable on-screen tiles/keyboard** with instant `Backspace` and `Enter` bindings.
- Always distinguish **"not in dictionary / invalid format"** (shake row, do NOT consume an attempt!) from **"valid wrong guess"** (score/clue feedback, consume attempt).
- For tile-rack games, include a **Scramble / Shuffle** button and a **Clear Word** button directly adjacent to Submit.

## Common AI Prototyping Pitfalls

1. **Duplicate-letter coloring bugs in positional deduction:** Naive single-pass loops highlight a second `'E'` yellow even when the secret word only contains one `'E'` already matched in green. *Fix:* Implement the strict two-pass algorithm: Pass 1 marks exact green matches and decrements target letter frequency counts; Pass 2 marks yellow only while remaining frequency count `> 0`.
2. **Tiny hardcoded 50-word dictionary rejecting obvious valid English words:** Nothing frustrates players faster than typing `"HOUSE"` or `"PLANT"` and getting `"Not a word!"`. *Fix:* Separate a curated `ANSWER_WORDS` pool from a much broader `ALLOWED_WORDS` validation Set, or bundle a compact prefix-compressed dictionary of common 3–8 letter words.
3. **Unplayable consonant-locked racks or grids:** Pure uniform random `A–Z` selection routinely produces grids with zero vowels or triple `Q/X/Z`. *Fix:* Sample letters from weighted English letter-frequency bags and enforce `vowelDistributionGuard` (minimum 30–40% vowels, pair `QU` or cap rare letters).
4. **Broken trivia answer verification or obvious formatting tells:** Free-text trivia rejecting `"the beatles"` vs `"Beatles"`, or multiple-choice prompts always putting the longest phrasing as Option A. *Fix:* Normalize case/punctuation/articles (`a/an/the`) plus Levenshtein distance `<= 1` for free-text, and shuffle option ordering cleanly with balanced distractor lengths.

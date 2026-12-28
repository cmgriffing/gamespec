# Creature Collector (`creature-collector`)

- **Family:** RPG, Runs & Risk (`rpg-runs-risk`)
- **Roles:** `primary`, `overlay`
- **Example Games:** Pokemon, Cassette Beasts, Monster Sanctuary
- **Pairs Well With:** `turn-based-rpg`, `auto-battler`, `roguelike-roguelite`, `farming-life-sim`
- **Suggested Mini-Games:** `timing-bar-qte`, `fishing-foraging`, `crafting-forging`, `haggling-shop`
- **Schema:** `schemas/genres/creature-collector.schema.json`

## Stage 1: Core Loop Questions

Ask these 4 questions to define the capture, battle, and roster-building identity:

1. **Capture Mechanic (`captureMechanic`)**: How do players recruit wild creatures?
   - `weaken-and-throw-trap` — Lower HP / apply status ailments, then throw a capture orb, tape, or seal.
   - `negotiation-and-persuasion` — Converse, bribe, or match a creature's temperament mid-encounter (SMT-style).
   - `egg-or-hatch-discovery` — Earn eggs from high-rank battles or exploration and hatch tailored builds.
   - `defeat-to-recruit-shard` — Beating wild creatures drops essence/shards that assemble into a recruitable ally.
   - `minigame-bond-catch` — Trigger a tactile timing, rhythm, or lasso mini-game to seal the bond.

2. **Battle Format (`battleFormat`)**: How do creatures shine together in combat?
   - `1v1-switch-duel` — Classic head-to-head duel revolving around type predictions and tactical bench switches.
   - `2v2-or-3v3-synergy-team` — Multi-creature active lineups highlighting combo buffs, heals, and cross-type reactions.
   - `auto-battler-squad` — Pre-fight team positioning and itemizing followed by automated clash resolution.
   - `real-time-companion-action` — Real-time movement/commanding alongside active creature abilities.
   - `tactical-grid-summons` — Creatures occupy spatial grid tiles with movement ranges and AoE positioning.

3. **Evolution & Growth (`evolutionAndGrowth`)**: How does a creature transform and deepen over time?
   - `level-threshold-evolution` — Linear XP milestones transform creatures into stronger forms.
   - `branching-item-or-bond-evo` — Player choices (stones, habitat, bond stats) steer split evolutionary paths.
   - `fusion-and-trait-inheritance` — Combine two creatures temporarily or permanently to merge kits and passives.
   - `skill-tree-per-species` — Monster Sanctuary-style per-creature passive/active skill webs supporting role builds.
   - `equipment-and-stance-tuning` — Swappable relics, movesets, or form-shift stances without permanent species changes.

4. **Matchup System (`matchupSystem`)**: What strategic triangle makes team diversity essential?
   - `classic-elemental-chart` — Direct super-effective / resisted multipliers (e.g., Fire > Plant > Water).
   - `elemental-reactions-and-buffs` — Cassette Beasts-style chemistry where hitting Fire with Water triggers Steam debuffs or stat shifts.
   - `trait-tribe-synergies` — Stacking shared creature families or tags unlocks team-wide passive auras.
   - `role-triangle-tank-dps-support` — Combat revolves around shield-breaking, aggro control, and buff chaining rather than strict elements.

## Stage 2: Tuning & Feel Knobs

- **`activeTeamSize`** (`integer`, `1..8`, default `3`): Size of the active party. 3–4 creatures keeps Slice 1 team synergies rich without bogging down UI management.
- **`prototypeSpeciesCount`** (`integer`, `3..50`, default `8`): Total species in Slice 1. Six to ten distinct, strongly silhouetted creatures beat 30 reskinned stat clones.
- **`typeCount`** (`integer`, `3..18`, default `6`): Keep Slice 1 to 4–6 clean types in an easy-to-remember cycle (plus 1 neutral/pair axis) instead of an 18-type matrix.
- **`movesPerCreature`** (`integer`, `2..8`, default `4`): Four active moves (or 3 active + 1 signature passive) is immediately legible.
- **`captureFailConsequence`** (`retry-until-out-of-traps` | `creature-flees-or-enrages` | `single-chance-per-encounter` | `guaranteed-after-condition`, default `retry-until-out-of-traps`): `guaranteed-after-condition` (e.g., break shield + under 30% HP) removes frustrating RNG swings in short prototypes.
- **`bondingOrCareLoop`** (`none` | `camp-feeding-and-morale` | `combat-affinity-unlocks` | `sanctuary-habitat-management`, default `combat-affinity-unlocks`): Builds emotional connection with favorites beyond raw combat stats.
- **`uniqueTwist`** (`string`): Signature collection hook (e.g., "Any two squad creatures can mid-battle fuse for 3 turns, combining both species' silhouettes and passives").
- **`notes`** (`string`): Notes on rare/shiny variants, procedural sprites, or roster storage UI.

## Quick Presets

### Preset 1: Elemental Chemistry 2v2 Collector (Cassette Beasts-style)

```json
{
  "captureMechanic": "weaken-and-throw-trap",
  "battleFormat": "2v2-or-3v3-synergy-team",
  "evolutionAndGrowth": "fusion-and-trait-inheritance",
  "matchupSystem": "elemental-reactions-and-buffs",
  "activeTeamSize": 4,
  "prototypeSpeciesCount": 8,
  "typeCount": 6,
  "movesPerCreature": 4,
  "captureFailConsequence": "retry-until-out-of-traps",
  "bondingOrCareLoop": "combat-affinity-unlocks",
  "uniqueTwist": "Type matchups do not just scale damage—they trigger chemistry effects like Melting Armor, Overcharging Speed, or Coating in Glass."
}
```

### Preset 2: Skill-Tree Synergy Trio (Monster Sanctuary-style)

```json
{
  "captureMechanic": "egg-or-hatch-discovery",
  "battleFormat": "2v2-or-3v3-synergy-team",
  "evolutionAndGrowth": "skill-tree-per-species",
  "matchupSystem": "trait-tribe-synergies",
  "activeTeamSize": 3,
  "prototypeSpeciesCount": 9,
  "typeCount": 5,
  "movesPerCreature": 4,
  "captureFailConsequence": "guaranteed-after-condition",
  "bondingOrCareLoop": "camp-feeding-and-morale",
  "uniqueTwist": "Each creature contributes hits to a shared turn combo counter—lead with multi-hit buffers and finish with a heavy nuker."
}
```

## One-Shot Guardrails

- **Cap Slice 1 to 6–9 species, 4–6 types, and 1 evolution or fusion showcase** so every creature gets a distinct procedural silhouette, color palette, and signature passive.
- **Make type matchups visible right on move buttons** (`2x`, `0.5x`, or reaction tag) so players learn the chart through play rather than guessing blindly.
- **Give players 1 starter creature + 2 quick wild capture opportunities + 1 rival/boss trainer fight** inside a 5-minute Slice 1 loop.
- **Keep leveling brisk in Slice 1**: earn 1–2 levels per battle so players experience unlocking a move or triggering an evolution during their very first playtest.

## Common AI Prototyping Pitfalls

1. **Identical stat-blob creatures with only renamed attacks** — Generating 15 creatures whose moves are all "Elemental Strike (40 dmg)" makes collecting pointless. *Fix:* Give every species 1 unmistakable passive trait (e.g., "Reflects burn", "Heals ally on switch-in") and distinct procedural geometry/color coding.
2. **Frustrating RNG capture loops** — Throwing 8 traps at a 1 HP monster and failing repeatedly ruins prototype pacing. *Fix:* Display live capture probability clearly (`78%`), boost odds steeply on low HP/status, or use a clear skill/threshold capture condition.
3. **Unreadable 18-type matrix** — Copying Pokemon's full chart overwhelms prototypes and hides bugs. *Fix:* Use 4–6 clean elements with a visible miniature triangle/diagram accessible on hover or corner HUD.
4. **Accidental KO during capture attempts** — Critical hits or DoT effects kill a weakened target the player wanted to recruit. *Fix:* Provide a non-lethal "Subdue" move or let a weakened creature enter a 1-turn "Dazed / Ready to Capture" threshold before fainting.

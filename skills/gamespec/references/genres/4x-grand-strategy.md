# 4X & Grand Strategy (`4x-grand-strategy`)

- **Family:** Strategy & Tactics (`strategy-tactics`)
- **Roles:** `primary`
- **Example Games:** Polytopia, Civilization VI, Ozymandias
- **Pairs Well With:** `turn-based-tactics`, `city-base-builder`, `board-tabletop`, `deckbuilder`
- **Suggested Mini-Games:** `haggling-shop`, `inspection-paperwork`, `card-battler`
- **Schema:** `schemas/genres/4x-grand-strategy.schema.json`

Explore, expand, exploit, and exterminate across strategic regions, tech trees, diplomacy, and victory tracks.

## Stage 1: Core Loop Questions

Ask these four load-bearing questions to lock down the `required` fields for Stage 1:

1. **Map Structure (`mapStructure`)** — What strategic canvas divides territory, movement, and borders?
   - `hex-tile-world`: Classic 6-neighbor strategic hex map balancing clean borders and tactical spacing (Civilization VI).
   - `square-tile-world`: Compact tile grid ideal for crisp micro-4X prototypes (Polytopia).
   - `region-province-graph`: Hand-shaped or Voronoi province graph focusing on empire-level borders over tile micro (Ozymandias).
   - `star-lane-constellation`: Connected star systems linked by hyperlanes for galactic expansion.

2. **Expansion Model (`expansionModel`)** — How do empires claim new territory and cities?
   - `settler-city-founding`: Build fragile settler units and escort them to fertile spots to found new cities.
   - `border-claim-outposts`: Spend empire currency or influence to claim adjacent provinces directly (Ozymandias).
   - `neutral-village-capture`: Explore fog to locate pre-placed neutral villages and walk a unit onto them to annex (Polytopia).
   - `orbital-colony-ships`: Dispatch colony vessels along star lanes to claim habitable worlds.

3. **Victory Tracks (`victoryTracks`)** — Which strategic win paths compete for the player's focus? (Select 1–5; **2–3 tracks** is optimal for Slice 1.)
   - `domination`: Capture all rival capitals or control a threshold share of territory.
   - `science-tech`: Complete a capstone technology or orbital/wonder project.
   - `economy-trade`: Accumulate target treasury wealth or monopolize strategic trade hubs.
   - `culture-influence`: Reach civic mastery or expand cultural borders across key landmarks.
   - `score-turn-limit`: Highest composite empire score at `targetTurnLimit` (Polytopia Perfection).
   - `diplomatic-hegemony`: Secure alliances, council votes, or hegemony points across rivals.

4. **Combat Abstraction (`combatAbstraction`)** — How are clashes between opposing forces resolved?
   - `one-unit-per-tile-tactical`: Direct map-tile combat with terrain defense, ranged/melee distinction, and counterattacks (Civilization VI, Polytopia).
   - `army-stack-auto-resolve`: Combine regiments into stacks/fleets resolved by strength, modifiers, and supply math.
   - `tactical-battle-subscreen`: Strategic armies launch a dedicated small-grid tactical battle when colliding.
   - `frontline-attrition-push`: Border power ratings automatically contest adjacent provinces each turn without unit micro (Ozymandias).

## Stage 2: Tuning & Feel Knobs

Use these optional properties in Stage 2 to guarantee a crisp, zero-bloat "one more turn" loop:

- **`techTreeTopology`** (`branching-dag` | `radial-spokes` | `tiered-era-cards` | `semi-random-research-draw`, default `branching-dag`): `radial-spokes` (like Polytopia) or `tiered-era-cards` dramatically speeds up comprehension over huge 60-node graphs.
- **`diplomacyDepth`** (`none-free-for-all` | `war-peace-alliance-only` | `treaties-trade-and-grievances` | `full-vassals-and-espionage`, default `war-peace-alliance-only`): Keep diplomacy compact in Slice 1 so every relation change has immediate strategic weight.
- **`fogOfWarModel`** (`shroud-and-explored` | `full-map-visible` | `intel-decay-fog`, default `shroud-and-explored`): Shroud drives early eXplore excitement while explored terrain lets players plan expansion routes.
- **`factionCount`** (`integer`, `2`–`12`, default `4`): Number of empires on the map (`3–4` is ideal for Slice 1 tension without sluggish AI turns).
- **`targetTurnLimit`** (`integer`, `10`–`300`, default `30`): Match length target. Designing for **25–30 punchy turns** makes every click feel monumental and keeps prototypes testable in one sitting.
- **`yieldTypes`** (`array` of `food` | `production` | `gold` | `science` | `culture` | `influence`, default `["production", "gold", "science"]`): Cap Slice 1 at **1–3 yields** (e.g., Stars/Gold alone like Polytopia, or Production + Science + Gold).
- **`automationHelpers`** (`array` of `auto-explore-scouts` | `city-governor-queues` | `end-turn-blocker-prompts` | `combat-outcome-preview`, default `["end-turn-blocker-prompts", "combat-outcome-preview"]`): Mandatory UX polish that keeps turn transitions frictionless.
- **`uniqueTwist`** (`string`): Signature strategic hook (e.g., unified single-currency economy, shrinking habitable ring forcing endgame conflict, simultaneous turn resolution).
- **`notes`** (`string`): Map generator dimensions, faction asymmetry perks, or score breakdown notes.

## Quick Presets

### Micro-4X 30-Turn Sprint (Polytopia-Inspired)

```json
{
  "mapStructure": "square-tile-world",
  "expansionModel": "neutral-village-capture",
  "victoryTracks": ["domination", "score-turn-limit"],
  "combatAbstraction": "one-unit-per-tile-tactical",
  "techTreeTopology": "radial-spokes",
  "diplomacyDepth": "war-peace-alliance-only",
  "fogOfWarModel": "shroud-and-explored",
  "factionCount": 4,
  "targetTurnLimit": 30,
  "yieldTypes": ["gold", "production"],
  "automationHelpers": ["end-turn-blocker-prompts", "combat-outcome-preview"],
  "uniqueTwist": "Every city upgrade lets you choose between an immediate tactical bonus (walls/giant) or permanent +1 income per turn, forcing ruthless 30-turn tempo tradeoffs."
}
```

### Compact Bronze-Age Province Strategy (Ozymandias-Inspired)

```json
{
  "mapStructure": "region-province-graph",
  "expansionModel": "border-claim-outposts",
  "victoryTracks": ["domination", "economy-trade", "culture-influence"],
  "combatAbstraction": "frontline-attrition-push",
  "techTreeTopology": "tiered-era-cards",
  "diplomacyDepth": "treaties-trade-and-grievances",
  "fogOfWarModel": "full-map-visible",
  "factionCount": 4,
  "targetTurnLimit": 25,
  "yieldTypes": ["food", "gold", "science", "influence"],
  "automationHelpers": ["end-turn-blocker-prompts", "combat-outcome-preview"],
  "uniqueTwist": "Victory requires holding any 5 Crowns drawn from territory, treasury, science, or wonder milestones simultaneously."
}
```

## One-Shot Guardrails

- Scope Slice 1 tightly as a **micro-4X**: **11x11 to 14x14 tile map** (or **16–24 provinces**), **3–4 factions**, **25–30 turn cap**, **1–2 resources**, **8–10 tech nodes**, and **4 unit types** (Scout, Warrior, Archer, Knight/Siege).
- Every tech unlock must grant a **concrete new tile action, unit, or win-track leap** — avoid "+5% passive modifier" filler nodes.
- Surface **exact hover combat previews** (`Attacker -3 HP / Defender -6 HP`) and an **End Turn button that cycles remaining idle units** before advancing.
- Defer religion systems, espionage networks, complex trade-route micromanagement, and 100-node era trees until a full 25-turn game plays start-to-finish with an exciting climax.

## Common AI Prototyping Pitfalls

1. **Scope explosion into an unplayable spreadsheet:** Implementing 6 yields, 40 techs, builders, trade routes, and multi-clause diplomacy in Slice 1 produces half-wired menus and zero fun.
   - *Fix:* Collapse yields to 1–2 currencies, use direct instant tile harvests/improvements instead of micro-managed worker units, and make every rule visible on the map itself.
2. **Brain-dead or wildly suicidal AI empires:** Random-move AI wanders scouts into circles while leaving capitals undefended.
   - *Fix:* Give AI a deterministic 4-priority turn loop: (1) defend threatened cities, (2) claim adjacent neutral villages/tiles, (3) upgrade highest-ROI city/tech within budget, (4) advance armies toward nearest weaker neighbor or victory objective.
3. **Late-game turn fatigue from forgotten units:** Players end turns accidentally with unmoved units or spend 20 clicks moving irrelevant stragglers.
   - *Fix:* Implement a clean "Next Idle Unit" button (hotkey `Tab`) with a skip/sleep toggle and automatic camera focus, turning into "End Turn" once all units have acted.
4. **Unfair procedural map starts:** Pure random terrain drops one faction on a tiny 3-tile island with zero resources while another starts in paradise.
   - *Fix:* Seed faction capitals symmetrically near map quadrants first, guarantee every capital has 2–3 starter resource tiles and 1 nearby neutral village within 3 tiles, then fill contested center terrain.

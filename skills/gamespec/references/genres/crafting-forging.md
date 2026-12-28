# Crafting & Forging (`crafting-forging`)

- **Family:** Social & Micro/Mini-Game (`social-minigame`)
- **Roles:** `primary`, `mini-game`
- **Example Games:** Potion Craft, Jacksmith, Fantasy Life
- **Pairs Well With:** `action-rpg`, `survival-crafting`, `farming-life-sim`, `management-tycoon`
- **Suggested Mini-Games:** `timing-bar-qte`, `haggling-shop`, `inventory-packing`
- **Schema:** `schemas/genres/crafting-forging.schema.json`

Tactile item creation turning raw ingredients into graded gear, potions, or meals through hands-on manipulation, temperature/ratio mastery, and meaningful quality tiers.

## Stage 1: Core Loop Questions

1. **What tactile action turns raw materials into the finished item?** (`craftingInteraction`)
   - `heat-hammer-quench-stages`: Multi-phase blacksmithing (bellows heat → anvil strikes → water quench).
   - `recipe-map-navigation`: Potion Craft-style vector paths steered by grinding, stirring, and ladling across an alchemy chart.
   - `ingredient-ratio-mixing`: Balancing potency, stability, or flavor sliders from distinct material traits.
   - `sequential-station-assembly`: Jacksmith-style step-by-step pour, hammer, and hilt/part alignment.
   - `timing-strike-forging`: Rhythmic hammer swings against glowing hot spots along a blade silhouette.
   - `rune-socket-arrangement`: Spatial placement of elemental shards or sigils whose links define item effects.

2. **How does execution skill change the output?** (`qualityOutcomeModel`)
   - `tiered-grades-by-accuracy`: Discrete ratings (Flawed / Standard / Fine / Masterwork) granting clean stat jumps.
   - `continuous-stat-scaling`: Accuracy score directly interpolates durability, damage, or gold price.
   - `pass-fail-with-crit-masterwork`: Base craft succeeds reliably while hitting bonus thresholds triggers a Masterwork proc.
   - `trait-inheritance-from-steps`: Each crafting step locks in a specific modifier (e.g., quench timing sets Crit, grind finesse sets Duration).

3. **How do players discover new recipes?** (`recipeDiscovery`)
   - `known-blueprints-only`: Select a known schematic and execute it cleanly.
   - `freeform-experimentation`: Toss ingredients together to discover unlisted outputs and hidden synergies.
   - `hinted-silhouette-recipes`: Partial shadows, ingredient categories, or vague clues guide experimentation.
   - `npc-commission-orders`: Customers request bespoke traits ("fire-resistant dagger under 3kg") rather than static recipes.

4. **What happens to raw materials on a botched craft?** (`materialRisk`)
   - `consumed-on-start`: High-stakes inputs vanish once dropped in the forge/cauldron.
   - `partial-salvage-on-fail`: Failed items melt down into 40–60% reclaimed scrap.
   - `degraded-scrap-output`: You still receive a usable (or sellable) Low-Quality / Slag item instead of nothing.
   - `zero-loss-retry`: Cozy experimentation mode letting players reset freely before finalizing.

## Stage 2: Tuning & Feel Knobs

- **`processSteps`** (`integer`, 1–8, default `3`): Number of hands-on phases per item. Three distinct beats (prep → shape → finish) feels deeply satisfying without dragging.
- **`temperatureOrStabilityGauge`** (`boolean`, default `true`): Adds lively resource tension (e.g., metal cooling while hammering, or cauldron boiling over if over-stoked).
- **`qualityTiers`** (`integer`, 2–5, default `4`): Number of output tiers. Four tiers (Flawed, Standard, Fine, Masterwork) creates a clear aspirational target.
- **`batchCraftingAllowed`** (`boolean`, default `false`): Prevents tedious repetition once a player masters a staple consumable.
- **`customerSpecScoring`** (`boolean`, default `false`): Turns crafting into a puzzle when buyers judge exact purity, balance, or dual-element targets.
- **`stationUpgradeHook`** (`none` | `wider-sweet-spots` | `extra-ingredient-slots` | `faster-heat-recovery` | `automation-assist`, default `wider-sweet-spots`): Gives meta-progression direct physical feel improvements.
- **`uniqueTwist`** (`string`): Signature crafting twist (e.g., over-heating a blade risks shattering it but unlocks cursed volcanic traits).

## Quick Presets

### Preset 1: Tactile 3-Step Anvil Forging
```json
{
  "craftingInteraction": "heat-hammer-quench-stages",
  "qualityOutcomeModel": "tiered-grades-by-accuracy",
  "recipeDiscovery": "npc-commission-orders",
  "materialRisk": "degraded-scrap-output",
  "processSteps": 3,
  "temperatureOrStabilityGauge": true,
  "qualityTiers": 4,
  "batchCraftingAllowed": false,
  "customerSpecScoring": true,
  "stationUpgradeHook": "wider-sweet-spots",
  "uniqueTwist": "Pumping the bellows above red-hot enters Volatile White Heat: double shaping speed, but a mistimed strike cracks the blade."
}
```

### Preset 2: Exploratory Alchemy Vector Map
```json
{
  "craftingInteraction": "recipe-map-navigation",
  "qualityOutcomeModel": "trait-inheritance-from-steps",
  "recipeDiscovery": "freeform-experimentation",
  "materialRisk": "consumed-on-start",
  "processSteps": 3,
  "temperatureOrStabilityGauge": true,
  "qualityTiers": 3,
  "batchCraftingAllowed": true,
  "customerSpecScoring": false,
  "stationUpgradeHook": "extra-ingredient-slots",
  "uniqueTwist": "Grinding herbs longer extends their movement vector on the alchemy chart while avoiding skull hazard zones."
}
```

## One-Shot Guardrails

- **Prototype 1 weapon/potion category and 4–6 base materials** with contrasting physical behaviors (e.g., soft copper vs. brittle obsidian, or north-pulling herb vs. curved-arc mushroom).
- **Keep one complete craft cycle between 12 and 25 seconds** so players crave immediately forging another.
- **Show live quality preview feedback** (sparks, color glow, alignment bar) during each step rather than hiding scoring until a surprise final popup.
- **Make procedural sensory juice mandatory**: glowing temperature gradients, hammer spark bursts, anvil pitch shift with heat, and steam clouds on quench carry 70% of the loop's satisfaction.

## Common AI Prototyping Pitfalls

1. **Menu-clicking disguised as crafting:** AI often falls back to a boring "Click Craft Button → Progress Bar fills" modal. *Fix:* Require direct player agency inside every `processSteps` stage (timing strike, drag-to-grind, bellows pump, or alignment slide) that measurably moves the quality needle.
2. **Opaque quality grading math:** Players hate getting a "68% Standard" result without knowing why. *Fix:* Break down the final card into crisp per-step scores (e.g., `Heat: 94% | Shape: 82% | Quench: Perfect! → Fine Quality`).
3. **Unrecoverable cooling/stability lockouts:** If metal drops to room temperature and the player cannot re-heat it, or a cauldron locks permanently, sessions feel frustrating. *Fix:* Always allow re-heating (at a tiny durability/purity tax) or an explicit "Scrap & Restart" lever.
4. **Tedious friction on repeat staples:** Forcing a 25-second mini-game to craft 20 identical arrows breaks pacing. *Fix:* Tie the tactile loop to meaningful bespoke items (weapons, commissions, rare brews) or expose `batchCraftingAllowed: true` once a recipe hits Fine/Masterwork.

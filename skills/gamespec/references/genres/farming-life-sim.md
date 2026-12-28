# Farming & Life Sim (`farming-life-sim`)

- **Family:** Sim, Sandbox & Management (`sim-sandbox-management`)
- **Roles:** `primary`, `overlay`
- **Example Games:** Stardew Valley, Animal Crossing, Fields of Mistria
- **Pairs Well With:** `dating-social-sim`, `dungeon-crawler`, `management-tycoon`, `creature-collector`
- **Suggested Mini-Games:** `fishing-foraging`, `time-management-cooking`, `crafting-forging`, `haggling-shop`
- **Schema:** `schemas/genres/farming-life-sim.schema.json`

Day/season calendars, stamina budgeting, crop/homestead cycles, town routines, and cozy progression.

## Stage 1: Core Loop Questions

1. **How does each in-game day advance and reset crops/town state?** (`dayCycleStructure`)
   - `short-clocked-day` — brisk 6–15 minute day clock with a late-night curfew (*Stardew Valley*)
   - `real-time-synced` — tied to real-world clock for short daily check-ins (*Animal Crossing*)
   - `action-point-day` — time only advances when performing meaningful chores or visiting locations
   - `flexible-sleep-to-advance` — zero clock anxiety; day turns over whenever the player chooses to sleep

2. **Which daily homestead activities anchor the loop?** (`coreHomesteadActivities`, pick `1`–`6`)
   - Options: `crop-farming`, `livestock-care`, `foraging`, `fishing`, `mining-delving`, `artisan-processing`, `decorating-customizing`, `cooking`
   - *Tip:* Slice 1 shines brightest with `crop-farming` + 1 complementary activity (like `foraging` or `artisan-processing`).

3. **How is the player's daily effort constrained?** (`staminaOrEnergyModel`)
   - `strict-stamina-bar` — every swing/water costs stamina; passing out ends the day early
   - `soft-fatigue-slowdown` — running low slows movement/tools rather than hard-locking actions
   - `time-only-no-stamina` — clock hours alone budget how much you can accomplish
   - `food-buff-boosted` — light base stamina heavily expandable via cooked meals and buffs

4. **How deeply does the surrounding town tie into the homestead?** (`townIntegration`)
   - `solo-homestead` — self-contained farmstead and shipping loop with minimal NPC overhead
   - `npc-schedules-and-shops` — seed shop, tool smith, and daily villager routines
   - `deep-relationships-and-festivals` — gift tastes, heart events, romance, and seasonal festivals
   - `community-restoration-bundles` — delivering diverse crops/goods rebuilds town landmarks

## Stage 2: Tuning & Feel Knobs

- **`dayLengthMinutes`** (`number`, `2`–`60`, default `12`): Real-world duration of a full clocked day; prototype slices often play best at `3`–`6` minutes so multi-day crop payoff happens fast.
- **`seasonModel`** (`"none-perpetual" | "four-seasons-crop-lock" | "weather-cycles-only" | "micro-week-cycles"`, default `"four-seasons-crop-lock"`): Macro calendar turnover governing planting windows and visual mood.
- **`shippingAndSellingModel`** (`"overnight-shipping-bin" | "direct-merchant-counters" | "player-run-stall" | "request-board-orders"`, default `"overnight-shipping-bin"`): Shapes whether payouts happen as a juicy end-of-day summary or instant cash-in-hand.
- **`cropWitherRisk`** (`"never-withers" | "pauses-without-water" | "withers-on-season-change" | "withers-if-neglected"`, default `"withers-on-season-change"`): Balances cozy forgiveness against calendar planning tension.
- **`toolUpgradeTierCount`** (`integer`, `1`–`6`, default `4`): Number of tool area-of-effect upgrade tiers (1 tile → 3-row → 3x3 charge).
- **`automationMilestone`** (`"manual-forever" | "sprinklers-and-feeders" | "helper-spirits-or-drones" | "full-homestead-automation"`, default `"sprinklers-and-feeders"`): Mid-game relief that converts tedious manual watering into joyful expansion.
- **`uniqueTwist`** (`string`, optional): Signature ecology, magical soil rule, or homestead twist.
- **`notes`** (`string`, optional): Additional crop ROI curves, weather odds, or pacing notes.

## Quick Presets

### Preset 1: Classic Valley Homestead (Stardew-Style Cozy Progression)

```json
{
  "dayCycleStructure": "short-clocked-day",
  "coreHomesteadActivities": ["crop-farming", "foraging", "artisan-processing"],
  "staminaOrEnergyModel": "strict-stamina-bar",
  "townIntegration": "community-restoration-bundles",
  "dayLengthMinutes": 6,
  "seasonModel": "micro-week-cycles",
  "shippingAndSellingModel": "overnight-shipping-bin",
  "cropWitherRisk": "pauses-without-water",
  "toolUpgradeTierCount": 3,
  "automationMilestone": "sprinklers-and-feeders",
  "uniqueTwist": "Adjacent planted crops cross-pollinate overnight when watered together, mutating into hybrid specialty produce for town restoration bundles."
}
```

### Preset 2: Zero-Clock Cozy Greenhouse (Relaxed Action-Budget Loop)

```json
{
  "dayCycleStructure": "flexible-sleep-to-advance",
  "coreHomesteadActivities": ["crop-farming", "cooking", "decorating-customizing"],
  "staminaOrEnergyModel": "food-buff-boosted",
  "townIntegration": "npc-schedules-and-shops",
  "dayLengthMinutes": 10,
  "seasonModel": "weather-cycles-only",
  "shippingAndSellingModel": "request-board-orders",
  "cropWitherRisk": "never-withers",
  "toolUpgradeTierCount": 2,
  "automationMilestone": "helper-spirits-or-drones",
  "uniqueTwist": "Rainy days flood the greenhouse rainwater cistern, letting players brew enchanted tea infusions that halve crop growth times the next morning."
}
```

## One-Shot Guardrails

- **Cap Slice 1 to 3–4 crops with distinct economic roles**: Fast Cash (2-day growth), Regrowing Yield (4 days + re-harvest every 2), and High-Margin Slow Crop (5–6 days).
- **Keep the playable map to 1 cohesive screen or 2 tight zones** (Homestead Plot + Seed Shop / Shipping Bin) so players spend zero seconds lost in empty corridors.
- **Compress day length to 2–4 minutes** (or provide an instant Bed sleep trigger) so playtesters experience a full plant → water → sleep → harvest → sell → upgrade cycle within 5 minutes!
- **Include 1 tactile upgrade goal** achievable inside 4–5 in-game days (e.g., Upgraded Watering Can or Basic Sprinkler) to prove the progression hook.
- **Defer** 20-villager daily pathfinding schedules, multi-year calendars, marriage systems, and deep multi-floor dungeon mines.

## Common AI Prototyping Pitfalls

1. **Miserable Tile-Targeting Feel:** Players accidentally hoe or water the wrong adjacent tile because facing-tile hitboxes are ambiguous. **Fix:** Always render a crisp highlighted **target tile reticle** snapped to the grid cell in front of the player (or directly under the mouse cursor within reach radius).
2. **Tedious Manual Chores Without Juice:** Tilling, watering, and harvesting feel lifeless when tiles just swap flat colors silently. **Fix:** Add snappy soil-puff particles, water-droplet arcs, pop-out bouncing harvest pickups that magnetize toward the player, and crisp synthesized pops on pickup.
3. **Glacial Payoff Pacing in a Prototype:** Setting real 15-minute days and 12-day cauliflower timers means nobody playtesting Slice 1 ever sees a harvest. **Fix:** Tune Slice 1 growth cycles to 1–4 days and allow sleeping at any hour (plus an optional `2x` clock speed toggle during playtests).
4. **Dead-End Seed Bankruptcy:** A player spends their last gold on seeds, accidentally destroys a crop or forgets to water, and gets permanently soft-locked with 0g and 0 crops. **Fix:** Spawn free daily wild forageables on the homestead edge or grant a free starter seed pouch whenever total net worth hits zero.

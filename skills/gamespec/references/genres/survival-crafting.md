# Survival & Crafting (`survival-crafting`)

- **Family:** Sim, Sandbox & Management (`sim-sandbox-management`)
- **Roles:** `primary`, `overlay`
- **Example Games:** Don't Starve, Subnautica, Terraria
- **Pairs Well With:** `top-down-action`, `extraction`, `colony-sim`, `survival-horror`
- **Suggested Mini-Games:** `fishing-foraging`, `crafting-forging`, `inventory-packing`, `timing-bar-qte`
- **Schema:** `schemas/genres/survival-crafting.schema.json`

Gathering raw materials, managing vitals/hazards, unlocking tech tiers, and building shelter against the environment.

## Stage 1: Core Loop Questions

1. **Which active vital meters pressure exploration and preparation?** (`vitalMeters`, pick `1`–`6`)
   - Options: `health`, `hunger`, `thirst`, `temperature`, `oxygen`, `sanity`, `radiation-toxicity`, `stamina`
   - *Tip:* Pair `health` with 1–2 distinct environmental vitals (e.g., `temperature` + `hunger`, or `oxygen` + `health`) rather than stacking five overlapping meters that all drain identically.

2. **How do players unlock stronger tools, gear, and shelter pieces?** (`craftingTierStructure`)
   - `hand-craft-only` — immediate on-the-fly crafting from pocket inventory
   - `workbench-tier-ladder` — build Tier 1 campfire/bench to unlock Tier 2 anvil/forge (*Terraria*, *Don't Starve*)
   - `blueprint-discovery-scanning` — explore wrecks or landmarks to scan and unlock recipes (*Subnautica*)
   - `recipe-experimentation` — combine materials freely to discover undocumented synergies

3. **How is the world organized to pull the player outward from safety?** (`worldStructure`)
   - `procedural-biome-map` — concentric or patchwork biomes scaling material richness and danger
   - `handcrafted-zones` — curated landmarks and progression choke points
   - `layered-depth-strata` — descending vertically deeper (underground or underwater) for rarer tiers
   - `shrinking-or-shifting-island` — dynamic terrain hazards forcing relocation or mobile camping

4. **What happens when vitals hit zero or hazards kill the player?** (`deathPenalty`)
   - `keep-inventory-respawn` — respawn at camp/bed with only lost time/position
   - `drop-backpack-corpse-run` — drop gathered loot at death site, creating a tense recovery trek
   - `durability-or-resource-tax` — keep gear but lose a percentage of durability or consumables
   - `permadeath-world-wipe` — full world reset on death (*Don't Starve* classic stakes)

## Stage 2: Tuning & Feel Knobs

- **`dayNightThreatShift`** (`"cosmetic-only" | "visibility-and-cold-drop" | "nocturnal-predator-waves" | "safe-camp-required-at-night"`, default `"nocturnal-predator-waves"`): Shapes the dramatic inversion between daytime scavenging and nighttime defense or fire-tending.
- **`shelterRole`** (`"optional-storage-hub" | "weather-and-thermal-protection" | "fortified-wave-defense" | "mobile-vehicle-base"`, default `"weather-and-thermal-protection"`): Gives building a concrete mechanical payoff beyond cosmetics.
- **`inventoryConstraint`** (`"unlimited" | "slot-stack-limit" | "weight-encumbrance" | "grid-tetris-backpack"`, default `"slot-stack-limit"`): Forces expedition return trips and hard loot triage choices.
- **`toolDurability`** (`boolean`, default `true`): Sustains a baseline sink for common materials while rewarding higher-tier gear.
- **`foodSpoilage`** (`boolean`, default `false`): Prevents hoarding raw berries indefinitely and elevates cooking/preservation stations.
- **`biomeHazardProgression`** (`"none" | "gear-gated-hazards" | "consumable-buff-gated" | "skill-avoidable-hazards"`, default `"gear-gated-hazards"`): Controls how outer high-value zones push players up the crafting ladder.
- **`uniqueTwist`** (`string`, optional): Signature ecological hazard, light/dark rule, or symbiotic crafting mechanic.
- **`notes`** (`string`, optional): Additional vital drain rates, respawn timers, or recipe tree notes.

## Quick Presets

### Preset 1: Pitch-Black Hearth Survival (Don't Starve Rhythm)

```json
{
  "vitalMeters": ["health", "hunger", "temperature", "sanity"],
  "craftingTierStructure": "workbench-tier-ladder",
  "worldStructure": "procedural-biome-map",
  "deathPenalty": "permadeath-world-wipe",
  "dayNightThreatShift": "safe-camp-required-at-night",
  "shelterRole": "weather-and-thermal-protection",
  "inventoryConstraint": "slot-stack-limit",
  "toolDurability": true,
  "foodSpoilage": true,
  "biomeHazardProgression": "gear-gated-hazards",
  "uniqueTwist": "Stepping outside firelight at night drains sanity in seconds, but rare luminous flora only blooms in total darkness."
}
```

### Preset 2: Abyssal Trench Diver (Subnautica Depth-Strata Loop)

```json
{
  "vitalMeters": ["health", "oxygen", "temperature"],
  "craftingTierStructure": "blueprint-discovery-scanning",
  "worldStructure": "layered-depth-strata",
  "deathPenalty": "drop-backpack-corpse-run",
  "dayNightThreatShift": "visibility-and-cold-drop",
  "shelterRole": "mobile-vehicle-base",
  "inventoryConstraint": "slot-stack-limit",
  "toolDurability": false,
  "foodSpoilage": false,
  "biomeHazardProgression": "gear-gated-hazards",
  "uniqueTwist": "Every 50 meters of depth doubles oxygen consumption unless the player strings air-tether buoys back to their dive pod."
}
```

## One-Shot Guardrails

- **Cap Slice 1 to 2–3 vital meters, 2 biomes (Safe Starter + 1 Hazard Outer Zone), and 2 crafting tiers** (Hand Craft → Tier 1 Workbench/Campfire).
- **Limit raw materials to 4–5 distinct resources** (e.g., Wood, Stone, Fiber/Fuel, Food, Rare Outer Ore) and **8–10 total craftable recipes** so the crafting menu stays instantly scannable.
- **Compress day/night to 2–3 minutes per full cycle** so the player feels the urgent race to build fire/shelter before their first dusk within 90 seconds of launching.
- **Give immediate gathering feedback** (hit wiggle, health pips on trees/rocks, pop-out loot items, clear craftable badges when ingredients are ready).
- **Defer** complex modular 3D roof/wall snap physics, sprawling 100-item recipe encyclopedias, farming automation, and boss raids.

## Common AI Prototyping Pitfalls

1. **Unforgiving Vital Drain Tuning (Chore Simulator):** Hunger/thirst drain so fast that players spend 100% of their time eating berries and never explore or craft. **Fix:** Calibrate vital depletion so a single well-prepared meal sustains at least 1.5 full day/night cycles, keeping urgency episodic rather than relentless.
2. **Crafting Menu Friction & Hidden Dependencies:** Players can't tell *where* to find an ingredient or why a recipe is grayed out. **Fix:** Display exact `have / need` counts (`Wood 2/4`), auto-highlight craftable items at the top of the panel, and include a one-line location hint (`"Found in Rocky Ridge"`).
3. **Hostile Spawn-Camping & Unfair First Night:** Generating a random map where starter wood or fuel spawns too far from spawn kills players on Night 1 with zero counterplay. **Fix:** Guarantee a deterministic **safe starter ring** around spawn containing minimum wood, stone, and food nodes regardless of random seed.
4. **Silent Vital Emergencies:** Players die abruptly because a tiny corner bar quietly hit `0`. **Fix:** Add unmistakable diegetic thresholds at `25%` and `10%` (frost vignette for cold, heartbeat pulse for low O2, stomach icon flash) well before lethal damage begins.

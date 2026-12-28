# Fishing & Foraging (`fishing-foraging`)

- **Family:** Social & Micro/Mini-Game (`social-minigame`)
- **Roles:** `primary`, `mini-game`
- **Example Games:** Dredge, Stardew Valley Fishing, Webfishing
- **Pairs Well With:** `farming-life-sim`, `exploration-walking-sim`, `survival-crafting`, `extraction`
- **Suggested Mini-Games:** `inventory-packing`, `haggling-shop`, `timing-bar-qte`
- **Schema:** `schemas/genres/fishing-foraging.schema.json`

Calm-to-tense gathering loops pairing patient anticipation with a crisp tactile catch or harvest interaction, rarity drop tables, and environmental spot modifiers.

## Stage 1: Core Loop Questions

1. **What is the tactile catch or harvest interaction?** (`catchMechanism`)
   - `tension-bar-reel`: Hold to reel while keeping a rising line-tension bar below snap threshold.
   - `moving-bobber-chase`: Stardew-style vertical bar tracking a darting fish silhouette to fill a progress gauge.
   - `radial-timing-ring`: Dredge-style rotating needle striking green/gold arc segments to reel faster.
   - `rhythm-tug-counters`: Directional pulls countering the fish's left/right lunges on telegraphed beats.
   - `spot-and-harvest-node`: Environmental foraging combining visual tell spotting with precision extraction.
   - `net-sweep-trajectory`: Aimed cast or arc sweep scooping darting critters or drifting salvage.

2. **How does the game signal the exact hook or harvest moment?** (`biteTell`)
   - `bobber-dip-and-splash`: Classic gentle nibbles followed by an unmistakable plunge and splash ring.
   - `audio-chime-and-ripple`: Crisp rising tone plus expanding concentric water ripple.
   - `exclamation-flash`: Snappy `!` pop-up with brief screen micro-zoom.
   - `vibration-pulse-cadence`: Rhythmic pulse/shake crescendo culminating in a sharp yank.
   - `environmental-glint`: Subtle shimmer, rustle, or shadow swirl rewarding attentive scanning.

3. **How many rarity tiers structure the loot table?** (`rarityTiers`)
   - **2–3 tiers**: Lean embedded mini-game (Common / Rare / Prize).
   - **4 tiers** (default): Full economy curve (Common / Uncommon / Rare / Mythic).
   - **5–6 tiers**: Deep primary fishing RPG with regional legendaries and collector codex.

## Stage 2: Tuning & Feel Knobs

- **`tensionDecayRate`** (`number`, 0.05–2.0, default `0.35`): Controls how forgiving easing off the reel feels. Lower values (`0.15–0.25`) demand patient bursts; higher values (`0.5+`) feel snappier and arcade-friendly.
- **`biteWindowSeconds`** (`number`, 0.25–3.0, default `0.9`): Reaction time allowed once the bite tell triggers. Keep `>= 0.7s` for cozy games and `0.4–0.6s` for tense high-rarity catches.
- **`waitTimeSeconds`** (`{ min, max }`, defaults `2.0` to `6.5`): Randomized anticipation delay before a bite. Keep max wait under `7s` in prototypes so playtesting stays brisk.
- **`weatherOrSpotModifiers`** (`array` of `time-of-day` | `weather-state` | `water-depth` | `biome-hotspot` | `bait-affinity` | `depleting-shoal`, default `["time-of-day", "biome-hotspot"]`): Gives players strategic reasons to pick where and when to cast.
- **`lineSnapPenalty`** (`lose-catch-only` | `lose-bait-and-catch` | `durability-loss` | `stamina-or-time-cost` | `spook-nearby-spot`, default `lose-bait-and-catch`): Sets the stakes of pushing tension too hard.
- **`trophyGrading`** (`none` | `weight-size-record` | `star-quality-tiers` | `aberration-variants`, default `weight-size-record`): Rewards clean catches (e.g., zero red-zone mistakes → gold star or rare aberration).
- **`uniqueTwist`** (`string`): Distinctive hook (e.g., eldritch night aberrations that distort the tension gauge, or magnet-fishing salvage puzzles).

## Quick Presets

### Preset 1: Cozy Bobber-Chase Pier Loop
```json
{
  "catchMechanism": "moving-bobber-chase",
  "biteTell": "bobber-dip-and-splash",
  "rarityTiers": 4,
  "tensionDecayRate": 0.4,
  "biteWindowSeconds": 1.1,
  "waitTimeSeconds": {
    "min": 2.0,
    "max": 5.5
  },
  "weatherOrSpotModifiers": ["time-of-day", "weather-state", "bait-affinity"],
  "lineSnapPenalty": "lose-catch-only",
  "trophyGrading": "star-quality-tiers",
  "uniqueTwist": "Landing a catch without the fish ever leaving the chase bar upgrades it one star tier and spawns a golden ripple."
}
```

### Preset 2: High-Tension Dredge-Style Deepwater Reel
```json
{
  "catchMechanism": "radial-timing-ring",
  "biteTell": "audio-chime-and-ripple",
  "rarityTiers": 4,
  "tensionDecayRate": 0.25,
  "biteWindowSeconds": 0.7,
  "waitTimeSeconds": {
    "min": 1.5,
    "max": 4.0
  },
  "weatherOrSpotModifiers": ["time-of-day", "water-depth", "depleting-shoal"],
  "lineSnapPenalty": "spook-nearby-spot",
  "trophyGrading": "aberration-variants",
  "uniqueTwist": "Fishing after dusk adds flickering red panic zones to the dial that yield mutated aberration catches if struck cleanly."
}
```

## One-Shot Guardrails

- **Author 6–10 distinct species/items in Slice 1**, clearly distributed across rarity tiers with genuinely distinct movement/tension profiles (steady puller, darting sprinter, heavy sinker), not 50 reskinned stat rows.
- **Keep `waitTimeSeconds.max` ≤ 6 seconds** during prototyping; long "realistic" idle waits kill playtest iteration speed.
- **Limit Slice 1 to 2 distinct spots or 2 time states** (e.g., Day Shallows vs. Night Deep) so `weatherOrSpotModifiers` actually changes outcomes without needing an open world.
- **Make the catch reveal celebratory**: display size/weight, rarity badge, and sell value in a snappy 1-click dismissal card.

## Common AI Prototyping Pitfalls

1. **Unreadable fake-outs vs. real bites:** If nibble animations look identical to the actual bite, players feel cheated by missed hooks. *Fix:* Contrast nibbles (small slow ripples, soft low click) sharply against the true bite (deep submerge, big splash burst, bright high chime + `!` icon).
2. **Impossible high-rarity fish physics:** AI often cranks random fish velocity on rare tiers until the bobber teleports faster than the player bar's max acceleration. *Fix:* Cap fish acceleration below 85% of player bar agility and use telegraphed dart-and-rest phases instead of pure Perlin noise.
3. **Dead silence during the wait phase:** Waiting 4 seconds staring at a static circle feels broken. *Fix:* Animate gentle bobber buoyancy, drifting water ripples, and approaching shadow silhouettes so anticipation feels alive.
4. **Tension instantly snapping on frame 1 of red zone:** Giving zero grace at 100% tension feels punitive. *Fix:* Add a 0.35s red-flash warning buffer with high-pitched line creak before triggering `lineSnapPenalty`.

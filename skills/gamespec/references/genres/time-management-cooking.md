# Time Management & Cooking (`time-management-cooking`)

- **Family:** Sim, Sandbox & Management (`sim-sandbox-management`)
- **Roles:** `primary`, `overlay`, `mini-game`
- **Example Games:** Overcooked, PlateUp!, Cook, Serve, Delicious!
- **Pairs Well With:** `management-tycoon`, `roguelike-roguelite`, `visual-novel`, `farming-life-sim`
- **Suggested Mini-Games:** `timing-bar-qte`, `haggling-shop`, `inventory-packing`, `rhythm`
- **Schema:** `schemas/genres/time-management-cooking.schema.json`

Parallel order queues, station prep pipelines, customer patience timers, and rush-hour choreography.

## Stage 1: Core Loop Questions

1. **How are incoming customer orders queued and prioritized?** (`orderQueueModel`)
   - `fifo-ticket-rail` — left-to-right kitchen ticket rail rewarding strict order streaks (*Overcooked*)
   - `seated-table-timers` — customers sit at booths with visible patience rings and table turnover (*PlateUp!*)
   - `priority-vip-queue` — normal tickets interleaved with high-tip, short-fuse VIP requests
   - `continuous-conveyor-orders` — dishes or requests slide down a timed pass belt before expiring
   - `hotkey-batch-tickets` — numbered active ticket slots selected directly via keyboard (*Cook, Serve, Delicious!*)

2. **How many distinct workspace stations exist in Slice 1?** (`stationCount`, `2`–`12`, default `4`)
   - `4`–`6` stations (e.g., Ingredient Crate, Chopping Board, Stove/Grill, Plating Pass, Sink/Trash) creates brisk multitasking choreography without overwhelming visual scan.

3. **How many transformation steps does a typical order require?** (`prepStepsPerOrder`: `{ "min": 1..8, "max": 1..12 }`)
   - E.g. `{ "min": 2, "max": 4 }` — simple dish (`Grab → Plate → Serve`) mixed with layered dishes (`Chop → Sear → Combine → Plate → Serve`) so players can interleave passive cooking timers with active chopping!

4. **How does the player physically execute dish prep across stations?** (`serviceExecutionModel`)
   - `avatar-carry-stations` — move a chef avatar picking up, carrying, and dropping items across counters (*Overcooked* / *PlateUp!*)
   - `direct-station-assembly` — click/drag ingredients directly between counter stations
   - `hotkey-recipe-steps` — select a ticket and tap rapid ingredient/prep key combos (*Cook, Serve, Delicious!*)
   - `automated-conveyor-kitchen` — arrange belts/grabbers between shifts while manually handling bottlenecks

## Stage 2: Tuning & Feel Knobs

- **`patienceDecay`** (`"linear-gentle" | "linear-strict" | "segmented-tip-tiers" | "cascade-angry-contagion"`, default `"segmented-tip-tiers"`): Governs whether slow service merely shrinks tips (`3x → 2x → 1x`) or triggers angry walkouts and cascading mood hits.
- **`rushWaveCurve`** (`"steady-trickle" | "lunch-and-dinner-peaks" | "escalating-endless-ramp" | "sudden-bus-arrivals"`, default `"lunch-and-dinner-peaks"`): Controls breathing room vs. frantic rush choreography across the shift.
- **`burnOrSpoilHazard`** (`"none" | "burns-ruining-dish" | "fire-spread-extinguish" | "cold-quality-decay"`, default `"burns-ruining-dish"`): Adds high-stakes timer discipline so players can't passively leave everything on the stove indefinitely.
- **`dishCleanupLoop`** (`boolean`, default `true`): Forces plate-washing rhythm back into the prep loop so players can't ignore dirty stacks forever.
- **`shiftDurationSeconds`** (`integer`, `45`–`600`, default `180`): Length of a single playable shift; `90`–`150` seconds keeps prototypes punchy and instantly replayable.
- **`menuComplexityCount`** (`integer`, `1`–`12`, default `3`): Number of simultaneously active recipes; `2`–`4` shared-ingredient variants generate maximum mental juggling with minimum UI bloat.
- **`uniqueTwist`** (`string`, optional): Signature kitchen quirk, spatial hazard, or combo rule.
- **`notes`** (`string`, optional): Additional cooking timings, grab-snap radius, or co-op layout notes.

## Quick Presets

### Preset 1: Chaotic Bistro Pass (Overcooked / PlateUp Spatial Loop)

```json
{
  "orderQueueModel": "fifo-ticket-rail",
  "stationCount": 6,
  "prepStepsPerOrder": {
    "min": 2,
    "max": 4
  },
  "serviceExecutionModel": "avatar-carry-stations",
  "patienceDecay": "segmented-tip-tiers",
  "rushWaveCurve": "lunch-and-dinner-peaks",
  "burnOrSpoilHazard": "fire-spread-extinguish",
  "dishCleanupLoop": true,
  "shiftDurationSeconds": 150,
  "menuComplexityCount": 3,
  "uniqueTwist": "Every 45 seconds a subway train rumbles under the food truck, sliding loose unplated ingredients one counter tile to the right."
}
```

### Preset 2: High-Speed Ramen Hotkey Rush (Cook, Serve, Delicious Cadence)

```json
{
  "orderQueueModel": "hotkey-batch-tickets",
  "stationCount": 4,
  "prepStepsPerOrder": {
    "min": 3,
    "max": 6
  },
  "serviceExecutionModel": "hotkey-recipe-steps",
  "patienceDecay": "linear-strict",
  "rushWaveCurve": "sudden-bus-arrivals",
  "burnOrSpoilHazard": "burns-ruining-dish",
  "dishCleanupLoop": false,
  "shiftDurationSeconds": 120,
  "menuComplexityCount": 4,
  "uniqueTwist": "Finishing a bowl on the exact beat of the sizzling wok timer grants a Perfect Heat bonus that freezes the next incoming ticket's patience bar for 5 seconds."
}
```

## One-Shot Guardrails

- **Cap Slice 1 to 3 recipes sharing 3–4 base ingredients** (e.g., Bun, Patty, Lettuce, Cheese → Plain Burger, Cheeseburger, Deluxe Burger) so tickets are readable by silhouette/color icons without reading sentences!
- **Cap active stations to 5–6 tiles** arranged in a compact single-screen kitchen loop (Crates → Prep → Cook → Plate → Serve → Sink/Trash).
- **Keep shift length to 90–150 seconds** with a clear 2-peak wave script (Warmup → Rush 1 → Brief Breather → Final Rush) and an instant `Retry Shift` button on the score summary.
- **Show big, unmistakable world-space progress rings & burn warnings** directly over pots/chopping boards, plus pulsing red icons + beep warnings 3 seconds before a dish burns.
- **Defer** multi-room kitchen layouts, moving floor platforms, 15-dish menus, and between-day restaurant interior redecoration editors until the core 120-second shift feels exhilarating.

## Common AI Prototyping Pitfalls

1. **Pixel-Fussy Station Interaction (Avatar Can't Grab the Pan):** In avatar-carry kitchens, exact bounding-box checks make players whiff grabs and accidentally drop cooked steaks on the floor. **Fix:** Implement a generous **facing interaction cone + nearest-tile highlight** that always previews the exact counter/item targeted, with smart contextual combine (holding cooked patty and interacting with plated bun merges automatically).
2. **Impossible Order Overlapping (Dead-Math Timers):** Random order generators spawn 4 slow dishes simultaneously whose combined mandatory active prep time exceeds the shortest patience bar. **Fix:** Drive wave spawning with a **budgeted order director** that respects max concurrent tickets (e.g., 3–4) and guarantees average active prep time stays below `70%` of arrival interval during normal waves (`95%` during rush peaks).
3. **Unreadable Text-Heavy Tickets:** Displaying `"1x Medium-Rare Mushroom Swiss Burger (No Tomato)"` forces reading mid-panic. **Fix:** Represent recipes visually as stacked icon badges (ingredient pills + station glyph: knife = chop, flame = sear) matched 1:1 to station colors.
4. **No Escape Hatch for Botched Dishes:** A player accidentally combines wrong ingredients or burns a pot and gets stuck holding an unusable item forever. **Fix:** Always include an unmistakable **Trash Bin** tile (and quick clear action on burnt pots) within 3 tiles of the cooking line.

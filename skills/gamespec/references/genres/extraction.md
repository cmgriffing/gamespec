# Extraction (`extraction`)

- **Family:** RPG, Runs & Risk (`rpg-runs-risk`)
- **Roles:** `primary`, `overlay`
- **Example Games:** Dome Keeper, Zero Sievert, Escape from Duckov
- **Pairs Well With:** `top-down-action`, `twin-stick-shooter`, `survival-horror`, `inventory-packing`
- **Suggested Mini-Games:** `lockpicking-hacking`, `inventory-packing`, `haggling-shop`, `timing-bar-qte`
- **Schema:** `schemas/genres/extraction.schema.json`

## Stage 1: Core Loop Questions

Ask these 4 questions to nail the greed-versus-survival tension:

1. **Risk Escalation (`riskEscalation`)**: What makes staying in the raid for "just one more crate" progressively deadlier?
   - `shrinking-zone-timer` — Safe navigable space collapses toward the exit over time.
   - `alert-heat-meter` — Looting, noise, or kills raise threat heat, spawning deadlier patrols.
   - `loot-weight-attractant` — Carrying high-value haul slows you down or actively draws hunters.
   - `escalating-wave-pressure` — Periodic enemy surges attack harder until you flee back to safety.
   - `depleting-life-support` — Oxygen, radiation shielding, or battery drains continuously until extraction.

2. **Extraction Trigger (`extractTrigger`)**: How does the player actually cash out and leave?
   - `fixed-exit-gates` — Marked perimeter exits scattered across the map requiring navigation back out.
   - `timed-beacon-holdout` — Activating an extraction beacon starts a loud countdown you must survive.
   - `dynamic-flare-callout` — Call extraction almost anywhere, broadcasting your position to nearby threats.
   - `return-to-entry-portal` — Delve deeper along a one-way gradient, then haul everything back to the entrance.
   - `vehicle-or-pod-departure` — Reach a departing shuttle or train on a strict schedule or get left behind.

3. **Loss on Death (`lossOnDeath`)**: What are the exact stakes if the player gets greedy and dies?
   - `lose-all-carried-loot` — Unbanked raid haul vanishes; base upgrades and equipped kit survive.
   - `lose-loot-keep-equipped` — Carried bag drops, equipped primary gear stays safe.
   - `corpse-recovery-window` — Dropped pack can be recovered on the next raid if you survive reaching it.
   - `insured-gear-partial-return` — Paid insurance salvages core loadout after a delay; unbanked loot is gone.
   - `full-kit-and-loot-wipe` — Hardcore Tarkov-style loss of everything brought in and found outside safe pockets.

4. **Inventory Capacity Model (`inventoryCapacityModel`)**: What forces painful "what do I leave behind?" decisions?
   - `slot-count` — Fixed discrete backpack slots with simple stack rules.
   - `weight-encumbrance` — Continuous mass limit that progressively impacts speed or stamina.
   - `grid-tetris-pack` — Spatial 2D grid where awkwardly shaped valuables must be rotated and nested.
   - `volume-and-weight` — Both spatial bulk and raw weight matter simultaneously.
   - `value-stack-limit` — Small hard carry count (e.g., 5 physical artifacts visibly towed or slung).

## Stage 2: Tuning & Feel Knobs

- **`raidDurationMinutes`** (`number`, `1..60`, default `8`): Total raid clock before lethal storm, lockout, or wave collapse. Keep Slice 1 raids tight (3–6 minutes) for snappy push-your-luck pacing.
- **`safePocketSlots`** (`integer`, `0..12`, default `2`): Protected slots surviving death. Even 1–2 slots soften rage-quits while preserving dread over the main haul.
- **`extractionChannelSeconds`** (`number`, `0..120`, default `10`): Holdout timer once extraction triggers. 6–12 seconds creates dramatic last-second escapes without feeling padded.
- **`encumbrancePenalty`** (`none` | `linear-speed-drag` | `tiered-thresholds` | `noise-and-stamina-drain` | `slot-hard-cap`, default `tiered-thresholds`): Tangible physical feel of greed—dragging a stuffed pack should feel heavy.
- **`stashAndTraderLoop`** (`sell-for-credits-only` | `upgrade-base-and-loadout` | `faction-contracts-and-barter` | `crafting-salvage-loop`, default `upgrade-base-and-loadout`): Gives loot distinct identities beyond raw cash values.
- **`entryGearRisk`** (`starter-kit-free` | `bring-custom-loadout` | `buy-in-ante` | `scav-random-kit`, default `bring-custom-loadout`): Controls pre-raid gearing tension and bankruptcy recovery.
- **`uniqueTwist`** (`string`): Signature risk hook (e.g., "Relics emit radio pings that jam your radar while alerting stalkers").
- **`notes`** (`string`): Notes on map sightlines, loot value tiers, or safe-zone boundaries.

## Quick Presets

### Preset 1: Tense Top-Down Scavenger Raid (Zero Sievert-style)

```json
{
  "riskEscalation": "alert-heat-meter",
  "extractTrigger": "timed-beacon-holdout",
  "lossOnDeath": "full-kit-and-loot-wipe",
  "inventoryCapacityModel": "grid-tetris-pack",
  "raidDurationMinutes": 8,
  "safePocketSlots": 2,
  "extractionChannelSeconds": 10,
  "encumbrancePenalty": "tiered-thresholds",
  "stashAndTraderLoop": "upgrade-base-and-loadout",
  "entryGearRisk": "bring-custom-loadout",
  "uniqueTwist": "Firing unsuppressed weapons spikes global raid heat and pulls roaming hunter squads toward your last shot."
}
```

### Preset 2: Arcade Push-Your-Luck Delve (Dome Keeper-style)

```json
{
  "riskEscalation": "escalating-wave-pressure",
  "extractTrigger": "return-to-entry-portal",
  "lossOnDeath": "lose-all-carried-loot",
  "inventoryCapacityModel": "weight-encumbrance",
  "raidDurationMinutes": 4,
  "safePocketSlots": 0,
  "extractionChannelSeconds": 3,
  "encumbrancePenalty": "linear-speed-drag",
  "stashAndTraderLoop": "upgrade-base-and-loadout",
  "entryGearRisk": "starter-kit-free",
  "uniqueTwist": "Valuable ore chunks are physically tethered behind you and can be cut loose mid-sprint to escape a closing wave."
}
```

## One-Shot Guardrails

- **Ship 1 compact raid zone (3 risk tiers: safe fringe, medium ruins, high-value vault)** plus a minimal between-raid stash/upgrade screen.
- **Limit Slice 1 loot to 6–10 distinct items across 3 clear value/weight archetypes** (light cash, bulky jackpot, utility consumable) so triage choices are immediately readable.
- **Always guarantee a bankruptcy floor** (free starter kit or scav run) if `lossOnDeath` wipes equipped gear—never soft-lock a player at 0 credits.
- **Keep extraction UI unmistakable**: always show live haul value, remaining timer/heat, and directional compass arrow toward the nearest extract point.

## Common AI Prototyping Pitfalls

1. **Flat loot distribution with no spatial risk gradient** — Scattering high-tier loot uniformly removes the core push-your-luck decision. *Fix:* Anchor high-value caches strictly farthest from extraction exits or inside noisy high-alert pockets.
2. **Instant risk-free extraction** — Letting players teleport out at 1 HP with zero channel or return travel eliminates climax tension. *Fix:* Enforce either return-trip navigation under encumbrance or a visible `extractionChannelSeconds` beacon holdout that draws nearby threats.
3. **Unreadable carry cost** — Players only realize they're over-encumbered after walking into an ambush. *Fix:* Show encumbrance tier, speed modifier, and safe-pocket slots directly on the HUD and loot tooltip.
4. **Death-spiral economy lock** — Full-kit-wipe rules without a free fallback kit strand players after two bad raids. *Fix:* Provide a zero-cost basic loadout or emergency salvage grant whenever stash value drops below minimum deploy cost.

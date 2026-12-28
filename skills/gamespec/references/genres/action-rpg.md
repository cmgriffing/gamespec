# Action RPG (`action-rpg`)

- **Family:** RPG, Runs & Risk (`rpg-runs-risk`)
- **Roles:** `primary`, `overlay`
- **Example Games:** Diablo II, Path of Exile, CrossCode
- **Pairs Well With:** `top-down-action`, `dungeon-crawler`, `roguelike-roguelite`, `soulslike`
- **Suggested Mini-Games:** `crafting-forging`, `inventory-packing`, `fishing-foraging`, `haggling-shop`
- **Schema:** `schemas/genres/action-rpg.schema.json`

## Stage 1: Core Loop Questions

Ask these 4 questions to anchor the combat-loot-build engine:

1. **Loot Model (`lootModel`)**: How does gear drop, roll, and reshape a player's build?
   - `affix-rarity-drops` — Diablo-style procedural prefixes/suffixes scaled across rarity tiers.
   - `handcrafted-unique-gear` — Small roster of authored signature items with distinct build-altering passives.
   - `modular-socket-gems` — Base gear provides slots; swappable runes or gems supply most behavior changes.
   - `salvage-and-craft` — Enemies drop materials/essences used to deterministically forge or reroll gear.
   - `hybrid-affix-and-uniques` — Procedural stat gear paired with game-changing named uniques.

2. **Progression Structure (`progressionStructure`)**: How do players specialize as they level?
   - `skill-tree-nodes` — Connected passive/keystone web with branching build identities.
   - `class-archetypes-with-branches` — Fixed starter class choosing among 2–3 distinct mastery tracks.
   - `skill-gems-and-links` — Active skills slotted into gear and augmented by linked support modifiers.
   - `weapon-mastery-loadouts` — Equipped weapon class dictates your skill kit and passive unlocks.
   - `attribute-and-perk-deck` — Core stats (STR/DEX/INT) paired with milestone perk drafts.

3. **Combat Resource Model (`combatResourceModel`)**: What governs ability rhythm and burst timing?
   - `mana-pool-regen` — Classic blue globe regenerating over time or via flasks/leech.
   - `builder-spender` — Basic strikes generate rage/energy spent on high-impact finishers.
   - `cooldown-rotation` — No mana bar; pacing revolves around tactical ability cooldowns and resets.
   - `stamina-and-energy` — Dodge/sprint shares or contrasts with skill resource management.
   - `charge-flasks-on-kill` — Aggressive clearing refills both healing and skill charges on monster kills.

4. **World Structure (`worldStructure`)**: How does the combat zone connect to town/hub preparation?
   - `hub-plus-procedural-zones` — Central camp with portals into freshly rolled monster zones.
   - `interconnected-act-regions` — Contiguous zones linked by waypoints and milestone bosses.
   - `endless-rift-dungeons` — Tiered escalating map portals focused purely on loot efficiency.
   - `open-overworld-with-delves` — Explorable overworld punctuated by instanced boss vaults.

## Stage 2: Tuning & Feel Knobs

- **`activeSkillSlots`** (`integer`, `2..12`, default `5`): Hotbar capacity. 4–5 skills (basic, spender, mobility, utility/defensive, ultimate) is the sweet spot for Slice 1 prototypes.
- **`rarityTiers`** (`integer`, `2..7`, default `4`): Number of color-coded loot tiers (e.g., Common, Magic, Rare, Unique).
- **`potionOrHealingModel`** (`refillable-kill-flasks` | `consumable-stacks` | `health-orbs-on-hit` | `lifesteal-and-regen` | `cooldown-heal-skill`, default `refillable-kill-flasks`): Refillable kill flasks encourage forward aggression over town-portal chugging.
- **`enemyAffixSystem`** (`none` | `elite-pack-modifiers` | `elemental-resistances` | `telegraphed-boss-phases` | `affixes-plus-boss-phases`, default `elite-pack-modifiers`): Makes elite packs immediately readable tactical spikes (e.g., Arcane Orbit, Vampiric, Frost Nova on death).
- **`respecFriction`** (`free-anytime` | `town-gold-cost` | `consumable-orb` | `locked-per-character`, default `town-gold-cost`): Low respec friction encourages playtesters to test multiple builds in one session.
- **`damageScalingCurve`** (`flat-tactical-numbers` | `additive-build-multipliers` | `exponential-power-fantasy`, default `additive-build-multipliers`): Keeps math legible versus runaway millions-of-DPS inflation.
- **`uniqueTwist`** (`string`): Signature ARPG twist (e.g., "Equipping cursed loot boosts drop rarity while spawning a shadow twin every 30 seconds").
- **`notes`** (`string`): Notes on stat formulas, loot filter highlights, or status ailments.

## Quick Presets

### Preset 1: Crisp Loot-and-Affix Dungeon ARPG (Diablo / PoE-style)

```json
{
  "lootModel": "hybrid-affix-and-uniques",
  "progressionStructure": "skill-tree-nodes",
  "combatResourceModel": "builder-spender",
  "worldStructure": "hub-plus-procedural-zones",
  "activeSkillSlots": 5,
  "rarityTiers": 4,
  "potionOrHealingModel": "refillable-kill-flasks",
  "enemyAffixSystem": "affixes-plus-boss-phases",
  "respecFriction": "town-gold-cost",
  "damageScalingCurve": "additive-build-multipliers",
  "uniqueTwist": "Every unique item alters one active skill's geometry (e.g., Whirlwind leaves burning oil trails)."
}
```

### Preset 2: Tight Combat & Crafted Gear ARPG (CrossCode-style)

```json
{
  "lootModel": "handcrafted-unique-gear",
  "progressionStructure": "weapon-mastery-loadouts",
  "combatResourceModel": "cooldown-rotation",
  "worldStructure": "interconnected-act-regions",
  "activeSkillSlots": 4,
  "rarityTiers": 3,
  "potionOrHealingModel": "cooldown-heal-skill",
  "enemyAffixSystem": "telegraphed-boss-phases",
  "respecFriction": "free-anytime",
  "damageScalingCurve": "flat-tactical-numbers",
  "uniqueTwist": "Chaining melee hits charges elemental mode swaps that alter dash and projectile properties on the fly."
}
```

## One-Shot Guardrails

- **Restrict Slice 1 to 1 playable class, 4–5 active skills, and 3 gear slots** (Weapon, Armor, Relic/Amulet) instead of a 12-slot paper doll.
- **Cap the affix pool to 8–10 punchy stats + 3–4 build-changing Uniques** so every loot drop feels inspectable and meaningful within 2 seconds.
- **Build 1 compact hub + 1 combat zone with 3 enemy archetypes, 1 elite affix modifier, and 1 multi-phase boss** before adding acts or crafting benches.
- **Auto-compare equipped vs. hovered loot** with clear green/red delta indicators so players spend 90% of time fighting, not doing spreadsheet arithmetic.

## Common AI Prototyping Pitfalls

1. **Spreadsheet bloat with zero mechanical feel** — AI generators often spend 60% of code on 14 obscure stats (Wisdom, Spirit, Luck, Poise) that barely affect combat. *Fix:* Limit Slice 1 stats to 4–5 directly observable levers (Damage, Attack Speed, Crit Chance, Max HP, Cooldown/Resource) and make each visibly change combat feel.
2. **Loot clutter and unreadable ground drops** — Dropping 40 unstyled rectangles that overlap text labels ruins loot dopamine. *Fix:* Add color-coded rarity beams, brief drop-bounce physics, clear nameplates, and one-click auto-salvage for junk tiers.
3. **Stat-check combat with no dodging or telegraphs** — Standing still holding LMB while HP bars trade numbers feels dead. *Fix:* Give elite enemies and bosses unmistakable ground-telegraphed windups (`0.5s–0.8s`) and reward player mobility with crisp dash i-frames.
4. **Unbounded multiplicative damage overflow** — Stacking naive `% increased` multipliers causes players to one-shot bosses or hit `NaN`. *Fix:* Use a clean documented damage formula (`base * (1 + sumAdditive) * productMore`) and cap critical/cooldown breakpoints cleanly.

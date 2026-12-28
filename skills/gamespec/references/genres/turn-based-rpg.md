# Turn-Based RPG (`turn-based-rpg`)

- **Family:** RPG, Runs & Risk (`rpg-runs-risk`)
- **Roles:** `primary`, `overlay`
- **Example Games:** Persona 5, Sea of Stars, Undertale
- **Pairs Well With:** `roguelike-roguelite`, `creature-collector`, `visual-novel`, `rhythm`
- **Suggested Mini-Games:** `timing-bar-qte`, `fishing-foraging`, `crafting-forging`, `card-battler`
- **Schema:** `schemas/genres/turn-based-rpg.schema.json`

## Stage 1: Core Loop Questions

Ask these 4 questions to define the turn engine and decision tension:

1. **Turn Order Model (`turnOrderModel`)**: How are turns sequenced and manipulated?
   - `speed-stat-timeline` — Visible speed-ordered turn queue where haste, slow, or break alters order.
   - `phase-based-party-then-enemy` — Entire player party acts in chosen order, followed by the enemy phase.
   - `press-turn-weakness-extra` — Persona/SMT-style system granting bonus turns on weakness hits or crits, and punishing misses.
   - `action-point-bank-boost` — Octopath/Bravely-style banked points that let players save turns for explosive bursts.
   - `ctb-delay-manipulation` — Skills have distinct recovery delays so players actively push enemies down the turn bar.

2. **Party Structure (`partyStructure`)**: Who is the player commanding in battle?
   - `solo-protagonist` — Single richly customizable hero facing enemies alone (Undertale / solo dungeon RPG).
   - `fixed-small-party` — Tight 2–4 member fixed cast with complementary roles and combo skills.
   - `swappable-bench-party` — Active front line with mid-battle tag-in swaps from reserve members.
   - `duo-synergy-pair` — Two tightly coupled partners whose kits directly set up each other's payoffs.

3. **Tactical Hook (`tacticalHook`)**: Why shouldn't players just mash Basic Attack every turn?
   - `elemental-weakness-break` — Hitting exposed weaknesses strips shields, stuns targets, or opens massive damage windows.
   - `status-effect-combos` — Applying prime debuffs (Wet, Oil, Mark) detonates when struck by follow-up elements.
   - `stance-or-formation-rows` — Shifting stances or front/back rows trades defense for burst or changes skill targets.
   - `timed-action-commands` — Interactive timing inputs amplify attacks and parry enemy strikes (Paper Mario / Sea of Stars).
   - `spare-or-persuade-dialogue` — Non-violent interaction choices resolve conflicts by reading enemy emotional states.

4. **Resource Economy (`resourceEconomy`)**: What constrains high-power skills?
   - `mp-sp-attrition-per-dungeon` — Finite MP/SP pool stretching across multiple battles before reaching a rest point.
   - `per-battle-refreshing-ap` — Energy resets every encounter, focusing tension on intra-battle pacing.
   - `shared-party-momentum-gauge` — Whole squad shares one combo/limit bar built by basic moves and spent on big plays.
   - `cooldown-and-charge-skills` — Individual moves run on turn cooldowns or finite per-battle charges.
   - `hp-and-item-budget` — Skills cost HP or scarce consumables directly, turning every cast into a survival wager.

## Stage 2: Tuning & Feel Knobs

- **`activePartySize`** (`integer`, `1..6`, default `3`): Number of simultaneous active heroes. 2–3 is ideal for crisp Slice 1 turn cadence.
- **`enemyIntentVisibility`** (`hidden` | `target-and-type-icons` | `full-next-action-telegraph` | `timeline-order-only`, default `target-and-type-icons`): Revealing enemy intents transforms healing and guarding from blind guesses into tactical reads.
- **`encounterTrigger`** (`visible-overworld-roamers` | `curated-story-nodes` | `random-step-encounters` | `arena-wave-gauntlet`, default `visible-overworld-roamers`): Visible roamers enable preemptive ambush bonuses; curated nodes cut map overhead in Slice 1.
- **`activeTimingPrompts`** (`none` | `attack-crit-bonus` | `defend-parry-reduction` | `attack-and-defend-timed`, default `none`): Adds tactile engagement during animations—keep windows generous and readable.
- **`postBattleRecovery`** (`full-hp-mp-heal` | `hp-heals-mp-persists` | `no-auto-heal-attrition` | `camp-or-save-point-restore`, default `hp-heals-mp-persists`): Determines whether each fight is a standalone puzzle (`full-hp-mp-heal`) or part of a grueling expedition.
- **`statusStackingRule`** (`refresh-duration` | `stack-intensity-counters` | `trigger-elemental-reactions` | `exclusive-single-debuff`, default `stack-intensity-counters`): Clarifies status math before coding debuff arrays.
- **`uniqueTwist`** (`string`): Signature combat hook (e.g., "Breaking an enemy's shield steals their next queued move onto your party's hotbar").
- **`notes`** (`string`): Notes on damage formulas, UI battle camera, or combo attacks.

## Quick Presets

### Preset 1: Press-Turn Stylish Weakness Breaker (Persona-style)

```json
{
  "turnOrderModel": "press-turn-weakness-extra",
  "partyStructure": "fixed-small-party",
  "tacticalHook": "elemental-weakness-break",
  "resourceEconomy": "mp-sp-attrition-per-dungeon",
  "activePartySize": 3,
  "enemyIntentVisibility": "target-and-type-icons",
  "encounterTrigger": "visible-overworld-roamers",
  "activeTimingPrompts": "none",
  "postBattleRecovery": "no-auto-heal-attrition",
  "statusStackingRule": "refresh-duration",
  "uniqueTwist": "Downing every enemy triggers a synchronized party finisher that refunds 30% SP on kill."
}
```

### Preset 2: Tactile Timed-Command Duo (Sea of Stars-style)

```json
{
  "turnOrderModel": "speed-stat-timeline",
  "partyStructure": "duo-synergy-pair",
  "tacticalHook": "timed-action-commands",
  "resourceEconomy": "per-battle-refreshing-ap",
  "activePartySize": 2,
  "enemyIntentVisibility": "full-next-action-telegraph",
  "encounterTrigger": "curated-story-nodes",
  "activeTimingPrompts": "attack-and-defend-timed",
  "postBattleRecovery": "full-hp-mp-heal",
  "statusStackingRule": "trigger-elemental-reactions",
  "uniqueTwist": "Enemies display elemental lock icons before casting; breaking every lock cancels their special attack."
}
```

## One-Shot Guardrails

- **Ship Slice 1 as a 3-encounter battle gauntlet (1 warm-up, 1 synergy check, 1 boss)** before building a full walkable overworld or town shops.
- **Give each party member 3–4 crisp, distinct skills** (1 resource generator/basic, 1 elemental breaker, 1 buff/debuff/heal, 1 payoff finisher) rather than 20 redundant spell tiers (`Fire I / II / III`).
- **Expose the turn order timeline and discovered enemy weaknesses permanently in the battle HUD**—forcing players to memorize hidden element charts kills momentum.
- **Keep attack animations snappy (0.3s–0.6s total)** with punchy hitstop, floating damage numbers, and instant menu responsiveness.

## Common AI Prototyping Pitfalls

1. **Optimal strategy is mashing Attack + occasional Heal** — Happens when skills cost too much MP or offer weak 1.2x multipliers without tactical payoffs. *Fix:* Make `tacticalHook` decisive (e.g., weakness breaks deal 1.75x damage, stun for 1 turn, or grant bonus AP/turns).
2. **Sluggish state machine deadlocks between animations and input** — Uncoordinated `setTimeout` chains let players double-click skills or freeze turn handoffs after an enemy dies mid-combo. *Fix:* Model combat as an explicit deterministic state machine (`SELECT_ACTION -> RESOLVE_EFFECT -> CHECK_VICTORY -> ADVANCE_TURN`) with locked input during resolution.
3. **Opaque combat math and invisible status timers** — Players don't know why an enemy suddenly wiped the party or when Poison expires. *Fix:* Render exact turn-duration badges on status icons, telegraph heavy enemy moves one turn ahead, and log concise 1-line combat feed callouts.
4. **Unbalanced HP sponges** — Setting enemy HP 5x too high drags standard battles past 15 turns. *Fix:* Tune normal encounters to resolve in 3–5 rounds of sharp play and bosses in 8–12 rounds with a mid-fight phase shift.

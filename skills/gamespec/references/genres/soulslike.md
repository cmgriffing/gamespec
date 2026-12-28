# Soulslike (`soulslike`)

- **Family:** `action-movement` (Action & Movement)
- **Roles:** `primary`, `overlay`
- **Example Games:** Dark Souls, Sekiro, Nine Sols
- **Pairs Well With:** `third-person-action`, `top-down-action`, `metroidvania`, `action-rpg`
- **Suggested Mini-Games:** `crafting-forging`, `timing-bar-qte`, `haggling-shop`
- **Schema:** `schemas/genres/soulslike.schema.json`

## Stage 1: Core Loop Questions

Define resource commitment, primary survival verb, death tension, and healing budget:

1. **Stamina / Resource Model (`staminaModel`)** — What restrains greedy button mashing?
   - `strict-action-stamina`: Attacks, rolls, blocks, and sprints all draw from a shared regenerating stamina bar (Dark Souls).
   - `posture-meter-no-stamina`: Free movement and swinging, but Mistimed blocks and sustained clashes fill a breakable posture gauge (Sekiro).
   - `hybrid-stamina-and-posture`: Stamina budgets player cadence while enemy posture bars reward heavy hits and deflects (Elden Ring / Lies of P).
   - `regenerating-focus-bars`: Attacks and parries build segmented focus pips spent on burst arts or talismans (Nine Sols).
2. **Primary Defense (`defensePrimary`)** — Which defensive skill defines boss mastery?
   - `iframe-dodge-roll`: Reading swing arcs and rolling *through* weapon hitboxes during invulnerability frames.
   - `timed-deflect-parry`: Pressing guard on impact to nullify damage, spark steel, and build massive enemy stagger (Sekiro / Nine Sols).
   - `shield-guard-counter`: Absorbing blows behind a sturdy guard and punishing recovery windows with guard counters.
   - `dodge-and-deflect-equal`: Red/perilous sweeps demand dodging while standard flurries reward crisp deflect rhythms.
3. **Death Stake (`deathStake`)** — What risk hangs over pushing one room farther instead of banking at a shrine?
   - `single-corpse-run-currency`: Unspent currency drops at your death site; dying again before reclaiming it wipes the dropped pool.
   - `partial-currency-loss`: Immediate percentage cut on death with no corpse-run chore.
   - `escalating-curse-max-hp`: Repeated deaths chip away max HP until cured by an item or boss victory.
   - `checkpoint-reset-keep-currency`: Pure boss-learning friction without losing earned upgrade currency.
4. **Healing Flask Charges (`healingFlaskCharges`)** — How many refillable healing sips (`1–15`, default `5`) does the player start with?
   - `3–5` charges create crisp boss-fight attrition without making early exploration oppressive; remember drinking itself takes vulnerable animation frames!

## Stage 2: Tuning & Feel Knobs

Soulslike combat lives or dies on millisecond-level timing discipline and readable animations:

- **`parryWindowMs`** (`40–400`, default `140`): Generous deflect games (Sekiro / Nine Sols) use `130–200ms` active windows with crisp audio/spark feedback; harsh shield parries use `80–110ms` plus startup delay.
- **`dodgeIFramesMs`** (`80–500`, default `220`): Standard mid-roll sits around `200–250ms` (12–15 frames at 60fps), followed by deliberate recovery frames that punish panic-rolling.
- **`poiseStaggerModel`** (`hidden-poise-threshold`, `visible-posture-bar`, `hyper-armor-heavy-attacks`, `single-hit-stagger`, default `visible-posture-bar`): Showing a visible posture/stagger meter makes aggressive play feel instantly legible in prototypes.
- **`inputQueueWindowMs`** (`0–400`, default `180`): Stores the player's next press during the tail end of an animation so deliberate combat feels rock-solid without double-rolling accidentally (`150–220ms` is the sweet spot; `>300ms` causes dreaded "queued death rolls").
- **`checkpointWorldReset`** (`respawn-regular-enemies`, `respawn-all-except-bosses`, `persistent-cleared-zones`, default `respawn-all-except-bosses`): Resting refills flasks at the cost of resetting the gauntlet.
- **`shortcutLoopPhilosophy`** (`one-way-gates-to-hub`, `frequent-boss-stakes`, `linear-gauntlet-bonfires`, default `one-way-gates-to-hub`): Keeps retry cycles brisk (`< 10s` back to the boss fog gate).
- **`uniqueTwist` / `notes`**: Document standout hooks (e.g., attaching explosive talismans after deflects, timed blade-heat vents, or parry-stolen enemy weapons).

## Quick Presets

### Deflect-Driven Boss Duel (Sekiro / Nine Sols-style)

```json
{
  "staminaModel": "posture-meter-no-stamina",
  "defensePrimary": "timed-deflect-parry",
  "deathStake": "partial-currency-loss",
  "healingFlaskCharges": 4,
  "parryWindowMs": 160,
  "dodgeIFramesMs": 180,
  "poiseStaggerModel": "visible-posture-bar",
  "inputQueueWindowMs": 160,
  "checkpointWorldReset": "respawn-all-except-bosses",
  "shortcutLoopPhilosophy": "frequent-boss-stakes",
  "uniqueTwist": "Perfect deflects charge Qi pips used to slap delayed explosive talismans onto staggered enemies."
}
```

### Classic Stamina & Corpse-Run Gauntlet (Dark Souls-style)

```json
{
  "staminaModel": "strict-action-stamina",
  "defensePrimary": "iframe-dodge-roll",
  "deathStake": "single-corpse-run-currency",
  "healingFlaskCharges": 5,
  "parryWindowMs": 110,
  "dodgeIFramesMs": 230,
  "poiseStaggerModel": "hidden-poise-threshold",
  "inputQueueWindowMs": 190,
  "checkpointWorldReset": "respawn-all-except-bosses",
  "shortcutLoopPhilosophy": "one-way-gates-to-hub",
  "uniqueTwist": "Light attacks recover a sliver of freshly lost red health if landed within 1.5 seconds of taking a hit."
}
```

## One-Shot Guardrails

- **Encounter Scope:** Build **1 Shrine Checkpoint** -> **2 patrolling trash-mob encounters** guarding a **one-way shortcut gate** -> **1 multi-pattern Duel Boss** (with 4 telegraphed moves + a subtle Phase 2 tempo shift at 50% HP).
- **Animation State Machine:** Strictly divide every player and boss move into explicit `WINDUP -> ACTIVE -> RECOVERY` phases with crisp visual posture cues—never blend attack states arbitrarily.
- **Flask & Death Loop:** Implement working refillable flasks (with a `650ms` vulnerable drink pause) and a visible glowing corpse-soul drop on the floor so the full tension loop is playable in under 3 minutes.
- **Boss Clarity:** Give the Slice 1 boss a clear bottom-screen health + posture bar and distinct audio/color cues separating standard deflectable attacks from red perilous unblockables.

## Common AI Prototyping Pitfalls

1. **Instant Unreadable Enemy Swings:** Enemy attacks transitioning directly into damage frames leave players guessing instead of learning rhythms. *Fix:* Give every enemy strike a distinct `450–900ms` readable windup pose (held slightly before release for delayed swings) and clear sound/glint cue right before active frames.
2. **Oversized Input Queue Causing Phantom Rolls:** Buffering inputs for `400ms+` makes a late roll press execute *after* getting hit, walking the player straight into the next combo hit. *Fix:* Cap `inputQueueWindowMs` at `150–200ms` and clear the pending input buffer whenever the player enters hit-stun!
3. **Stamina Deadlock / Zero Regeneration Delay:** Allowing instant stamina regeneration mid-combo removes resource tension, while locking stamina forever on negative balance stalls fights. *Fix:* Enforce a `550–750ms` regeneration pause after stamina expenditure, allow the last swing to dip slightly negative as an exhaust penalty, and slow stamina regen while holding block.
4. **Dodge-Roll Triggering on Button Release vs. Press Confusion:** Mapping Sprint and Roll to the same key delays roll startup until key-up, feeling sluggish if the threshold is too loose. *Fix:* In Slice 1 prototypes, bind Roll/Dodge on key-down to its own dedicated button (or keep tap-vs-hold threshold tight at `<= 160ms`).
5. **Boss Input-Reading Spam:** Triggering an instant boss lunge on frame 1 of drinking a flask feels blatantly artificial. *Fix:* Give boss AI human-like reaction cooldowns (`300–450ms`) and obey its own recovery frames before responding to player heals.

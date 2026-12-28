# Fighting (`fighting`)

- **Family:** `action-movement` (Action & Movement)
- **Roles:** `primary`, `mini-game`
- **Example Games:** Street Fighter 6, Guilty Gear Strive, Divekick
- **Pairs Well With:** `rhythm`, `roguelike-roguelite`, `card-battler`
- **Suggested Mini-Games:** `timing-bar-qte`, `party-microgames`, `rhythm`
- **Schema:** `schemas/genres/fighting.schema.json`

## Stage 1: Core Loop Questions

Lock the neutral spacing archetype, command execution floor, blocking RPS, and meter economy:

1. **Subgenre Style (`subgenreStyle`)** — Which 1v1 fighting school defines spacing and victory?
   - `traditional-2d-footsies`: Grounded poke spacing, whiff punishes, anti-airs, and tight frame traps (Street Fighter 6).
   - `anime-airdasher`: High-speed air dashes, chain normals, wall-breaks, and explosive pressure (Guilty Gear Strive).
   - `platform-ringout`: Percentage-based knockback scaling across multi-platform arenas ending in blast-zone KOs.
   - `one-hit-minimalist`: Instant-kill single-touch tension stripping combat down to pure spacing and mind-games (Divekick / Bushido Blade / Nidhogg).
2. **Command Execution Model (`commandExecutionModel`)** — How do players trigger specials and supers?
   - `classic-motion-inputs`: Quarter-circle (`236`) and dragon-punch (`623`) motions rewarding execution mastery.
   - `directional-simple-specials`: Direction + single Special button for immediate accessibility and rapid mind-games (Granblue / Smash / 2XKO).
   - `hybrid-modern-and-classic`: Both simplified specials and full motion commands available with balanced trade-offs (Street Fighter 6).
   - `two-button-micro`: Ultra-minimal 2-action combat where timing and elevation determine every outcome (Divekick).
3. **Blocking Model (`blockingModel`)** — How does defense complete the strike/throw/block triangle?
   - `hold-back-high-low`: Hold away from opponent to block standing/overhead; crouch-back to block lows; weak to throws.
   - `dedicated-guard-button`: Explicit guard button eliminates ambiguous cross-up blocking while allowing crisp dodge/roll options.
   - `parry-and-clash-only`: No passive safe block—defense requires active timed parries or clashing strikes.
   - `directional-shield-decay`: Bubble shield shrinks under pressure and shatters into stun if held too long.
4. **Meter Economy (`meterEconomy`)** — What resource fuels big swings and defensive escapes?
   - `build-super-bars`: Attacking and blocking fill 1–3 stock bars spent on EX specials and Supers.
   - `regenerating-drive-gauge`: Full starting gauge lets players spend aggressively early, risking temporary burnout if emptied (Street Fighter 6).
   - `burst-and-tension`: Forward aggression builds Tension while a separate Burst meter offers a one-time combo breaker (Guilty Gear).
   - `no-meter-pure-neutral`: Zero gauges—every interaction hinges purely on spacing and reads.

## Stage 2: Tuning & Feel Knobs

Anchor frame-data discipline, combo ceilings, and comeback excitement:

- **`roundsToWin`** (`1–5`, default `2`): Best-of-3 (`roundsToWin: 2`) lets players adapt to habits across rounds; use `3–5` for ultra-fast one-hit fighters.
- **`roundTimerSeconds`** (`15–180`, default `99`): Prevents indefinite retreating once one fighter takes a life lead.
- **`cancelSystem`** (`links-and-special-cancel`, `gatling-chain-combos`, `roman-cancel-meter-break`, `target-combos-only`, default `gatling-chain-combos`): `gatling-chain-combos` (`Light -> Medium -> Heavy -> Special`) feel dramatically more responsive in prototypes than strict 1–3 frame links.
- **`comboScalingCurve`** (`steep-anti-touch-of-death`, `moderate-arcade-scaling`, `minimal-high-lethality`, default `moderate-arcade-scaling`): Drops subsequent combo hit damage (e.g., 100% -> 85% -> 70% -> 55% floor 20%) and adds juggle gravity so combos feel rewarding without ending rounds off one stray jab.
- **`throwTechWindowFrames`** (`0–20`, default `7`): At 60fps, `7–10` frames (`115–165ms`) lets attentive defenders react/anticipate throws cleanly.
- **`comebackMechanic`** (`none`, `low-hp-damage-boost`, `desperation-super-unlock`, `round-carry-overdrive`, default `desperation-super-unlock`): Adds clutch late-round tension without invalidating early neutral wins.
- **`uniqueTwist` / `notes`**: Document standout mechanics (e.g., mid-match weapon disarming, shared tug-of-war meter, or beat-synced counter hits).

## Quick Presets

### Grounded Footsies & Drive Clash (Street Fighter 6-style)

```json
{
  "subgenreStyle": "traditional-2d-footsies",
  "commandExecutionModel": "directional-simple-specials",
  "blockingModel": "hold-back-high-low",
  "meterEconomy": "regenerating-drive-gauge",
  "roundsToWin": 2,
  "roundTimerSeconds": 99,
  "cancelSystem": "links-and-special-cancel",
  "comboScalingCurve": "moderate-arcade-scaling",
  "throwTechWindowFrames": 8,
  "comebackMechanic": "desperation-super-unlock",
  "uniqueTwist": "Spending Drive triggers an armored parry-rush that shatters opponent guard if they burn out their own gauge."
}
```

### Minimalist One-Hit Spacing Duel (Divekick-style)

```json
{
  "subgenreStyle": "one-hit-minimalist",
  "commandExecutionModel": "two-button-micro",
  "blockingModel": "parry-and-clash-only",
  "meterEconomy": "no-meter-pure-neutral",
  "roundsToWin": 5,
  "roundTimerSeconds": 25,
  "cancelSystem": "target-combos-only",
  "comboScalingCurve": "minimal-high-lethality",
  "throwTechWindowFrames": 0,
  "comebackMechanic": "none",
  "uniqueTwist": "Two buttons control jump-back and angled dive-strike; connecting a head-height hit triggers brief stun carryover into the next instant round."
}
```

## One-Shot Guardrails

- **Roster Scope:** Build **1 mirror-match character** (or **2 distinct archetypes**: balanced shoto vs. fast rushdown) with **6 crisp moves max**: Fast Light, Long-Reach Medium/Poke, Heavy Launcher/Sweep, Anti-Air, 1 Special (fireball or dash-strike), and Universal Throw.
- **Deterministic Frame Table:** Author moves explicitly in **integer 60Hz ticks** (`startup`, `active`, `recovery`, `hitstun`, `blockstun`, `pushback`, `damage`) rather than ad-hoc timers so frame advantage (`onHit`, `onBlock`) is real and inspectable.
- **Sparring Opponent:** Include both **Local 2P** AND a clean **readable AI sparring bot** (spaced pokes, occasional jump-ins, block-and-punish behavior) plus an optional live hitbox/hurtbox debug overlay toggle (`H` key).
- **Match Polish:** Round banner ("ROUND 1 — FIGHT!"), symmetrical top HP/meter bars, heavy hitstop (`6–12` frames on Counter Hit), distinct block spark vs. hit spark, and instant rematch.

## Common AI Prototyping Pitfalls

1. **Variable-Timestep Frame Data Drift:** Computing startup/hitstun in raw floating-point `dt` breaks combo links and makes block advantage unpredictable across monitors. *Fix:* Step fighting game logic strictly in discrete `1/60s` integer frame ticks (`frame++`), driving every move state machine from frame counters.
2. **Missing Pushbox Separation & Corner Pushback:** Without distinct body pushboxes separate from hurtboxes, fighters walk right through each other, and attacking a cornered opponent pushes the attacker backwards cleanly only if corner pushback transfers! *Fix:* Separate `pushbox` (body collision), `hurtbox` (vulnerable zones), and `hitbox` (active strike boxes), and transfer cornered pushback onto the attacker on grounded hits.
3. **Broken Facing Flip Mid-Jump:** Flipping facing direction instantaneously while overlapping in mid-air causes erratic cross-up jitter. *Fix:* Update auto-facing only when grounded and in idle/walk/crouch states (never mid-attack or mid-jump).
4. **Infinite Stun-Lock Jab Spam:** Setting `hitstun > startup + recovery` without pushback lets a player mash Light endlessly for an instant kill. *Fix:* Apply horizontal pushback on every hit/block so 2–3 lights push the defender cleanly out of jab range, forcing a deliberate special cancel or neutral reset.
5. **Input-Reading Psychic AI Bot:** An AI that checks player attack state on frame 1 and blocks 100% of attacks feels impossible and unfun. *Fix:* Give the sparring AI a `14–20` frame simulated reaction delay, probabilistic spacing intentions, and deliberate whiffable pokes so players can actually practice footsies.

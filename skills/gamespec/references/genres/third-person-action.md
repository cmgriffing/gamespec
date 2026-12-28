# Third-Person Action (`third-person-action`)

- **Family:** `action-movement` (Action & Movement)
- **Roles:** `primary`
- **Example Games:** Risk of Rain 2, Hi-Fi RUSH, Sifu
- **Pairs Well With:** `soulslike`, `roguelike-roguelite`, `rhythm`, `action-rpg`
- **Suggested Mini-Games:** `timing-bar-qte`, `crafting-forging`, `fishing-foraging`, `lockpicking-hacking`
- **Schema:** `schemas/genres/third-person-action.schema.json`

## Stage 1: Core Loop Questions

Establish combat archetype, targeting model, defensive payoff, and combo structure:

1. **Combat Style (`combatStyle`)** — What is the signature fantasy of the 3D action loop?
   - `stylish-melee-combos`: Flashy multi-hit launchers, aerial juggles, and expressive attack strings (Hi-Fi RUSH / Devil May Cry).
   - `martial-dueling-posture`: Crisp close-quarters strike/parry/avoid choreography against encircling martial foes (Sifu).
   - `ranged-ability-kiting`: Agile 3D dodging, vertical jumps, and cooldown skill rotations against escalating hordes (Risk of Rain 2).
   - `melee-ranged-hybrid`: Fluid close-range slashes woven seamlessly with ranged pressure tools and gap-closers.
2. **Targeting Model (`targetingModel`)** — How do attacks orient toward enemies in 3D space?
   - `soft-directional-assist`: Free movement with automatic attack magnetic snap toward the stick/WASD direction (Batman / Sifu).
   - `hard-lock-on-toggle`: Dedicated button tethers camera and strafe footwork around one chosen rival.
   - `free-reticle-aim`: Over-the-shoulder aiming reticle controlling projectiles and directional lunges (Risk of Rain 2).
   - `lock-on-plus-free-reticle`: Melee lock-on combined with free manual aiming for ranged skills.
3. **Defensive Core (`defensiveCore`)** — How does defense flip momentum back to the player?
   - `perfect-dodge-slowmo`: Evading right before impact triggers brief bullet-time slow-mo and counter bonus (Bayonetta / Nier).
   - `directional-parry-avoid`: Timed parries or directional weaves build enemy structure/posture damage (Sifu).
   - `mobility-vertical-kiting`: Sprints, jump-jets, and spatial elevation evade attacks without relying on static blocks (Risk of Rain 2).
   - `guard-and-counter`: Reliable block stance rewarding timed counter-strikes on heavy windups.
4. **Combo Structure (`comboStructure`)** — How do inputs chain together?
   - `light-heavy-dial-a-combo`: Branching 3–4 hit Light/Heavy strings (`L-L-H`, `L-H-H`) with distinct crowd-control finishers.
   - `freeform-cancel-juggle`: Launchers, air chases, weapon switches, and jump-cancels chained organically.
   - `ability-cooldown-rotation`: 4 distinct character skills (primary, secondary, utility, special) cycling on cooldowns.
   - `rhythm-timed-chains`: Strikes landing on musical beats gain extra hitstop, range, and combo finishers (Hi-Fi RUSH).

## Stage 2: Tuning & Feel Knobs

Dial in 3D spatial forgiveness, cancel responsiveness, and fair crowd fighting:

- **`dodgeIFramesMs`** (`0–500`, default `200`): Generous `180–240ms` i-frames make 3D spatial timing readable even with perspective distortion.
- **`cancelWindowRule`** (`anytime-dodge-cancel`, `hit-confirm-cancel-only`, `recovery-frame-cancel`, `locked-commitment`, default `anytime-dodge-cancel`): `anytime-dodge-cancel` gives hyper-responsive spectacle action feel; `recovery-frame-cancel` raises martial discipline.
- **`offscreenAttackCue`** (`screen-edge-chevron`, `audio-warning-sting`, `ai-attack-token-queue`, `chevron-and-token-queue`, default `chevron-and-token-queue`): Crucial fairness layer in 3D brawlers so enemies behind the player never land silent sucker punches.
- **`styleRankFeedback`** (`boolean`, default `false`): Live D-to-S grade meter encouraging move variety and hitless flow.
- **`staggerFinisherSystem`** (`none`, `posture-break-takedown`, `low-hp-execution`, `aerial-launcher-chase`, default `posture-break-takedown`): Creates high-impact pacing beats and brief invulnerability breather frames during chaotic fights.
- **`hitMagnetLungeMeters`** (`0–8`, default `2.5`): Subtle magnetic forward lunge (`1.8–3.0m`) solves the notorious 3D melee problem of awkwardly swinging inches short of an enemy.
- **`uniqueTwist` / `notes`**: Document standout hooks (e.g., beat-synced world animations, aging-on-revive progression, or environment kicks/throws).

## Quick Presets

### Martial Posture Brawler (Sifu-style)

```json
{
  "combatStyle": "martial-dueling-posture",
  "targetingModel": "soft-directional-assist",
  "defensiveCore": "directional-parry-avoid",
  "comboStructure": "light-heavy-dial-a-combo",
  "dodgeIFramesMs": 180,
  "cancelWindowRule": "recovery-frame-cancel",
  "offscreenAttackCue": "chevron-and-token-queue",
  "styleRankFeedback": false,
  "staggerFinisherSystem": "posture-break-takedown",
  "hitMagnetLungeMeters": 2.8,
  "uniqueTwist": "Every guard-broken takedown restores health and lets you kick the defeated rival into surrounding foes to break their stance."
}
```

### Vertical Ranged-Kiting Action (Risk of Rain 2-style)

```json
{
  "combatStyle": "ranged-ability-kiting",
  "targetingModel": "free-reticle-aim",
  "defensiveCore": "mobility-vertical-kiting",
  "comboStructure": "ability-cooldown-rotation",
  "dodgeIFramesMs": 220,
  "cancelWindowRule": "anytime-dodge-cancel",
  "offscreenAttackCue": "screen-edge-chevron",
  "styleRankFeedback": false,
  "staggerFinisherSystem": "none",
  "hitMagnetLungeMeters": 0,
  "uniqueTwist": "Every enemy kill speeds up a visible difficulty clock while dropping stackable proc-chain items that trigger off each other."
}
```

## One-Shot Guardrails

- **Encounter Scope:** Build **1 open courtyard arena** (35m x 35m) with low waist-high obstacles/stairs and **3 sequential waves** culminating in **1 armored mini-boss**.
- **Moveset Cap:** Ship **1 crisp 3-hit Light combo**, **1 Heavy posture-break/launcher**, **1 Defensive verb** (dodge or parry), and **1 Stagger Finisher** (or 4 clean cooldown skills for ranged kiting).
- **Enemy Cap:** Author **2 contrast roles** (agile flanker + slow armored bruiser) governed by a shared AI attack token coordinator (max 1–2 simultaneous attackers).
- **Visual Readability:** Express combo swings with bold sweeping ribbon trails, crisp hitstop (`45–70ms`), enemy white flash frames, and obvious floating posture/HP bars.

## Common AI Prototyping Pitfalls

1. **Whiffing Melee Attacks in 3D Depth:** Without forward lunge magnetism, players constantly swing slightly too far away or 15 degrees off-axis and miss. *Fix:* Within `hitMagnetLungeMeters`, smoothly orient and lunge the attacker toward the best candidate enemy along the input vector on attack startup.
2. **Simultaneous Dogpiling From Behind:** Four enemies swinging at overlapping offsets from outside the camera frustum feels broken. *Fix:* Implement an explicit AI Attack Token Manager (e.g., max 2 active attack tokens) and draw glowing screen-edge warning chevrons for any offscreen attacker winding up.
3. **Hitbox Active for Whole Animation (Multi-Hit Bug):** Leaving a sword collider enabled for 12 frames hits the same enemy 12 times in one swing. *Fix:* Store a `hitEntitiesThisSwing` `Set` cleared at swing start, and constrain active hitbox frames strictly to the impact arc (not windup or recovery).
4. **Root Motion Fighting Collision Walls:** Baked forward lunge translations can push characters right through arena walls or off ledges. *Fix:* Drive attack lunges as velocity impulses through the same swept character controller used for standard running.
5. **Unreadable Attack Phases on Geometric Primitives:** Box/capsule enemies lack human martial silhouettes, making parry timing guesswork. *Fix:* Exaggerate anticipation poses—pull the enemy backward, squash/scale up, tint weapon limb bright amber/crimson with a clear ring pulse before snapping forward into active frames.

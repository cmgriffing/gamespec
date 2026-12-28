# Stealth (`stealth`)

- **Family:** `action-movement` (Action & Movement)
- **Roles:** `primary`, `overlay`, `mini-game`
- **Example Games:** Mark of the Ninja, Invisible, Inc., Dishonored
- **Pairs Well With:** `top-down-action`, `turn-based-tactics`, `survival-horror`, `extraction`
- **Suggested Mini-Games:** `lockpicking-hacking`, `inspection-paperwork`, `inventory-packing`, `timing-bar-qte`
- **Schema:** `schemas/genres/stealth.schema.json`

## Stage 1: Core Loop Questions

Lock sensory detection rules, alert escalation consequences, player lethality, and stealth clarity:

1. **Detection Model (`detectionModel`)** — How do guards perceive the player?
   - `vision-cones-and-sound`: Crisp directional sight cones paired with discrete noise rings from running, doors, or lures (Mark of the Ninja / Metal Gear).
   - `light-shadow-visibility-meter`: Continuous stealth light-gem determining detection distance in lit vs. shadowed zones (Thief / Splinter Cell).
   - `binary-line-of-sight`: Clean deterministic spotted/unspotted geometry ideal for tight tactical puzzles.
   - `grid-overwatch-tiles`: Highlighted danger tiles monitored by guards and cameras in discrete turns or steps (Invisible, Inc.).
2. **Alert Escalation (`alertEscalation`)** — What happens when a guard catches sight of you or hears a sound?
   - `suspicious-search-combat`: Classic 3-tier FSM (`Unaware -> Suspicious Investigate -> Full Combat Chase -> Search Decay`) letting players slip back into shadows.
   - `instant-fail-on-spot`: Immediate capture/restart upon full detection for crisp puzzle-stealth rooms.
   - `alarm-lockdown-reinforcements`: Alerted guards sprint to wall switches, summoning heavier patrols or locking exits.
   - `escalation-heat-clock`: Every alarm tick permanently raises facility security tier across the mission (Invisible, Inc.).
3. **Engagement Ethos (`engagementEthos`)** — How should the player resolve guards blocking the route?
   - `pure-ghost-nonlethal`: Bypass patrols untouched using shadow timing, vents, and lures; direct combat is lethal to the player.
   - `predator-silent-takedowns`: Stalk isolated guards from behind or above, hide bodies, and pick rooms apart methodically (Mark of the Ninja).
   - `improvised-combat-fallback`: Stealth grants huge ambush advantage, while blown cover erupts into tense, survivable skirmishes (Dishonored).
   - `gadget-disruption-sandbox`: Manipulate cameras, fuses, darts, and traps to turn the facility against its guards.
4. **Information Clarity (`informationClarity`)** — How visibly should the simulation communicate stealth rules?
   - `explicit-cones-and-noise-rings`: Drawn translucent sight cones, pulsing circular noise ripples, and crisp `?`/`!` guard gauges (Mark of the Ninja gold standard!).
   - `diegetic-world-tells`: Flashlight beams, guard posture shifts, and footsteps without UI overlays.
   - `tactical-xray-vision-toggle`: On-demand pulse revealing guard patrol arrows and sightlines through walls.
   - `minimal-high-tension`: Bare clues emphasizing dread and audio listening (pair with `survival-horror`).

## Stage 2: Tuning & Feel Knobs

Stealth feels brilliant when rules are readable, guards behave predictably, and near-misses create adrenaline rather than cheap fails:

- **`detectionFillMs`** (`150–3000`, default `750`): Suspicion ramp time before flipping to full alert. Giving `600–950ms` of filling awareness gauge lets players dive back behind a pillar in thrilling split-second escapes.
- **`searchDecaySeconds`** (`3–60`, default `12`): How long alerted guards sweep the player's last-known position (`LKP`) before shrugging and resuming patrol. Keep short (`8–15s`) in prototypes so waiting in a locker never drags.
- **`distractionTools`** (`throwable-noise-lure`, `light-extinguisher`, `hackable-camera-turret`, `decoy-hologram`, `smoke-screen`, default `["throwable-noise-lure", "light-extinguisher"]`): Gives players proactive control instead of passively waiting for patrol timers.
- **`hidingMechanics`** (`dark-shadow-zones`, `lockers-vents-cover`, `tall-grass-foliage`, `disguise-blending`, default `["dark-shadow-zones", "lockers-vents-cover"]`): Clear binary concealment cues eliminate "am I actually hidden?!" ambiguity.
- **`bodyDiscoveryEnabled`** (`boolean`, default `true`): Creates a rewarding secondary loop of dragging or hiding neutralized guards before their patrol partner walks past.
- **`soundPropagationModel`** (`discrete-radius-rings`, `wall-occluded-raycast`, `surface-material-modifiers`, default `discrete-radius-rings`): `discrete-radius-rings` drawn visually on screen makes sound stealth 100% transparent.
- **`uniqueTwist` / `notes`**: Document standout hooks (e.g., blinking between shadows, rewinding guard patrols 5 seconds, or shadow-cloning decoys).

## Quick Presets

### Crisp Information-Forward Predator (Mark of the Ninja-style)

```json
{
  "detectionModel": "vision-cones-and-sound",
  "alertEscalation": "suspicious-search-combat",
  "engagementEthos": "predator-silent-takedowns",
  "informationClarity": "explicit-cones-and-noise-rings",
  "detectionFillMs": 700,
  "searchDecaySeconds": 10,
  "distractionTools": ["throwable-noise-lure", "light-extinguisher", "smoke-screen"],
  "hidingMechanics": ["dark-shadow-zones", "lockers-vents-cover"],
  "bodyDiscoveryEnabled": true,
  "soundPropagationModel": "discrete-radius-rings",
  "uniqueTwist": "Every noise draws a literal expanding acoustic ring; hitting a light switch plunges guards into narrow flashlight beams only."
}
```

### High-Stakes Tactical Infiltration (Invisible, Inc.-style)

```json
{
  "detectionModel": "grid-overwatch-tiles",
  "alertEscalation": "escalation-heat-clock",
  "engagementEthos": "gadget-disruption-sandbox",
  "informationClarity": "explicit-cones-and-noise-rings",
  "detectionFillMs": 300,
  "searchDecaySeconds": 8,
  "distractionTools": ["hackable-camera-turret", "decoy-hologram"],
  "hidingMechanics": ["lockers-vents-cover"],
  "bodyDiscoveryEnabled": true,
  "soundPropagationModel": "wall-occluded-raycast",
  "uniqueTwist": "Hacking cameras drains shared power cells while each passing turn permanently ticks up facility alarm escalation."
}
```

## One-Shot Guardrails

- **Map Scope:** Build **1 compact compound floorplan** (~4 interconnected rooms with 2 flanking routes/vents), **3–4 patrolling guards**, **1 sweeping security camera**, and **1 steal-and-extract vault objective**.
- **Gadget Cap:** Include **1 proactive distraction** (throwable coin/pebble creating a visible noise ring) plus **1 concealment verb** (shadow alcove or crouch-cover) and optional silent backstab/takedown.
- **State Legibility:** Render every guard's exact state (`PATROL`, `INVESTIGATE ?`, `ALERT !`, `SEARCH`) visibly above their head alongside a subtle ghost outline showing the player's **Last Known Position (LKP)** during pursuit!
- **Fast Recovery:** Ensure players can break line-of-sight cleanly or restart the room in one keypress (`R`) with zero menu friction.

## Common AI Prototyping Pitfalls

1. **Vision Cones Ignoring Walls (X-Ray Guards):** Testing only distance and cone angle lets guards spot players right through solid brick walls. *Fix:* Pair every cone check with a 2D raycast/segment intersection against wall geometry, AND clip the rendered vision cone polygon against those same walls so visuals and logic match 100%.
2. **Omniscient Psychic Pursuit:** Having guards steer straight toward the player's live coordinates even after the player ducks around a corner ruins stealth escapes. *Fix:* Strictly decouple `playerPos` from `guard.lastKnownPos`—update `lastKnownPos` *only* while LOS is active, and make guards search around `lastKnownPos` once LOS breaks!
3. **Ambiguous Stealth State ("Wait, Am I Hidden?"):** Players feel cheated when they think they're in shadow or crouched behind cover yet get spotted instantly. *Fix:* Give unmistakable player-body feedback (e.g., silhouette shifts cool blue/translucent + subtle icon when hidden, and distinct crouch vs. sprint noise ring previews).
4. **Binary Zero-Grace Instant Spotting:** Flipping from unaware to full alarm on 1 frame of pixel overlap creates miserable trial-and-error. *Fix:* Ramp a visible suspicion arc over `detectionFillMs` (`600–900ms`, scaled faster at close range) with rising audio pitch before triggering full alert.
5. **Endless Waiting on Slow Patrol Loops:** Long 30-second guard walks trap players staring at empty hallways. *Fix:* Keep patrol legs brisk (4–7 seconds per loop), give guards short rhythmic pauses with readable facing turns, and always provide a noise lure so the player controls the tempo.

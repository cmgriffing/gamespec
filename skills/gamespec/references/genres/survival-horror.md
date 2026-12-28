# Survival Horror (`survival-horror`)

- **Family:** Narrative & Atmosphere (`narrative-atmosphere`)
- **Roles:** `primary`, `overlay`
- **Example Games:** Signalis, Darkwood, Resident Evil 2
- **Pairs Well With:** `stealth`, `extraction`, `inventory-packing`, `dungeon-crawler`
- **Suggested Mini-Games:** `lockpicking-hacking`, `inventory-packing`, `spatial-escape-puzzle`, `timing-bar-qte`
- **Schema:** `schemas/genres/survival-horror.schema.json`

## Stage 1: Core Loop Questions

Ask these 5 questions to lock down the vulnerability, scarcity, and dread architecture:

1. **Scarcity Axis (`scarcityAxis`)**: Which depleting resource creates relentless anxious trade-offs?
   - `ammo-and-healing-supplies` — Classic Resident Evil / Signalis dilemma: spend precious bullets to clear a hall or dodge past?
   - `battery-and-light-fuel` — Darkness threatens whenever your flashlight, flare, or generator fuel runs dry.
   - `inventory-space-and-keys` — Tiny carrying capacity forces leaving ammo behind just to haul a puzzle key.
   - `sanity-and-calm-resources` — Exposure to darkness or horrors degrades perception and steadiness unless managed.
   - `multi-resource-survival` — Interlocking shortages across light, healing, barricades, and ammo (Darkwood style).

2. **Threat Behavior (`threatBehavior`)**: How does the primary monster sustain tension?
   - `patrolling-territorial` — Enemies guard fixed corridors or revive after a delay unless permanently neutralized.
   - `relentless-stalker-pursuer` — Unkillable hunter (Mr. X / Alien) patrolling interconnected wings and reacting to disturbances.
   - `sound-and-light-reactive` — Blind or sensitive predators triggered by sprinting, broken glass, or shining beams directly at them.
   - `ambush-and-mimic` — Still corpses, shadows, or props that suddenly animate when approached carelessly.
   - `escalating-director-haunting` — Dynamic AI director alternates dread buildup with brief relief troughs based on player stress.

3. **Visibility Constraint (`visibilityConstraint`)**: What limits the player's perception of danger?
   - `narrow-flashlight-cone` — Tight directional cone leaving flanks and back-corridors pitch black (Darkwood style).
   - `dynamic-line-of-sight-shadows` — 2D/3D raycasted wall shadows hiding everything around corners until you peek.
   - `heavy-fog-short-draw` — Silent Hill-style oppressive haze where silhouettes emerge only a few meters ahead.
   - `flickering-environmental-lights` — Strobe hallways, power outages, and localized safe lamps creating pools of light.
   - `fixed-angle-blind-corners` — Classic deliberate framing where enemies are heard just outside the current room view.

4. **Save Mechanism (`saveMechanism`)**: How are save stakes structured?
   - `safe-room-limited-tokens` — Classic ink-ribbon / tape tension requiring you to decide when progress is worth spending a save token.
   - `safe-room-unlimited-manual` — Signalis-style calm save terminals anchored inside rare sanctuary rooms.
   - `chapter-or-objective-checkpoints` — Auto-saves only after completing tense puzzle legs or unlocking shortcuts.
   - `single-slot-ironman-autosave` — Persistent consequence where mistakes and spent bullets cannot be casually undone.

5. **Combat Viability (`combatViability`)**: How effective is fighting back?
   - `defenseless-hide-and-flee` — Zero lethal weapons; survival depends entirely on stealth, route knowledge, and distraction.
   - `stun-and-escape-tools-only` — Flares, tasers, or doors briefly stagger pursuers to buy escape space.
   - `clumsy-scarce-lethal-combat` — Slow aim settle, deliberate recoil, and scarce bullets make every shot count.
   - `tactical-weakpoint-dismemberment` — Precision limb/core shots disable threat mobility rather than raw DPS spraying.

## Stage 2: Tuning & Feel Knobs

- **`inventorySlots`** (`integer`, `2..24`, default `6`): Tight slots (like Signalis's infamous 6 slots) turn every puzzle key, flashlight, weapon, and bandage into an agonizing inventory puzzle.
- **`safeRoomCadence`** (`none` | `central-hub-storage-room` | `sparse-wing-save-rooms` | `portable-temporary-ward`, default `central-hub-storage-room`): Safe rooms provide the essential tension-and-release trough that keeps horror scary rather than exhausting.
- **`enemyLethalityHits`** (`integer`, `1..6`, default `2`): Two to three hits to kill preserves palpable dread while leaving room for panicked limping escapes.
- **`stealthHidingSpots`** (`boolean`, default `true`): Lockers, under-desk alcoves, or dark shadows give players agency when out of ammo.
- **`backtrackingKeyLoop`** (`linear-gauntlet` | `interconnected-puzzle-mansion` | `hub-spokes-with-shortcuts` | `open-night-shelter-defense`, default `interconnected-puzzle-mansion`): Interconnected loops let players memorize safe routes—then dread when a previously quiet hallway changes.
- **`tensionAudioVisualCue`** (`diegetic-radio-static` | `heartbeat-and-vignette` | `environmental-footsteps-only` | `sanity-hallucination-distortion`, default `diegetic-radio-static`): Proximity static or spatialized footsteps create far more dread than jump-scare PNGs.
- **`uniqueTwist`** (`string`): Signature horror rule (e.g., "Your handheld radio warns of enemies via static, but tuning into their exact frequency temporarily blinds them while draining battery").
- **`notes`** (`string`): Notes on lighting shaders, door transition beats, or audio occlusion.

## Quick Presets

### Preset 1: Retro Tight-Inventory Corridor Horror (Signalis / RE2-style)

```json
{
  "scarcityAxis": "inventory-space-and-keys",
  "threatBehavior": "patrolling-territorial",
  "visibilityConstraint": "dynamic-line-of-sight-shadows",
  "saveMechanism": "safe-room-unlimited-manual",
  "combatViability": "clumsy-scarce-lethal-combat",
  "inventorySlots": 6,
  "safeRoomCadence": "central-hub-storage-room",
  "enemyLethalityHits": 3,
  "stealthHidingSpots": false,
  "backtrackingKeyLoop": "interconnected-puzzle-mansion",
  "tensionAudioVisualCue": "diegetic-radio-static",
  "uniqueTwist": "Downed enemies reanimate after two room transitions unless burned with a scarce thermite flare."
}
```

### Preset 2: Top-Down Flashlight Vision-Cone Dread (Darkwood-style)

```json
{
  "scarcityAxis": "battery-and-light-fuel",
  "threatBehavior": "sound-and-light-reactive",
  "visibilityConstraint": "narrow-flashlight-cone",
  "saveMechanism": "chapter-or-objective-checkpoints",
  "combatViability": "stun-and-escape-tools-only",
  "inventorySlots": 8,
  "safeRoomCadence": "central-hub-storage-room",
  "enemyLethalityHits": 2,
  "stealthHidingSpots": true,
  "backtrackingKeyLoop": "open-night-shelter-defense",
  "tensionAudioVisualCue": "environmental-footsteps-only",
  "uniqueTwist": "You only see enemies inside your narrow cursor-aimed vision cone, while off-cone threats appear only as faint sound ripples on the floor."
}
```

## One-Shot Guardrails

- **Build 1 compact interconnected wing (6–8 rooms, 1 central Safe Room with storage box, 2 locked doors/keys, 1 primary threat type)** playable in 5–8 minutes.
- **Make the visibility cone or dynamic 2D shadow raycast the centerpiece of Slice 1**: genuine dark-vs-light contrast with procedural silhouettes delivers immediate horror atmosphere without expensive 3D art.
- **Pair silence with 2–3 synthesized Web Audio tension cues**: subtle room hum, crisp footsteps, proximity static crackle, and a sharp threat alert sting.
- **Keep combat deliberately weighty**: brief aim-focus reticle shrink or slow reload animation prevents the prototype from accidentally turning into a fast twin-stick shooter.

## Common AI Prototyping Pitfalls

1. **Accidentally building an action shooter with a dark filter** — Giving the player fast movement, generous ammo, and snappy zero-cooldown shooting kills all fear. *Fix:* Enforce tight ammo counts (`6–10` total rounds across the whole Slice 1 wing), brief aim-focus commitment, and painful reload vulnerability.
2. **Unreadable pitch-black screen ("can't see walls")** — Making the darkness mask 100% opaque everywhere leaves players bumping blindly into invisible walls. *Fix:* Always render faint ambient floor/wall silhouette memory (`8–15%` visibility or soft personal halo) while strictly hiding *enemies* outside the flashlight/LOS cone.
3. **Stalker AI camping the safe room door or soft-locking hallways** — A pursuer standing permanently in the single bottleneck doorway stalls the entire game. *Fix:* Give threats finite search timers, patrol waypoints away from doors, and at least one looping hallway or unlockable shortcut around every chokepoint.
4. **Zero pacing contrast (relentless noise)** — Maximum threat from second 1 numbs the player within 30 seconds. *Fix:* Script an eerie, empty opening exploration beat to establish environmental cues and safe-room warmth before introducing the first active threat.

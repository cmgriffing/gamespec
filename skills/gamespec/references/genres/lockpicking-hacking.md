# Lockpicking & Hacking (`lockpicking-hacking`)

- **Family:** Social & Micro/Mini-Game (`social-minigame`)
- **Roles:** `primary`, `mini-game`
- **Example Games:** BioShock Pipe Hacking, Skyrim Lockpicking, Cyberpunk Breach Protocol
- **Pairs Well With:** `stealth`, `extraction`, `survival-horror`, `fps`
- **Suggested Mini-Games:** `timing-bar-qte`, `sokoban-logic-puzzle`, `grid-match-puzzle`
- **Schema:** `schemas/genres/lockpicking-hacking.schema.json`

High-tension bypass sub-loops translating physical dexterity, spatial routing, or sequence logic into unlocked vaults, silenced alarms, or hijacked defenses.

## Stage 1: Core Loop Questions

1. **What is the core bypass mechanism?** (`mechanism`)
   - `tumbler-pin-set`: Lift individual spring pins to the shear line via visual bounce and click cues (Oblivion / Thief).
   - `radial-sweet-spot-rotate`: Angle a pick along an arc, apply torque, and read resistance/shake (Skyrim / Fallout).
   - `pipe-circuit-routing`: Connect flow from source to sink across grid tiles before signal fluid catches up (BioShock).
   - `matrix-sequence-breach`: Alternate row/column picks across a hex matrix to complete overlapping daemon codes (Cyberpunk).
   - `waveform-frequency-match`: Tune amplitude and frequency knobs until two sine signals lock in phase.
   - `node-graph-intrusion`: Capture/fortify network nodes while racing a defensive trace algorithm (Deus Ex).
   - `timing-ring-lock`: Align rotating concentric rings or strike lock notches on timed passes.

2. **What creates urgency during the bypass?** (`pressureSource`)
   - `none-deliberate`: Pure puzzle solve with zero timer pressure.
   - `trace-countdown`: A firewall trace bar or fluid flow steadily closes in once the first move is made.
   - `live-world-patrols`: Guard footsteps, radar pings, or monsters keep moving around the player in real time.
   - `limited-attempts-or-picks`: Consumable lockpicks or finite buffer slots punish sloppy probing.
   - `escalating-noise-meter`: Each mistimed scrape or failed node spikes an alert gauge.

3. **What happens when the bypass fails or aborts?** (`failureConsequence`)
   - `retry-immediately`: Resets the puzzle cleanly with no permanent loss.
   - `break-pick-or-charge`: Consumes a pick/deck charge and resets torque or node state.
   - `trigger-alarm-or-alert`: Alerts nearby guards, locks doors, or spawns security drones.
   - `lockout-cooldown`: Terminal/lock jams temporarily for N seconds.
   - `permanent-lockout`: Container/terminal seals permanently (high-stakes stealth/extraction).
   - `damage-or-shock`: Traps zap player health or drain suit energy.

## Stage 2: Tuning & Feel Knobs

- **`difficultyTiers`** (`integer`, 1–6, default `3`): Number of lock/security classes (e.g., Tier 1 Simple → Tier 3 Vault). Scale structural depth (more pins, tighter tolerance, faster trace) rather than pure RNG.
- **`sweetSpotTolerance`** (`number`, 0.02–0.5, default `0.14`): Normalized hit/angle width at Tier 1. Below `0.06` feels pixel-hunted without strong `hintSignals`; `0.12–0.18` feels tactile and learnable.
- **`hintSignals`** (`array` of `haptic-rumble` | `audio-click-pitch` | `visual-shake-tension` | `proximity-heat-gauge` | `partial-node-preview`, default `["audio-click-pitch", "visual-shake-tension"]`): Always combine at least one visual and one audio cue so players never brute-force blindly.
- **`bypassItemAllowed`** (`boolean`, default `true`): Lets players spend scarce auto-hackers or skeleton keys to skip repetitive low-tier locks.
- **`pauseWorldDuringAttempt`** (`boolean`, default `false`): Set `false` when pairing with `stealth` or `extraction` for pulse-raising vulnerability; set `true` for deliberate logic hacks like `matrix-sequence-breach`.
- **`uniqueTwist`** (`string`): Signature wrinkle (e.g., optional bonus daemon tracks that disable turrets *while* unlocking the door, or traps hidden on fake pins).

## Quick Presets

### Preset 1: Tactile Radial Tumbler Pick (Stealth / Extraction)
```json
{
  "mechanism": "radial-sweet-spot-rotate",
  "pressureSource": "live-world-patrols",
  "failureConsequence": "break-pick-or-charge",
  "difficultyTiers": 3,
  "sweetSpotTolerance": 0.14,
  "hintSignals": ["audio-click-pitch", "visual-shake-tension"],
  "bypassItemAllowed": true,
  "pauseWorldDuringAttempt": false,
  "uniqueTwist": "Forcing a stuck cylinder under patrol pressure opens the lock instantly but spikes an audible snap radius."
}
```

### Preset 2: Matrix Breach Under Firewall Trace
```json
{
  "mechanism": "matrix-sequence-breach",
  "pressureSource": "trace-countdown",
  "failureConsequence": "trigger-alarm-or-alert",
  "difficultyTiers": 4,
  "sweetSpotTolerance": 0.2,
  "hintSignals": ["partial-node-preview", "proximity-heat-gauge"],
  "bypassItemAllowed": true,
  "pauseWorldDuringAttempt": true,
  "uniqueTwist": "The trace clock only starts on the player's first selection, rewarding 5 seconds of calm upfront route planning."
}
```

## One-Shot Guardrails

- **Ship 1 mechanism and 2 difficulty tiers in Slice 1** (Tier 1 Easy, Tier 2 Hard) with a clean test harness button to spawn fresh seeds immediately.
- **Guarantee solvability mathematically at generation time.** For `pipe-circuit-routing` or `matrix-sequence-breach`, generate a guaranteed valid solution path first, then fill noise tiles around it.
- **Target 8–20 seconds per bypass.** Longer than 30 seconds breaks flow when embedded inside an action or stealth loop.
- **Include an instant Cancel/Bail-out key** (`Esc` / Right-Click) when `pauseWorldDuringAttempt: false` so players can react to approaching threats.

## Common AI Prototyping Pitfalls

1. **Unsolvable procedurally generated boards:** Randomly filling pipe grids or hex matrices frequently yields zero valid routes. *Fix:* Carve the guaranteed solution path forward first (recording required symbols/pipe connections), then randomize remaining cells.
2. **Zero feedback until failure:** In radial or tumbler locks, hiding all proximity feedback until the pick snaps turns skill into pure guesswork. *Fix:* Map angular distance from the sweet spot smoothly to rotation progress (cylinder turns further the closer you are) plus distinct click pitch and pick-jitter amplitude.
3. **Trace timer starting before the player reads the UI:** Instant countdowns punish the first attempt unfairly. *Fix:* Arm the trace countdown on the player's first click/keystroke (or after a crisp 1.5s read-in grace beat).
4. **Mouse/keyboard conflict when embedded:** Opening the lockpick overlay while leaving player movement active causes the character to walk away while rotating the pick. *Fix:* Push a clean modal input context (`"lockpick"`) that cleanly isolates bypass controls while preserving an explicit bail-out binding.

# Timing Bar & QTE (`timing-bar-qte`)

- **Family:** Social & Micro/Mini-Game (`social-minigame`)
- **Roles:** `mini-game`
- **Example Games:** Paper Mario Action Commands, Dead by Daylight Skill Checks, Golf Story
- **Pairs Well With:** `turn-based-rpg`, `fishing-foraging`, `crafting-forging`, `sports`
- **Suggested Mini-Games:** `rhythm`, `party-microgames`
- **Schema:** `schemas/genres/timing-bar-qte.schema.json`

Crisp, sub-3-second precision timing widgets—linear bars, radial skill dials, shrinking rings, or short button chains—that inject tactile skill expression into RPG attacks, repairs, harvests, or golf swings.

## Stage 1: Core Loop Questions

1. **What visual widget and cadence drives the check?** (`presentation`)
   - `linear-oscillating-bar`: Classic horizontal/vertical needle sweeping across a hit band (Golf Story / Undertale).
   - `radial-skill-check-dial`: Circular clock-hand sweeping toward a highlighted arc wedge (Dead by Daylight).
   - `shrinking-concentric-ring`: Closing halo converging onto a target ring right over the world entity (Paper Mario / Yakuza).
   - `button-prompt-sequence`: Rapid 2–5 key/button chain with per-step timers.
   - `hold-and-release-charge`: Hold to build power inside an optimal band and release before overcharging.
   - `dual-axis-golf-meter`: Classic 2-click swing setting power on the upswing and accuracy on the return pass.

2. **How does the cursor move across the track?** (`speedCurve`)
   - `constant`: Clean, linear, ultra-readable velocity—best for fairness and muscle memory.
   - `ease-in-out-pendulum`: Slows at track edges and whips briskly through the center sweet spot.
   - `accelerating-per-stage`: Each chained hit speeds up the next sweep for escalating clutch tension.
   - `randomized-per-attempt`: Varies velocity slightly across attempts to curb rote autopilot.
   - `jitter-feint`: Brief speed stutter or hesitation before crossing the target zone (use sparingly for high-tier hazards).

3. **How generous are the hit zones?** (`hitZones`: `{ perfectWidthPercent, goodWidthPercent, hazardZoneEnabled }`)
   - **Forgiving (`good: 28%`, `perfect: 8%`)**: Great for frequent combat action commands that shouldn't feel punishing.
   - **Standard (`good: 20%`, `perfect: 6%`)**: Crisp risk-reward for crafting crits, reloads, or sports swings.
   - **Tight (`good: 10%`, `perfect: 3%`, `hazardZoneEnabled: true`)**: High-stakes repairs, parries, or surgical checks.

4. **What happens on a miss or timeout?** (`missPenalty`)
   - `reduced-effect`: Action still lands at baseline/weak power (ideal for RPG action commands so misses don't feel awful).
   - `zero-effect-turn-ends`: Attack whiffs or attempt yields nothing.
   - `noise-or-regression-spike`: Progress bar drops back and alerts nearby threats (Dead by Daylight).
   - `self-damage-or-stagger`: Player takes backlash damage or opens themselves to a counterattack.
   - `abort-entire-action`: Cancels the charge, spell, or repair outright.

## Stage 2: Tuning & Feel Knobs

- **`consecutiveStages`** (`integer`, 1–8, default `1`): Chained hits inside one prompt (e.g., 3-hit sword combo or 2-stage golf meter). Keep at `1–3` for snappy embedded flow.
- **`telegraphLeadMs`** (`integer`, 150–2000, default `550`): Audio chime + visual spawn lead before the cursor enters the danger window. Never drop below `350ms` for sudden skill checks or players will blame latency.
- **`bounceCyclesAllowed`** (`integer`, 1–5, default `1`): `1` forces immediate read-and-react; `2–3` lets players absorb rhythm before committing (with optional decay on later passes).
- **`perfectBonusEffect`** (`damage-or-yield-multiplier` | `skip-next-stage` | `bonus-meter-progress` | `resource-refund` | `status-proc`, default `damage-or-yield-multiplier`): Makes chasing the razor-thin perfect slice genuinely exciting.
- **`inputAccessibilityMode`** (`strict-timing` | `auto-good-assist-option` | `wider-window-toggle` | `hold-substitute-for-mash`, default `wider-window-toggle`): Lets timing-sensitive players enjoy the parent game without removing skill expression for everyone else.
- **`uniqueTwist`** (`string`): Signature wrinkle (e.g., hitting Perfect shrinks the next zone for an optional double-or-nothing chain, or the sweet spot drifts slowly while charging).

## Quick Presets

### Preset 1: RPG Action Command Ring (Paper Mario-Style)
```json
{
  "presentation": "shrinking-concentric-ring",
  "speedCurve": "accelerating-per-stage",
  "hitZones": {
    "perfectWidthPercent": 6,
    "goodWidthPercent": 24,
    "hazardZoneEnabled": false
  },
  "missPenalty": "reduced-effect",
  "consecutiveStages": 3,
  "telegraphLeadMs": 500,
  "bounceCyclesAllowed": 1,
  "perfectBonusEffect": "damage-or-yield-multiplier",
  "inputAccessibilityMode": "wider-window-toggle",
  "uniqueTwist": "Landing all 3 stages as Perfect triggers a cinematic finisher splash with brief hitstop."
}
```

### Preset 2: High-Tension Radial Skill Check (Dead by Daylight-Style)
```json
{
  "presentation": "radial-skill-check-dial",
  "speedCurve": "constant",
  "hitZones": {
    "perfectWidthPercent": 4,
    "goodWidthPercent": 16,
    "hazardZoneEnabled": true
  },
  "missPenalty": "noise-or-regression-spike",
  "consecutiveStages": 1,
  "telegraphLeadMs": 600,
  "bounceCyclesAllowed": 1,
  "perfectBonusEffect": "bonus-meter-progress",
  "inputAccessibilityMode": "strict-timing",
  "uniqueTwist": "Warning chime pitch subtly rises when a hazard red-zone sits immediately after the perfect wedge."
}
```

## One-Shot Guardrails

- **Build this module as a reusable, self-contained component** emitting a single structured outcome (`{ grade: "perfect" | "good" | "miss" | "hazard", normalizedDelta: number, stagesCleared: number }`) so the parent game can invoke it cleanly from any trigger.
- **Anchor the timing check visually near the player's current gaze** (above the character, weapon, or work node) rather than tucked into a distant screen corner.
- **Freeze the struck marker for 200–350ms on hit** with a crisp flash (`PERFECT!`, `GOOD`, `MISS`) so players immediately see whether they pressed early or late.
- **Never exceed 3 `consecutiveStages` in Slice 1**—test whether a single tight press feels juicy before layering multi-stage chains.

## Common AI Prototyping Pitfalls

1. **Frame-rate dependent cursor speed:** Incrementing marker position by a fixed pixel step per frame makes the bar twice as fast on 120Hz monitors. *Fix:* Drive normalized progress `t` strictly from `deltaTimeMs / sweepDurationMs` using high-resolution timestamps.
2. **Evaluating `keyup` instead of `keydown`:** Waiting for key release adds 60–120ms of invisible lag and makes every press feel sluggishly late. *Fix:* Always judge instant timing checks on `keydown` / `pointerdown` (reserve `keyup` strictly for `hold-and-release-charge`).
3. **No early/late diagnostic feedback:** If the bar vanishes the millisecond the button is pressed, players cannot calibrate their timing. *Fix:* Leave a ghost tick mark exactly where the player pressed inside the bar for 300ms alongside clear color/sound contrast.
4. **Spawning sweet spots right at 0%:** Placing the target zone at the very start of the sweep gives zero reaction time. *Fix:* Clamp random zone placement to `[30%, 88%]` of the sweep arc and enforce `telegraphLeadMs` before the needle begins moving.

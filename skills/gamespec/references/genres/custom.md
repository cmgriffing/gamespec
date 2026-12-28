# Custom / Experimental (`custom`)

- **Family:** Fallback (`custom`)
- **Roles:** `primary`, `overlay`, `mini-game`
- **Example Games:** Katamari Damacy, Minit, Superliminal
- **Pairs Well With:** `roguelike-roguelite`, `sandbox-physics-toy`, `rhythm`, `mystery-deduction`
- **Suggested Mini-Games:** `timing-bar-qte`, `party-microgames`, `dice-slot-engine`
- **Schema:** `schemas/genres/custom.schema.json`

Structured creative escape hatch for novel verbs, systemic experiments, and genre-defying prototypes that shouldn't be shoehorned into the 64 standard modules. Use this when the core mechanic *is* a brand-new toy or rule—or blend it as an overlay alongside a standard primary genre.

## Stage 1: Core Loop Questions

All five Stage 1 fields are required so an experimental pitch stays just as concrete and implementable for a one-shot prototype as a standard genre:

1. **What do we call this experimental archetype?** (`archetypeName`)
   - Give it a sharp, 2–5 word memorable handle (e.g., `"Adhesive Growth Roller"`, `"60-Second Curse Loop"`, `"Forced-Perspective Scaler"`, `"Acoustic Shadow Mapper"`).

2. **What is the single core player verb repeated every few seconds?** (`coreVerb`)
   - Name the concrete action, not a vague theme (e.g., `"roll-and-adhere"`, `"grab-and-rescale"`, `"ping-and-echo-map"`, `"rewind-and-cooperate"`).

3. **What is the moment-to-moment loop?** (`loopSummary`)
   - Describe `Action → Systemic State Change → Feedback → Escalation` in 1–2 crisp sentences.

4. **What are the explicit, testable rules?** (`rules`, array of 1+ strings)
   - Write 3–6 deterministic rules an engineer can turn directly into code without guessing (thresholds, physics constraints, state transitions, edge cases).

5. **What is the signature twist that makes this worth prototyping?** (`uniqueTwist`)
   - Capture the "aha!" hook or paradox that distinguishes this concept from existing games.

## Stage 2: Tuning & Feel Knobs

- **`winCondition`** (`string`): Clear success state for a Slice 1 run or test room (e.g., `"Reach 3.0m diameter before the 90-second timer expires"`). Always specify this before building so playtesters know when a loop concludes.
- **`loseCondition`** (`string`): Explicit fail, timeout, or reset trigger creating stakes (e.g., `"Timer expires below target mass"` or `"Zero-loss sandbox; manual reset only"`).
- **`keyParameters`** (`array` of `{ name, value, description? }`): Named tunable knobs (`number`, `string`, or `boolean`) the prototype should surface in a debug HUD or top-level constants table so playtest iterations can adjust feel rapidly without rewriting logic.
- **`notes`** (`string`): Edge cases, prototype compromises, or explicit non-goals for this experimental mechanic.

## Quick Presets

### Preset 1: Adhesive Growth Roller (Katamari-Inspired Toy)
```json
{
  "archetypeName": "Adhesive Growth Roller",
  "coreVerb": "roll-and-adhere",
  "loopSummary": "Steer a sticky orb across a cluttered arena, absorbing objects smaller than your current diameter to grow larger and unlock bigger tiers of scenery before the timer runs out.",
  "rules": [
    "An object adheres permanently to the orb surface if objectDiameter <= orbDiameter * adhesionSizeRatio.",
    "Colliding with an object larger than the adhesion threshold bounces the orb back and sheds up to 2 loose surface items.",
    "Every adhered object increases orbDiameter proportionally to its volume and shifts the camera zoom smoothly outward.",
    "Arena spawns 4 size tiers of geometric clutter from thumbtacks up to park benches."
  ],
  "uniqueTwist": "Adhered objects keep their protruding silhouette on the ball, subtly wobbling steering until you pick up enough mass to round out again.",
  "winCondition": "Grow the orb from 0.4m to 3.5m diameter within 90 seconds.",
  "loseCondition": "90-second countdown reaches zero below the target diameter.",
  "keyParameters": [
    {
      "name": "adhesionSizeRatio",
      "value": 0.72,
      "description": "Maximum target-to-orb diameter ratio that sticks cleanly on contact."
    },
    {
      "name": "runTimerSeconds",
      "value": 90,
      "description": "Total time budget per growth run."
    },
    {
      "name": "knockoffItemCount",
      "value": 2,
      "description": "Maximum stuck items knocked loose when slamming into an oversized obstacle."
    },
    {
      "name": "cameraAutoZoom",
      "value": true,
      "description": "Smoothly pulls camera distance back as orb radius scales up."
    }
  ]
}
```

### Preset 2: 60-Second Persistent Curse Loop (Minit-Inspired Overlay)
```json
{
  "archetypeName": "60-Second Persistent Curse Loop",
  "coreVerb": "sprint-unlock-reset",
  "loopSummary": "Explore a compact interconnected map on a strict 60-second life timer; every unlocked shortcut, tool, or switch persists across forced respawns so each loop reaches further.",
  "rules": [
    "A visible 60-second countdown ticks continuously during active play and cannot be paused outside menus.",
    "When the timer hits zero, the player immediately drops dead and respawns at their active home checkpoint.",
    "Inventory tools, toggled switches, and opened shortcut gates persist permanently across respawns.",
    "Consumable pickups and minor enemies reset on every respawn, preserving clean route optimization."
  ],
  "uniqueTwist": "Dying on purpose via a dedicated self-reset button becomes an intentional fast-travel tactic once a shortcut is unlocked.",
  "winCondition": "Collect 3 relic keys and reach the central clocktower altar within a single 60-second life.",
  "loseCondition": "No permanent game over; expiring the timer resets position while tracking total life count as your par score.",
  "keyParameters": [
    {
      "name": "lifeDurationSeconds",
      "value": 60,
      "description": "Strict duration of every single life loop."
    },
    {
      "name": "respawnTransitionMs",
      "value": 650,
      "description": "Snappy death-to-home reset animation duration keeping loop restart frictionless."
    },
    {
      "name": "allowIntentionalSelfReset",
      "value": true,
      "description": "Lets players trigger instant return to checkpoint once a persistent unlock is secured."
    }
  ]
}
```

## One-Shot Guardrails

- **Test exactly ONE novel verb in Slice 1.** Experimental mechanics fail when buried under combat systems, inventories, and dialogue before the core toy feels magical in an empty graybox room.
- **Make every item in `rules[]` falsifiable.** Replace hand-wavy prose ("feels surreal and mind-bending") with concrete trigger-and-effect statements ("holding grab scales the object inversely with distance from the player camera").
- **Expose all `keyParameters` in a compact toggleable tuning panel** (or single top-of-file config object) so you can tune the unknown feel live during playtesting.
- **Check standard modules before defaulting to `custom`.** If 80% of the loop is a standard genre with one wild gimmick, use that genre module + its `uniqueTwist` field—or blend a standard primary genre with `custom` as a focused overlay.

## Common AI Prototyping Pitfalls

1. **Vague vibe descriptions instead of rules:** Feeding poetic pitches into a code generator yields generic placeholder movement with zero novel behavior. *Fix:* Write 3–5 concrete mechanical `rules` specifying exact inputs, state transitions, and boundary conditions.
2. **No testable end state or reset button:** Experimental toys often trap players in a broken physics state with no feedback on whether the mechanic "worked." *Fix:* Always populate `winCondition`, `loseCondition`, and a 1-key instant reset (`R`) in Slice 1.
3. **Hard-coded magic numbers buried across functions:** Because novel verbs have zero genre precedent, first-draft numbers are almost always off. *Fix:* Declare the 3–6 highest-leverage constants explicitly in `keyParameters` so every iteration is a crisp numeric tweak.
4. **Over-engineering assets before proving the toy:** Spending generation budget on decorative scenery hides whether the core verb actually delights. *Fix:* Render the custom mechanic with high-contrast geometric primitives and bold debug/visual state indicators first.

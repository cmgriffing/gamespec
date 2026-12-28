# One-Shot Prototyping Guardrails & Playtest Iteration Checklist

AI coding agents excel at one-shotting playable game loops when the spec is **mechanically crisp, visually geometric, and ruthlessly bounded**. They stall when specs ask for external assets, sprawling content trees, or 5 intertwined systems on day one.

---

## 1. Prototype Asset Strategy Rules

- **Slice 1 (`loop`) MUST default to `procedural-primitives` or `procedural-svg-canvas`.**
  - Clean neon vectors, bold color-coded geometric silhouettes, procedural canvas particles, and synthesized Web Audio let a coding agent ship a runnable prototype in one pass with zero broken texture paths.
- **Separate prototype readability from production dreams.**
  - Put geometric shape language and color hierarchy in `artDirection.prototypeVisuals`.
  - Put hand-painted sprites, 3D rigs, and custom shaders in `artDirection.targetVisuals` (for Stage 2/3 review).
- **Avoid `custom-hand-crafted-assets` in `technical.assetStrategy` during `loop` stage** — `gamespec audit` will flag this as a one-shot risk. Use `slices[].runtimeOverride.assetStrategy` if later slices swap in licensed or custom art.

---

## 2. Slice 1 Scope Caps (The 5-Minute Fun Rule)

A great Slice 1 prototype proves **one** core joy inside 2–5 minutes of play:

| Dimension | Slice 1 Target Cap | Move to `outOfScope` |
| --- | --- | --- |
| **Genres in Slice 1** | 1 primary (+ at most 1 lightweight overlay) | Secondary meta-loops, deep economy overlays |
| **Mini-games in Slice 1** | 0 (or 1 isolated mini-game slice on its own) | Optional hub mini-games (make them Slice 2!) |
| **Enemies / Cards / Recipes / Units** | 2–4 distinct archetypes with clear contrast | 20+ enemy bestiaries, full tech trees |
| **Levels / Rooms / Tracks** | 1 handcrafted arena or 3–5 chained rooms | World maps, multi-biome campaigns, cutscenes |
| **Progression / Persistence** | In-memory run state + instant `R` restart | Save slots, cloud sync, title/options/credits menus |
| **UI / HUD** | 2–4 crisp numeric/bar counters + instant feedback | Inventories, codexes, settings dialogs, tutorials |

**Coupling cap (`gamespec audit`):** Combining more than **3 total genres + mini-games** inside a single Slice 1 (`stageTarget: "loop"`) triggers an audit warning. Split risky sub-loops into independent slices!

---

## 3. Writing Falsifiable Playtest Hypotheses

Avoid vague goals like *"Make the game fun"* or *"Test combat."* Every hypothesis in `slices[].hypotheses[]` needs:
- **`question`:** A concrete, falsifiable design bet (*"Does swapping weapons on the beat create joyful risk/reward, or does it just feel punishing?"*).
- **`passCriteria`:** An observable playtest signal (*"After 2 minutes of practice, players intentionally time at least 50% of swaps on-beat and react positively to the crit feedback."*).
- **`status`:** Starts as `"untested"`, updated after playtesting to `"validated"`, `"invalidated"`, or `"revised"`.

---

## 4. Visual Readability & Contrast Checks

- Always specify high contrast between `artDirection.palette.text` and `artDirection.palette.background` (**WCAG AA >= 4.5:1**; `gamespec audit` checks this automatically!).
- Ensure `primary` (player/interactive) and `hazard` (danger/lethal) are perceptually distinct hues and never blend into `background` or `surface`.
- Write explicit `prototypeVisuals.readabilityRules[]` (e.g., *"Every lethal projectile has a bright white core with a #FF3B6B halo; safe pickups use soft #38F2B0 diamonds"*).

---

## 5. Post-Playtest Iteration Checklist (`iterate` Mode)

When a user returns from playtesting a prototype:

1. **Diagnose symptom → parameter:**
   - *"Controls feel sluggish / missed jumps"* → add/tune `coyoteTimeMs` (80–120ms), `jumpBufferMs` (90–140ms), `coreSystems.gameFeel.inputBufferMs`, or shorten startup frames.
   - *"Combat feels weightless / hard to tell I hit"* → add `coreSystems.gameFeel` `hitstopMs` (40–70ms), `hit-flash`, `knockback`, `micro-screenshake`, and `web-audio-synth` hit sfx.
   - *"Too chaotic / died out of nowhere"* → tighten enemy telegraph durations, reduce projectile speed, sharpen `prototypeVisuals.readabilityRules`, or cap simultaneous spawns.
   - *"Boring after 60 seconds / solved strategy"* → add a risk/reward escalation rule, tighten `uniqueTwist`, or introduce a contrasting mini-game / push-your-luck constraint.
   - *"Prototype took too long / broke on edge cases"* → tighten `outOfScope` and cut non-essential subsystems from the slice.
2. **Update the spec deterministically:**
   - Modify the targeted fields in `gamespec.json`.
   - Bump `meta.revision` (`+1`) and `meta.updatedAt`.
   - Append to `slices[i].iterations[]`:
     - `rev`: matches new `meta.revision`
     - `date`: today's ISO date (`YYYY-MM-DD`)
     - `feedback`: concise summary of what happened in playtesting
     - `specChanges`: exact list of parameter/rule edits made
     - `verdict`: `"continue"` (re-prototype & retest), `"pivot"` (change core bet), `"validated"` (slice proven — ready for next slice or promotion!), or `"cut"` (drop feature/slice).
   - Update `hypotheses[].status` and `slices[i].status`.
3. **Verify:** Run `gamespec validate` and `gamespec render` so the visual spec reflects the new revision cleanly.

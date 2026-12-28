# Party & Microgames (`party-microgames`)

- **Family:** Social & Micro/Mini-Game (`social-minigame`)
- **Roles:** `primary`, `mini-game`
- **Example Games:** WarioWare, Mario Party, Dumb Ways to Die
- **Pairs Well With:** `rhythm`, `board-tabletop`, `roguelike-roguelite`
- **Suggested Mini-Games:** `timing-bar-qte`, `rhythm`, `word-trivia`
- **Schema:** `schemas/genres/party-microgames.schema.json`

Rapid-fire 3–10 second micro-challenges built around instant visual verbs, escalating tempo, and crisp pass/fail transitions. Great as a primary score-attack suite or as a chaotic boss/fever break inside another genre.

## Stage 1: Core Loop Questions

1. **How are microgames sequenced into a session?** (`structure`)
   - `rapid-gauntlet`: Continuous WarioWare-style back-to-back microgames until lives run out.
   - `round-robin-party`: Distinct multiplayer or turn-based rounds awarding points/stars after each challenge.
   - `score-attack-playlist`: Fixed-length or infinite playlist scored by streaks and speed bonuses.
   - `boss-capped-set`: Sets of rapid microgames culminating in a multi-step boss microgame.
   - `elimination-tournament`: Bracket or shrinking survivor pool knocking out bottom scorers each round.

2. **How long is a baseline microgame before speed-ups?** (`microgameDurationSeconds`)
   - **3–4s** (`4`): Frantic reflex bursts—single input or instant spatial read.
   - **5–6s** (`5`): Classic WarioWare sweet spot allowing 1–2 seconds of comprehension plus execution.
   - **8–15s** (`10`): Slightly richer party-game vignettes (avoid hazards, grab coins, short race).

3. **How does the player know what to do within half a second?** (`promptCueStyle`)
   - `single-verb-flash`: Giant 1–2 word imperative (`DODGE!`, `POP!`, `CATCH!`) stamped across the screen.
   - `icon-glyph`: Universal arrow/button silhouette with minimal text.
   - `animated-demo-beat`: A 1-second silent visual telegraph showing the hazard or target moving.
   - `rule-card`: Brief 1-line title card (best for longer 8–15s party rounds).
   - `none-intuitive`: Pure visual affordance where the scene itself makes the verb obvious.

4. **What happens when the player fails a microgame?** (`failureModel`)
   - `limited-lives`: Lose 1 heart/life; run ends at zero.
   - `points-tally`: Award 0 points and keep rotating through the full match.
   - `knockout-elimination`: Failed players sit out or drop a bracket tier.
   - `streak-multiplier-reset`: Run continues on a timer, but score multiplier resets to 1x.
   - `instant-sudden-death`: Single mistake ends the run immediately (high-stakes bonus mode).

## Stage 2: Tuning & Feel Knobs

- **`startingLives`** (`integer`, 1–10, default `4`): Number of hearts per gauntlet. 4 lives gives room to fail once while learning a new microgame without killing momentum.
- **`speedEscalation`** (`{ enabled, stepEveryMicrogames, speedMultiplierStep, maxSpeedMultiplier }`): Controls tempo ramp (`stepEveryMicrogames`: 1–20, default `4`; `speedMultiplierStep`: 0.02–0.5, default `0.12`; `maxSpeedMultiplier`: 1.0–3.0, default `2.0`). Always scale animation, physics, and countdown clocks from the same multiplier.
- **`intermissionBeatSeconds`** (`number`, 0.5–6.0, default `1.8`): The breathing room between microgames. Too short (<0.8s) causes visual whiplash; too long (>3s) breaks the hypnotic rhythm.
- **`bossMicrogameInterval`** (`integer`, 0–30, default `10`): Cadence for longer multi-step climax microgames (set `0` to disable boss stages in Slice 1).
- **`microgamePoolSize`** (`integer`, 3–100, default `8`): Total distinct microgame templates in the active build.
- **`shufflePolicy`** (`bag-no-repeat` | `weighted-difficulty-tiers` | `pure-random` | `fixed-sequence`, default `bag-no-repeat`): Bag-shuffle guarantees players see every microgame before any repeats.
- **`difficultyScaling`** (`tier-1-to-3-variants` | `speed-only` | `tighter-hitboxes` | `modifier-mutators`, default `tier-1-to-3-variants`): Parameterized variants (e.g., 1 target → 3 targets → moving decoy) multiply replayability without authoring new microgames.
- **`uniqueTwist`** (`string`): A unifying meta-hook linking the microgames (e.g., failed microgames leave physical debris in the next one, or every win charges a roguelite relic).

## Quick Presets

### Preset 1: Wario-Tempo 5-Second Gauntlet
```json
{
  "structure": "boss-capped-set",
  "microgameDurationSeconds": 4.5,
  "promptCueStyle": "single-verb-flash",
  "failureModel": "limited-lives",
  "startingLives": 4,
  "speedEscalation": {
    "enabled": true,
    "stepEveryMicrogames": 4,
    "speedMultiplierStep": 0.15,
    "maxSpeedMultiplier": 1.9
  },
  "intermissionBeatSeconds": 1.6,
  "bossMicrogameInterval": 8,
  "microgamePoolSize": 6,
  "shufflePolicy": "bag-no-repeat",
  "difficultyScaling": "tier-1-to-3-variants",
  "uniqueTwist": "Every passed microgame banks one spare second you can spend to slow down the boss beat."
}
```

### Preset 2: Compact Party Score-Attack Playlist
```json
{
  "structure": "score-attack-playlist",
  "microgameDurationSeconds": 8,
  "promptCueStyle": "icon-glyph",
  "failureModel": "streak-multiplier-reset",
  "speedEscalation": {
    "enabled": true,
    "stepEveryMicrogames": 3,
    "speedMultiplierStep": 0.1,
    "maxSpeedMultiplier": 1.6
  },
  "intermissionBeatSeconds": 2.2,
  "bossMicrogameInterval": 0,
  "microgamePoolSize": 5,
  "shufflePolicy": "weighted-difficulty-tiers",
  "difficultyScaling": "modifier-mutators",
  "uniqueTwist": "A shared stage mutator (low gravity, mirrored controls, or blackout flash) rotates every 3 rounds."
}
```

## One-Shot Guardrails

- **Cap Slice 1 at 4–6 microgames max.** Five ultra-responsive, distinct verbs (`DODGE`, `STOP`, `CATCH`, `POP`, `MATCH`) beat twenty half-baked ones.
- **Unify the input vocabulary across all microgames.** Never mix mouse-dragging, WASD, and obscure hotkeys inside one rapid gauntlet unless `promptCueStyle` explicitly telegraphs the control icon before the clock starts.
- **Build a shared `MicrogameRunner` lifecycle contract first** (`init(difficulty, speed)` → `update(dt)` → `render(ctx)` → `result: "pending" | "win" | "loss"`) before implementing individual microgames.
- **Keep boss microgames out of Slice 1** (`bossMicrogameInterval: 0`) unless the boss stage itself is the core hypothesis.

## Common AI Prototyping Pitfalls

1. **Unreadable first frame (zero grace window):** AI often starts hazards colliding on frame 1 before the player finishes reading the verb prompt. *Fix:* Reserve the first 0.5–0.7s as a readable telegraph/verb-stamp beat while keeping player controls active.
2. **Timer and physics desync under speed escalation:** Scaling only the countdown timer makes microgames mathematically impossible at 1.8x speed. *Fix:* Pass a unified `effectiveDt = dt * speedMultiplier` into both the microgame timer and entity motion, or scale velocities proportionally.
3. **Leaking listeners and state between microgames:** Rapid scene swaps frequently leave old keyboard handlers, `setInterval` timers, or particle arrays running in the background. *Fix:* Enforce a strict `cleanup()` teardown hook in the runner and route inputs through a single central input state object.
4. **Ambiguous win-on-timeout vs. lose-on-timeout rules:** Players get frustrated when "survive until the fuse burns out" looks identical to "complete task before time runs out." *Fix:* Color-code or visually label survival timers (e.g., green shield fuse) differently from deadline timers (red bomb fuse).

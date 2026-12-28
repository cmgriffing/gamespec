# Bullet Hell / Shmup (`bullet-hell-shmup`)

- **Family:** `action-movement` (Action & Movement)
- **Roles:** `primary`, `overlay`, `mini-game`
- **Example Games:** Ikaruga, Touhou, ZeroRanger
- **Pairs Well With:** `twin-stick-shooter`, `rhythm`, `roguelike-roguelite`, `flight-space`
- **Suggested Mini-Games:** `timing-bar-qte`, `lockpicking-hacking`, `crafting-forging`
- **Schema:** `schemas/genres/bullet-hell-shmup.schema.json`

## Stage 1: Core Loop Questions

Define screen geometry, panic mitigation, risk-reward scoring, and hit stakes:

1. **Scroll Flow (`scrollFlow`)** — How does the playfield frame incoming curtains?
   - `vertical-tate`: Classic tall vertical corridor ideal for top-down geometric patterns and generous vertical reading lead (Touhou / Ikaruga).
   - `horizontal-yoko`: Wide left-to-right side-scroller emphasizing terrain obstacles and flank formations (Gradius / R-Type).
   - `fixed-arena-boss-duel`: Single non-scrolling screen focused on multi-phase bullet-hell boss choreography.
   - `omni-directional-scroll`: Free-floating space playfield with surrounding emitter waves.
2. **Defensive Mechanic (`defensiveMechanic`)** — What active verb lets players survive or outplay impossible walls?
   - `screen-clear-bomb`: Finite panic charges wiping nearby bullets with brief invulnerability.
   - `color-polarity-absorb`: Flipping ship polarity lets matching-color bullets pass harmlessly and charge a counter-beam (Ikaruga).
   - `graze-charged-shield`: Skimming close to bullets charges a rechargeable temporary barrier.
   - `time-slow-focus-burst`: Meter-driven bullet-time dilation shrinking apparent curtain speed during tight micro-dodges.
3. **Scoring Hook (`scoringHook`)** — Why should players take deliberate risks instead of hiding at the bottom edge?
   - `graze-proximity-multiplier`: Passing millimeters from bullets ramps score multiplier and weapon meter.
   - `color-chain-combos`: Destroying matched enemy sets in sequence builds exponential chain tiers (Ikaruga).
   - `point-blank-risk-bonus`: Firing right against an enemy multiplies damage and medal drops.
   - `medal-cancel-harvest`: Canceling massive bullet clouds via timed kills or bombs showers collectible score gems.
4. **Hit Survivability (`hitSurvivability`)** — What happens when a bullet touches the player core?
   - `one-hit-stock-lives`: Classic arcade 3-life stock where each hit clears the screen briefly and costs a life.
   - `auto-bomb-shield-trigger`: Getting clipped automatically burns a bomb stock instead of costing a life if bombs remain.
   - `segmented-hull-hp`: 3–5 hit points with brief invulnerability frames for gentler onboarding.
   - `regenerating-barrier`: Single regenerating shield buffers occasional clips if the player stays clean afterward.

## Stage 2: Tuning & Feel Knobs

Precision readability and hitbox micro-tuning define the entire genre:

- **`hitboxToSpriteRatio`** (`0.05–1`, default `0.22`): Classic danmaku ships look `32px` wide while the actual lethal core is a `4–7px` glowing dot in the center. Always render the core dot clearly (especially in focus mode).
- **`focusSpeedMultiplier`** (`0.2–0.9`, default `0.45`): Holding Shift/focus slows movement to roughly 40–50% speed while tightening player shot spread for precision micro-dodging.
- **`grazeRadiusMultiplier`** (`1.2–6`, default `2.8`): Invisible outer ring around the core that sparks + chimes when bullets skim close without hitting.
- **`bulletCancelRule`** (`on-bomb-only`, `on-enemy-kill-local`, `on-phase-clear-full-screen`, `never-cancel`, default `on-phase-clear-full-screen`): Converting bullets into flying score coins on phase clear delivers peak arcade catharsis.
- **`dynamicRankScaling`** (`none`, `subtle-survival-rank`, `aggressive-arcade-rank`, default `subtle-survival-rank`): Scales emitter density gently when players stay alive without bombing.
- **`maxActiveBulletsBudget`** (`50–5000`, default `600`): Hard pool cap keeping 60fps locked even during climax spiral patterns.
- **`uniqueTwist` / `notes`**: Document standout twists (e.g., slicing bullets with a short-range blade, reversing time briefly, or dual-ship tether beams).

## Quick Presets

### Danmaku Graze Weaver (Touhou-style)

```json
{
  "scrollFlow": "vertical-tate",
  "defensiveMechanic": "screen-clear-bomb",
  "scoringHook": "graze-proximity-multiplier",
  "hitSurvivability": "auto-bomb-shield-trigger",
  "hitboxToSpriteRatio": 0.18,
  "focusSpeedMultiplier": 0.42,
  "grazeRadiusMultiplier": 3.2,
  "bulletCancelRule": "on-phase-clear-full-screen",
  "dynamicRankScaling": "subtle-survival-rank",
  "maxActiveBulletsBudget": 900,
  "uniqueTwist": "Holding focus reveals the 5px core diamond and pulls nearby canceled score medals magnetically."
}
```

### Polarity Chain Duel (Ikaruga-style)

```json
{
  "scrollFlow": "vertical-tate",
  "defensiveMechanic": "color-polarity-absorb",
  "scoringHook": "color-chain-combos",
  "hitSurvivability": "one-hit-stock-lives",
  "hitboxToSpriteRatio": 0.25,
  "focusSpeedMultiplier": 0.55,
  "grazeRadiusMultiplier": 2.0,
  "bulletCancelRule": "on-enemy-kill-local",
  "dynamicRankScaling": "none",
  "maxActiveBulletsBudget": 600,
  "uniqueTwist": "Swapping between white and black polarity absorbs matching bullets into a homing laser counter-barrage."
}
```

## One-Shot Guardrails

- **Stage Duration:** Build a tight **90-second vertical stage**: 2 choreographed popcorn waves (30s) -> 1 mid-boss emitter pattern (20s) -> 1 two-phase final boss with a full-screen bullet-cancel payoff (40s).
- **Pattern Library:** Author **4 reusable geometric emitter primitives** (aimed fan, rotating spiral, ring burst, lane sweep) instead of random scatter spam.
- **Playfield Framing:** Use a crisp portrait playfield (e.g., 3:4 aspect ratio) centered inside the viewport with score, lives, bombs, and graze counter tucked cleanly into side HUD panels.
- **Core Visibility:** Draw the tiny circular hitbox core inside the ship whenever focus is held (or permanently at subtle contrast).

## Common AI Prototyping Pitfalls

1. **Random Noise Instead of Readable Patterns:** Spawning bullets at random angles and random speeds creates unreactable checkmates. *Fix:* Build deterministic parametric emitters (constant angular step, rhythmic burst pauses, aimed fans that reward slight tap-dodging).
2. **Full-Sprite Lethal Hitbox:** Using the visual ship triangle as the collision box makes weaving through dense rings impossible. *Fix:* Decouple the visual sprite from a tiny centered circle collider (`hitboxToSpriteRatio` ~ `0.15–0.25`) and use exact circle-vs-circle distance squared checks.
3. **Player Bullets Obscuring Enemy Bullets:** Opaque bright player lasers hide deadly projectiles traveling straight down the center. *Fix:* Render player shots at 35–50% opacity underneath enemy bullets, and give enemy bullets bright white cores with bold saturated rims.
4. **Slow Diagonal Movement Clamp Missing (or Unclamped):** Leaving diagonal motion unnormalized breaks symmetrical micro-dodging. *Fix:* Normalize `(dx, dy)` and apply exact uniform speed in both standard and focus modes.
5. **Unbounded Offscreen Bullets & GC Hitching:** Forgetting to cull bullets exiting viewport bounds or allocating new objects per spiral frame causes stutters right at boss climax. *Fix:* Use a fixed pre-allocated bullet struct/object pool and recycle bullets immediately when outside `[bounds + margin]`.

# First-Person Shooter (`fps`)

- **Family:** `action-movement` (Action & Movement)
- **Roles:** `primary`
- **Example Games:** ULTRAKILL, DOOM Eternal, Neon White
- **Pairs Well With:** `roguelike-roguelite`, `extraction`, `stealth`, `survival-horror`
- **Suggested Mini-Games:** `lockpicking-hacking`, `timing-bar-qte`, `inventory-packing`
- **Schema:** `schemas/genres/fps.schema.json`

## Stage 1: Core Loop Questions

Lock movement agility, shot physics, survival pressure, and weapon-switching structure first:

1. **Movement Tech Profile (`movementTechProfile`)** — How fast and acrobatic should first-person locomotion feel?
   - `boomer-shooter-high-speed`: High sprint baseline, crisp circle-strafing, and instant directional reversals (DOOM Eternal / ULTRAKILL).
   - `tactical-grounded-peek`: Deliberate footstep pacing, corner peeking, and movement-accuracy trade-offs.
   - `parkour-slide-wallrun`: Momentum-preserving slides, wall-runs, and vertical grapple chains (Titanfall / Ghostrunner).
   - `speedrun-card-boost`: Tight time-trial routing where weapon discards or abilities double as propulsion bursts (Neon White).
2. **Ballistics Model (`ballisticsModel`)** — How do player and enemy shots travel through space?
   - `hitscan-primary`: Instant raycast hits rewarding crisp flick-aiming and immediate hitmarkers.
   - `fast-projectile-primary`: Visible high-speed plasma/bolts encouraging target leading and dodging.
   - `mixed-hitscan-and-projectile`: Hitscan precision weapons paired with projectile launchers and dodgeable enemy plasma.
   - `ballistic-drop-sim`: Gravity arc and travel time rewarding range estimation.
3. **Sustain Loop (`sustainLoop`)** — What pulls players into danger or pushes them behind cover?
   - `aggressive-kill-siphon`: Close-range kills or finishers burst health/armor back directly (ULTRAKILL blood-heal / DOOM glory kills).
   - `arena-health-armor-pickups`: Map-control loops racing across jump-pads to collect respawning medkits and armor shards.
   - `regenerating-shield-cover`: Brief cover pauses restore shields, creating peek-and-push encounter waves.
   - `scarcity-medkit-inventory`: Finite medical supplies driving tense resource conservation.
4. **Loadout Structure (`loadoutStructure`)** — How does the player rotate weapons?
   - `full-weapon-wheel`: Carry an entire arsenal simultaneously with hotkeys encouraging rapid weapon-combo swaps.
   - `two-gun-tactical-slots`: Hard two-weapon limit forcing deliberate role pairing (close + long range).
   - `single-modular-weapon`: One evolving chassis with instant fire-mode toggles.
   - `consumable-discard-weapons`: Picked-up weapons have finite charges and can be burned for traversal skills (Neon White).

## Stage 2: Tuning & Feel Knobs

Dial in gun punch, weapon-swap speed, and mid-air movement flow:

- **`aimDownSightsModel`** (`hipfire-only`, `alt-fire-weapon-mod`, `precision-ads-zoom`, `tactical-ads-accuracy-gate`, default `alt-fire-weapon-mod`): Movement shooters thrive on accurate hipfire plus expressive alt-fires; tactical shooters lean on `precision-ads-zoom` or `tactical-ads-accuracy-gate`.
- **`recoilPatternStyle`** (`minimal-arcade-kick`, `predictable-spray-pattern`, `random-cone-bloom`, `visual-punch-only`, default `minimal-arcade-kick`): Keep viewmodel kick lively without fighting the player's mouse in fast arena shooters.
- **`weakpointMultiplier`** (`1–5`, default `2`): `2.0x–2.5x` rewards crisp headshots or glowing core pops with distinct metallic chime feedback.
- **`airControlFactor`** (`0–1`, default `0.75`): High values (`0.7–1.0`) enable joyful mid-air dodging and Quake/ULTRAKILL strafe feel; low values (`0.15–0.3`) enforce grounded peeking.
- **`weaponSwapMs`** (`50–1200`, default `220`): Sub-`250ms` swaps unlock high-skill weapon-juggling combos; `500–800ms` gives heavy weapons deliberate risk.
- **`mobilityTechVerbs`** (`dash`, `crouch-slide`, `slam-drop`, `wall-jump`, `rocket-impulse`, `grapple-whiplash`, default `["dash", "crouch-slide"]`): Layer 1–3 synergistic movement abilities that connect arena elevation.
- **`uniqueTwist` / `notes`**: Document standout mechanics (e.g., shooting tossed coins for auto-ricochet crits, punching shotgun shells mid-air, or burning ammo cards as air dashes).

## Quick Presets

### Hyper-Kinetic Arena Shooter (ULTRAKILL / DOOM-style)

```json
{
  "movementTechProfile": "boomer-shooter-high-speed",
  "ballisticsModel": "mixed-hitscan-and-projectile",
  "sustainLoop": "aggressive-kill-siphon",
  "loadoutStructure": "full-weapon-wheel",
  "aimDownSightsModel": "alt-fire-weapon-mod",
  "recoilPatternStyle": "visual-punch-only",
  "weakpointMultiplier": 2.2,
  "airControlFactor": 0.9,
  "weaponSwapMs": 140,
  "mobilityTechVerbs": ["dash", "crouch-slide", "slam-drop", "wall-jump"],
  "uniqueTwist": "Close-range kills shower blood-siphon healing directly onto the player while tossing a coin alt-fire ricochets hitscan shots straight into weakpoints."
}
```

### Speedrun Card-Parkour Shooter (Neon White-style)

```json
{
  "movementTechProfile": "speedrun-card-boost",
  "ballisticsModel": "hitscan-primary",
  "sustainLoop": "arena-health-armor-pickups",
  "loadoutStructure": "consumable-discard-weapons",
  "aimDownSightsModel": "alt-fire-weapon-mod",
  "recoilPatternStyle": "minimal-arcade-kick",
  "weakpointMultiplier": 2.0,
  "airControlFactor": 0.85,
  "weaponSwapMs": 80,
  "mobilityTechVerbs": ["dash", "crouch-slide", "slam-drop"],
  "uniqueTwist": "Every picked-up weapon card can either fire bullets or be discarded instantaneously as a double-jump, air-dash, or downward stomp boost."
}
```

## One-Shot Guardrails

- **Arena Scope:** Build **1 multi-tier vertical greybox arena** (ground floor, 2 elevated catwalks connected by jump-pads/ramps, 3 wave triggers) or **1 30-second linear speedrun course**.
- **Weapon Budget:** Implement **2 sharply differentiated guns** (e.g., snappy hitscan revolver + punchy close-range shotgun or rocket launcher) with distinct reload/alt-fire loops and procedural viewmodel kick.
- **Enemy Budget:** Ship **2–3 silhouette-distinct targets**: a glowing-head ranged turret firing dodgeable plasma orbs, a fast melee pursuer, and a tall heavy target with an obvious weakpoint sphere.
- **Immediate Feel:** Include Pointer Lock onboarding banner, dynamic crosshair bloom/hitmarkers (flashing red on kill), directional damage vignette, and synthesized punchy gunshot/hit audio.

## Common AI Prototyping Pitfalls

1. **Pointer Lock & Escape Recovery Broken:** In browser 3D prototypes (Three.js / WebGL), failing to pause simulation cleanly when `pointerlockchange` unlocks—or failing to re-acquire lock on canvas click—leaves the player stuck staring at walls. *Fix:* Bind a crisp click-to-resume overlay directly to `document.pointerLockElement`.
2. **Unclamped Pitch & Gimbal Flip:** Allowing vertical mouse pitch past `+/- 89°` flips the view upside down and inverts horizontal turning. *Fix:* Apply yaw around world `+Y` and clamp pitch strictly to `[-1.52, 1.52]` radians in `YXZ` Euler order.
3. **Hitscan Shooting From Gun Mesh Instead of Center Crosshair:** Casting rays from the offset right-hand viewmodel makes close-range shots miss whatever sits squarely inside the crosshair. *Fix:* Always raycast damage from the exact center camera ray, and draw cosmetic tracer lines from the muzzle to the ray hit point.
4. **Wall-Sticking Capsule Physics:** Naive zeroing of velocity on wall collision freezes the player whenever they strafe diagonally into a wall. *Fix:* Project velocity along the wall normal (`v -= dot(v, n) * n`) so players glide smoothly along corridor walls.
5. **Unfair Hitscan Enemies:** Instant-hit enemy guns feel invisible and frustrating in a movement shooter. *Fix:* Make enemy attacks either readable glowing projectiles the player can strafe-dodge or telegraph hitscan snipers with a bright tracking laser + `650ms` charge lock before firing.

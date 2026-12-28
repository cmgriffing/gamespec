# Beat 'Em Up (`beat-em-up`)

- **Family:** `action-movement` (Action & Movement)
- **Roles:** `primary`, `mini-game`
- **Example Games:** Streets of Rage 4, Castle Crashers, TMNT: Shredder's Revenge
- **Pairs Well With:** `roguelike-roguelite`, `action-rpg`, `rhythm`
- **Suggested Mini-Games:** `timing-bar-qte`, `arcade-bounce-pinball`, `haggling-shop`
- **Schema:** `schemas/genres/beat-em-up.schema.json`

## Stage 1: Core Loop Questions

Define the fighting plane, crowd-control toolbox, panic-special cost, and stage progression flow:

1. **Arena Lane Model (`arenaLaneModel`)** — How do characters move in space and align punches?
   - `belt-scroll-2-5d-plane`: Classic side-view street with walkable vertical depth (`X` horizontal + `Z` depth + `Y` jump height) (Streets of Rage 4 / TMNT).
   - `flat-2d-side-arena`: Pure single-plane horizontal brawling eliminating Z-alignment misses while emphasizing jumps and cross-ups.
   - `isometric-brawl-yard`: Angled 45-degree arena for spacious multi-directional herding.
   - `3d-arena-brawler`: Full 3D street or room brawling with free movement.
2. **Crowd Control Kit (`crowdControlKit`)** — Which signature verbs keep packs of enemies under control? (Pick 1+.)
   - `grab-and-throw`: Walking into stunned/close foes to slam or bowl them through the crowd.
   - `launcher-air-juggle`: Uppercut launchers suspending foes for extended aerial combo chains.
   - `wall-bounce-slam`: Smashing enemies into screen edges so they rebound back for follow-up hits (Streets of Rage 4).
   - `crowd-clear-special`: Invincible 360-degree spin or burst escaping surrounds.
   - `dodge-roll-weave`: Quick i-frame roll repositioning to the outside edge of a mob.
   - `ground-otg-pickup`: Striking or scooping downed enemies to extend combos briefly.
3. **Special Move Cost (`specialMoveCost`)** — What keeps the invincible crowd-clear button tense rather than spam-free?
   - `recoverable-hp-drain`: Costs green temporary health that heals back if you keep attacking without getting hit—high-risk, high-aggression genius (Streets of Rage 4).
   - `combo-built-super-meter`: Landing clean chains fills a meter fueling armored/invincible supers (TMNT).
   - `fixed-cooldown`: Simple timer-gated panic button suitable for brisk arcade slices.
   - `limited-star-charges`: Collectible finite screen-clear charges saved for bosses or heavy waves.
4. **Encounter Pacing (`encounterPacing`)** — How do fights gate progress down the stage?
   - `go-arrow-screen-locks`: Camera locks at distinct arena zones until the wave clears, flashing a pulsing "GO ->" arrow.
   - `continuous-scrolling-waves`: Non-stop forward push with enemies streaming onto screen without hard walls.
   - `single-arena-round-clear`: Enclosed ring with escalating survival rounds and crate drops.

## Stage 2: Tuning & Feel Knobs

Craft crunchy impact, generous Z-alignment, and fair crowd AI:

- **`zLaneHitTolerancePx`** (`4–64`, default `18`): The secret to great 2.5D brawlers—make the player's Z-depth attack reach slightly *more generous* (`16–24px`) than enemy hit reach (`10–14px`) so punches never feel weirdly misaligned.
- **`maxSimultaneousAttackers`** (`1–6`, default `2`): Enforces an AI attack token cap so at most 1–2 goons actively swing while others circle, flank, or taunt at midrange.
- **`juggleGravityDecay`** (`0.1–2`, default `0.85`): Increases downward fall speed slightly with each consecutive aerial hit so wall-bounce juggles feel thrilling yet naturally terminate.
- **`pickupTypes`** (`healing-food`, `melee-weapons`, `throwables`, `score-treasure`, `super-orbs`, default `["healing-food", "melee-weapons"]`): Trash cans and crates dropping a floor turkey or steel pipe punctuate fight pacing.
- **`knockdownIFramesMs`** (`200–2000`, default `750`): Grants brief flashing wakeup protection after hitting the mat so enemies cannot infinitely stun-lock the player.
- **`comboTimerSeconds`** (`1–10`, default `3.5`): Keeps the "OUT OF THIS WORLD! 24 HITS" score tally alive while dashing between remaining goons.
- **`uniqueTwist` / `notes`**: Document standout hooks (e.g., bowling enemies into neon vending machines, catching enemy thrown weapons mid-air, or duo tag-team assists).

## Quick Presets

### Modern Technical Street Brawler (Streets of Rage 4-style)

```json
{
  "arenaLaneModel": "belt-scroll-2-5d-plane",
  "crowdControlKit": ["grab-and-throw", "launcher-air-juggle", "wall-bounce-slam", "crowd-clear-special"],
  "specialMoveCost": "recoverable-hp-drain",
  "encounterPacing": "go-arrow-screen-locks",
  "zLaneHitTolerancePx": 20,
  "maxSimultaneousAttackers": 2,
  "juggleGravityDecay": 0.9,
  "pickupTypes": ["healing-food", "melee-weapons", "throwables"],
  "knockdownIFramesMs": 800,
  "comboTimerSeconds": 4,
  "uniqueTwist": "Spending recoverable green HP on defensive specials lets players earn every point back by extending wall-bounce juggle chains."
}
```

### Fast Arcade Co-op Chaos (TMNT / Castle Crashers-style)

```json
{
  "arenaLaneModel": "belt-scroll-2-5d-plane",
  "crowdControlKit": ["grab-and-throw", "launcher-air-juggle", "crowd-clear-special", "dodge-roll-weave"],
  "specialMoveCost": "combo-built-super-meter",
  "encounterPacing": "go-arrow-screen-locks",
  "zLaneHitTolerancePx": 24,
  "maxSimultaneousAttackers": 3,
  "juggleGravityDecay": 0.75,
  "pickupTypes": ["healing-food", "score-treasure", "super-orbs"],
  "knockdownIFramesMs": 900,
  "comboTimerSeconds": 3.5,
  "uniqueTwist": "Throwing a stunned goon straight toward the screen sends them flying into the camera glass for bonus crowd-scatter shockwaves."
}
```

## One-Shot Guardrails

- **Stage Slice:** Build **1 scrolling street block** with **3 screen-lock encounters** (Wave 1 basic thugs -> Wave 2 flankers + breakable weapon/food crate -> Wave 3 armored mini-boss with henchmen) and a pulsing "GO ->" prompt between zones.
- **Player Kit:** Implement **1 crunchy 4-hit jab-jab-uppercut-knockdown combo**, **1 grab-and-throw** (auto-grab on close walk-in or grab button), **1 jump kick**, and **1 invincible crowd-clear special**.
- **Juice Priorities:** Impact hitstop (`40ms` light / `90ms` finisher), enemy flash + launch arc + ground bounce dust, distinct ground shadow ovals anchoring every actor's exact `(X, Z)` foot coordinate, and bold combo-counter readout.
- **Enemy Budget:** Ship **3 clear visual silhouettes**: basic puncher, fast dashing flanker, and armored grappler/heavy.

## Common AI Prototyping Pitfalls

1. **Conflating Screen Y With Depth Z and Jump Height:** Trying to run 2.5D belt-scrolling with plain 2D `(x, y)` coordinates breaks jumping completely—enemies punch players out of the sky or shadows float up with feet. *Fix:* Model every actor in `(x, z, altitude)` where ground shadow draws at `(x, z)` and visual body draws at `(x, z - altitude)`.
2. **Broken Depth Sorting (Y/Z Draw Order):** Characters lower down the street drawing *behind* characters farther up destroys spatial depth instantly. *Fix:* Sort all grounded entities and props ascending by `z` every frame right before rendering.
3. **Frustratingly Thin Z-Plane Hit Detection:** Requiring `|z1 - z2| < 4px` makes players whiff endlessly right beside enemies. *Fix:* Use generous `zLaneHitTolerancePx` (`16–24px`) for player strikes and render crisp dark foot shadows so exact `z` alignment is effortlessly readable.
4. **Enemy Clump Sync-Punching:** Without flanking slots and an attack token cap, 5 enemies walk onto the same `(x, z)` pixel and punch the player simultaneously for instant death. *Fix:* Assign enemies distinct left/right approach slots offset from the player and restrict active swings to `maxSimultaneousAttackers`.
5. **Missing Hitstop & Knockback Separation:** Punches that only decrement HP bars with zero freeze-frame or knockback feel like slapping wet cardboard. *Fix:* Apply per-hit micro-hitstop (`40–85ms`), slide enemies cleanly backward along `X`, and knock down on the combo ender so every string has rhythm and breathing room.

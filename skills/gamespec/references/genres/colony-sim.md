# Colony Sim (`colony-sim`)

- **Family:** Sim, Sandbox & Management (`sim-sandbox-management`)
- **Roles:** `primary`
- **Example Games:** RimWorld, Oxygen Not Included, Cult of the Lamb
- **Pairs Well With:** `city-base-builder`, `survival-crafting`, `roguelike-roguelite`, `top-down-action`
- **Suggested Mini-Games:** `crafting-forging`, `fishing-foraging`, `time-management-cooking`, `haggling-shop`
- **Schema:** `schemas/genres/colony-sim.schema.json`

Indirect agent management through task priorities, needs/mood simulation, emergent crises, and base survival.

## Stage 1: Core Loop Questions

1. **How does the player indirectly steer autonomous colonists?** (`commandModel`)
   - `priority-matrix` — grid assigning 1–N priority numbers per colonist × task type (*RimWorld* / *Oxygen Not Included*)
   - `job-role-assignments` — assign each colonist one dedicated class/station (Cook, Miner, Builder)
   - `zone-and-bill-orders` — designate harvest areas, stockpiles, and workbench production quotas while colonists self-allocate
   - `hybrid-priority-and-direct-draft` — autonomous daily work with an emergency "draft" toggle for direct crisis positioning

2. **Which core need gauges interrupt work and drive colonist mood?** (`colonistNeeds`, pick `2`–`8`)
   - Options: `hunger`, `sleep`, `temperature`, `oxygen`, `hygiene`, `recreation`, `social`, `comfort`, `faith-devotion`, `safety`
   - *Tip:* Start Slice 1 with 3 tight needs (e.g., `hunger`, `sleep`, `recreation` or `hunger`, `oxygen`, `temperature`) so their tug-of-war is immediately observable.

3. **What director paces external or systemic crises?** (`crisisDirector`)
   - `escalating-waves` — scheduled threats rising steadily in intensity
   - `wealth-scaled-storyteller` — event severity adapts dynamically to colony resources and recent losses
   - `environmental-cycles` — heatwaves, blights, cold snaps, or toxic fallout forcing preparedness
   - `cascading-internal-failures` — pressure builds from base thermodynamics, disease, or resource exhaustion
   - `cozy-low-threat` — mild hiccups and visitor events rather than lethal wipe risks

4. **How many colonists start the settlement?** (`startingColonistCount`, `1`–`20`, default `4`)
   - `3`–`5` is the sweet spot: enough to specialize tasks and trigger social/priority bottlenecks without drowning the player in portraits.

## Stage 2: Tuning & Feel Knobs

- **`moodBreakdownModel`** (`"none" | "efficiency-debuff-only" | "mental-breaks-nonlethal" | "destructive-or-mutiny-breaks"`, default `"mental-breaks-nonlethal"`): Emergent consequence when unmet needs collapse mood (e.g., binge eating, wandering dazed, or sabotaging equipment).
- **`traitAndSkillDepth`** (`"uniform-workers" | "archetype-roles" | "numeric-skills-with-passions" | "procedural-backstories-and-quirks"`, default `"numeric-skills-with-passions"`): How strongly individual colonists differ in work speed, preferences, and emergent drama.
- **`haulingAndStorageModel`** (`"global-shared-pool" | "physical-stockpile-zones" | "typed-containers-and-spoilage"`, default `"physical-stockpile-zones"`): Determines whether logistics bottlenecks are real physical hauling jobs or abstracted away.
- **`socialRelationships`** (`boolean`, default `true`): Enables colonist friendships, rivalries, and shared dining/recreation morale boosts.
- **`deathAndReplacement`** (`"no-death-incapacitated" | "permanent-death-recruitable" | "permanent-death-scarce" | "revivable-at-cost"`, default `"permanent-death-recruitable"`): Lethality stakes and how players recover from tragedies.
- **`maxPriorityLevels`** (`integer`, `2`–`9`, default `4`): Number of discrete priority ranks in the job scheduler (`1` highest to `N` lowest, plus disabled).
- **`uniqueTwist`** (`string`, optional): Signature colonist biology, cult devotion system, or environmental physics rule.
- **`notes`** (`string`, optional): Additional job-reservation, pathfinding, or AI state-machine notes.

## Quick Presets

### Preset 1: Frontier Crash-Landing (Classic Storyteller Survival)

```json
{
  "commandModel": "hybrid-priority-and-direct-draft",
  "colonistNeeds": ["hunger", "sleep", "temperature", "recreation"],
  "crisisDirector": "wealth-scaled-storyteller",
  "startingColonistCount": 3,
  "moodBreakdownModel": "mental-breaks-nonlethal",
  "traitAndSkillDepth": "numeric-skills-with-passions",
  "haulingAndStorageModel": "physical-stockpile-zones",
  "socialRelationships": true,
  "deathAndReplacement": "permanent-death-recruitable",
  "maxPriorityLevels": 4,
  "uniqueTwist": "Every colonist carries one hidden phobia (darkness, fire, blood, cramped rooms) revealed only when first exposed to it."
}
```

### Preset 2: Sealed Asteroid Habitat (Internal-Cascade Engineering)

```json
{
  "commandModel": "priority-matrix",
  "colonistNeeds": ["oxygen", "hunger", "sleep", "hygiene"],
  "crisisDirector": "cascading-internal-failures",
  "startingColonistCount": 4,
  "moodBreakdownModel": "efficiency-debuff-only",
  "traitAndSkillDepth": "archetype-roles",
  "haulingAndStorageModel": "typed-containers-and-spoilage",
  "socialRelationships": false,
  "deathAndReplacement": "permanent-death-scarce",
  "maxPriorityLevels": 5,
  "uniqueTwist": "Oxygen and CO2 diffuse tile-by-tile through open doors, so sealing airlocks can save the base while trapping an unlucky worker inside."
}
```

## One-Shot Guardrails

- **Start with 3–5 colonists and 4–5 task categories** (`Harvest`, `Build`, `Haul`, `Cook`, `Heal/Maintain`) so the priority matrix fits in one compact drawer.
- **Cap active needs to 3–4 bars** in Slice 1 (`hunger`, `sleep`, plus 1–2 theme-defining needs) and show the colonist's current intent label/icon right above their head (`"Hauling Wood"`, `"Seeking Bed"`, `"Starving!"`).
- **Keep map size to ~24x24 – 36x36 tiles** with simple A* grid pathfinding and 1 single elevation layer.
- **Build 1 concrete crisis loop** (e.g., Cold Snap every 3 minutes or Raider duo) to prove indirect management holds up under stress.
- **Defer** multi-floor z-levels, complex medical limb/organ charts, diplomacy factions, and full genetic/family trees.

## Common AI Prototyping Pitfalls

1. **Task Thrashing & Infinite Ping-Pong:** Colonists oscillate every frame between two tasks (e.g., hauling wood vs. eating) because utility scores flip mid-walk. **Fix:** Implement explicit **task commitment + hysteresis**: once a colonist claims a task, lock it until completion, cancellation, or a critical need emergency (`<15%`), and require needs to refill past `75%` before releasing self-care mode.
2. **Duplicate Job Claiming (Clumping):** All 4 colonists walk across the map to chop the same single tree or pick up the same meal because items aren't reserved. **Fix:** Maintain a central `jobReservations` map keyed by target entity/tile so a claimed task is hidden from other agents until finished or dropped.
3. **Unreachable-Tile Infinite Loops:** A colonist keeps picking an unreachable job behind a wall, burning CPU on failed A* every tick and starving in place. **Fix:** Mark failed task targets with a per-agent cooldown timestamp (e.g., 5 seconds) and clear invalidation only when map walkability changes.
4. **Opaque Agent Intent:** Watching dots wander around without knowing *why* nobody is building the wall frustrates players immediately. **Fix:** Show a floating action glyph + clickable inspector card listing current task, active need bars, and the exact blocker (`"Waiting for 4 Wood"` or `"Sleeping"`).

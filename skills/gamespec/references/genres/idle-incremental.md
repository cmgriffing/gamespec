# Idle & Incremental (`idle-incremental`)

- **Family:** Sim, Sandbox & Management (`sim-sandbox-management`)
- **Roles:** `primary`, `overlay`, `mini-game`
- **Example Games:** Cookie Clicker, Universal Paperclips, Nodebuster
- **Pairs Well With:** `automation-factory`, `management-tycoon`, `roguelike-roguelite`, `bullet-heaven`
- **Suggested Mini-Games:** `dice-slot-engine`, `timing-bar-qte`, `fishing-foraging`
- **Schema:** `schemas/genres/idle-incremental.schema.json`

Compounding generators, exponential upgrade curves, unlockable automation, and prestige reset multipliers.

## Stage 1: Core Loop Questions

1. **What mathematical growth curve drives upgrades and generators?** (`primaryCurve`)
   - `linear-stepped` — steady, readable increments suited for compact finite runs
   - `polynomial-tiers` — nested generators producing generators (e.g., Tier 2 produces Tier 1)
   - `exponential-compounding` — classic exponential cost walls broken by milestone multipliers (*Cookie Clicker*)
   - `logistic-phase-shifts` — S-curves that plateau until a paradigm-shifting unlock opens a new system (*Universal Paperclips*)
   - `hyper-exponential-multipliers` — rapid synergy stacking across orders of magnitude (`1e30+`)

2. **How much active player interaction vs. passive background accumulation drives income?** (`activeVsPassiveRatio`)
   - `pure-idle-management` — player allocates resources and toggles strategies while income ticks autonomously
   - `hybrid-click-and-generators` — manual clicking kickstarts early economy before passive generators dominate
   - `active-burst-idle-cooldown` — high-output active surges alternating with idle recharge/accumulation
   - `active-micro-loop-driven` — short tactile active runs (15–60s) funding an escalating incremental upgrade tree (*Nodebuster*)

3. **What meta-reset / prestige layer converts progress into compounding multipliers?** (`prestigeResetLayer`)
   - `none-finite-ending` — straight forward unfolding arc to a deliberate ending with no full wipes
   - `single-soft-reset-currency` — one clean prestige layer yielding permanent multiplier shards
   - `multi-layer-nested-prestige` — Tier 1 resets feed Tier 2 resets with new rulesets
   - `branching-skill-tree-resets` — short runs feed an expanding node graph of transformative perks

4. **What is the macro progression arc?** (`progressionArc`)
   - `endless-number-go-up` — open-ended optimization chasing ever-higher orders of magnitude
   - `finite-narrative-phases` — unfolding story stages culminating in a climax/ending
   - `short-session-run-completion` — tight 15–90 minute arc designed to feel electrifying start to finish
   - `tiered-system-unfolding` — minimalist UI that progressively reveals new tabs, markets, or automata

## Stage 2: Tuning & Feel Knobs

- **`offlineProgress`** (`"none" | "full-rate-capped" | "reduced-rate-capped" | "banked-time-speedup"`, default `"reduced-rate-capped"`): Controls how away time is credited; `"banked-time-speedup"` lets returning players spend stored `2x`/`5x` turbo time interactively.
- **`automationUnlocks`** (`array` of `"auto-clicker" | "auto-buyer" | "auto-collector" | "auto-prestige" | "smart-priority-rules"`, default `["auto-clicker", "auto-buyer"]`): Turns early manual friction into thrilling earned automation rewards.
- **`costGrowthBase`** (`number`, `1.05`–`3.0`, default `1.15`): Standard generator cost multiplier per unit (`cost = baseCost * costGrowthBase^owned`); `1.12–1.18` feels smooth and classic, `>1.3` feels sharper and milestone-gated.
- **`numberFormatting`** (`"standard-commas" | "short-suffixes" | "scientific-notation" | "engineering-notation"`, default `"short-suffixes"`): Keeps escalating magnitudes scannable (`1.42M`, `8.75B`, `1.2e18`).
- **`activeBonusEvents`** (`boolean`, default `true`): Timed golden sparks, combos, or surge buttons that reward attentive eyes without punishing idle players.
- **`targetFirstPrestigeMinutes`** (`integer`, `2`–`240`, default `15`): Pacing anchor for when the first major reset or paradigm shift arrives; keep it `4`–`12` minutes for a prototype slice!
- **`uniqueTwist`** (`string`, optional): Signature unfolding hook, tactile active mini-arena, or surreal narrative shift.
- **`notes`** (`string`, optional): Additional formula curves, prestige math (`sqrt(lifetime / threshold)`), or big-number notes.

## Quick Presets

### Preset 1: Unfolding Paperclip Engine (Narrative Phase-Shift Incremental)

```json
{
  "primaryCurve": "logistic-phase-shifts",
  "activeVsPassiveRatio": "hybrid-click-and-generators",
  "prestigeResetLayer": "none-finite-ending",
  "progressionArc": "finite-narrative-phases",
  "offlineProgress": "none",
  "automationUnlocks": ["auto-clicker", "auto-buyer", "smart-priority-rules"],
  "costGrowthBase": 1.18,
  "numberFormatting": "short-suffixes",
  "activeBonusEvents": true,
  "targetFirstPrestigeMinutes": 8,
  "uniqueTwist": "Every time production hits a new order of magnitude, a previously static word in the UI becomes a live resource or market slider."
}
```

### Preset 2: Active Micro-Run Node Smasher (Short-Session Skill-Tree Incremental)

```json
{
  "primaryCurve": "exponential-compounding",
  "activeVsPassiveRatio": "active-micro-loop-driven",
  "prestigeResetLayer": "branching-skill-tree-resets",
  "progressionArc": "short-session-run-completion",
  "offlineProgress": "banked-time-speedup",
  "automationUnlocks": ["auto-collector", "auto-buyer"],
  "costGrowthBase": 1.25,
  "numberFormatting": "short-suffixes",
  "activeBonusEvents": true,
  "targetFirstPrestigeMinutes": 4,
  "uniqueTwist": "Players spend 20-second active cursor-sweeping runs shattering floating resource nodes, then invest yields into a spatial skill tree that visibly transforms the arena."
}
```

## One-Shot Guardrails

- **Cap Slice 1 to 1 primary currency + 1 prestige/phase currency, 4–5 generators, and 8–12 meaningful upgrades** (including 1–2 automation unlocks and 1 game-changing milestone multiplier).
- **Hide locked tabs/systems until ~70% of their unlock threshold** (progressive disclosure) so the opening screen feels clean and mysterious, then blossoms into wonder.
- **Tune the first 5 minutes for zero dead walls**: players should afford a fresh purchase every 10–25 seconds early on and hit the first big phase shift or prestige preview within 4–8 minutes.
- **Include Buy `1x / 10x / Max` toggles** and show exact `+/sec` contribution delta on every upgrade tooltip.
- **Defer** arbitrary-precision BigInt/BreakInfinity libraries (`1e10000`), 5 nested prestige tiers, and cloud save sync unless Slice 1 actually crosses `1e308`.

## Common AI Prototyping Pitfalls

1. **Flat Arithmetic Walls (No Multiplicative Breakpoints):** AI prototypes often give generators linear `+1/sec` output against exponential `1.15^n` cost without milestone multipliers (`2x` at 10/25/50 owned), causing progress to stall permanently at minute 3. **Fix:** Pair every exponential cost curve with explicit step-function multipliers (doubling milestones, synergy upgrades, and prestige scaling) and verify time-to-next-upgrade stays under 45 seconds in Slice 1.
2. **Stalled Background Tabs (`requestAnimationFrame` Trap):** Accumulating resources strictly inside `requestAnimationFrame` freezes passive income completely whenever the user switches browser tabs. **Fix:** Compute elapsed delta from `Date.now()` / `performance.now()` timestamps with a fixed simulation step (and clamp/integrate offline delta on visibility resume).
3. **Floating-Point Flicker & Unformatted `1234567.89000001` UI:** Displaying raw JS floats causes vibrating layout widths and unreadable strings. **Fix:** Use `font-variant-numeric: tabular-nums` on every counter and route all displayed numbers through one clean formatter (`1.24K`, `4.82M`, `3.10B`).
4. **Silent Upgrades Without Tactile Dopamine:** Clicking a generator button that only increments a text label misses the entire emotional core of incrementals. **Fix:** Add floating `+N` popups, smooth animated fill bars toward the next unlock, crisp pitch-escalating synth chimes, and visual generator representations on canvas.

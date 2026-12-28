# Management & Tycoon (`management-tycoon`)

- **Family:** Sim, Sandbox & Management (`sim-sandbox-management`)
- **Roles:** `primary`, `overlay`
- **Example Games:** Game Dev Tycoon, Two Point Hospital, Dave the Diver (Sushi Bar)
- **Pairs Well With:** `time-management-cooking`, `city-base-builder`, `farming-life-sim`, `extraction`
- **Suggested Mini-Games:** `haggling-shop`, `time-management-cooking`, `inspection-paperwork`, `inventory-packing`
- **Schema:** `schemas/genres/management-tycoon.schema.json`

Economic inflows/outflows, staffing, pricing, customer demand, and bottleneck optimization.

## Stage 1: Core Loop Questions

1. **What business or operation is the player running?** (`businessDomain`)
   - `venue-service` — restaurants, bars, spas, or hospitality floors serving walk-in guests
   - `retail-shop` — stocking shelves, setting margins, and clearing checkout lines
   - `studio-production` — shipping iterative creative or technical projects on deadlines
   - `transport-network` — routing vehicles, lines, and cargo capacity across stops
   - `healthcare-facility` — triaging patients across diagnosis and treatment rooms
   - `entertainment-park` — balancing rides, foot traffic, queues, and impulse concessions
   - `hybrid-enterprise` — dual-phase operations (e.g., daytime sourcing + nighttime service)

2. **How does operational output turn into cash flow?** (`revenueModel`)
   - `per-customer-service` — direct payout per completed guest visit
   - `goods-margin` — wholesale buy low, retail sell high with inventory turnover risk
   - `project-releases` — lumpy launch payouts scored by quality and market hype
   - `subscription-recurring` — predictable periodic billing threatened by churn
   - `ticket-and-upsell` — entry fee plus secondary impulse purchases on-site
   - `contract-milestones` — staged payouts tied to completing client SLAs

3. **What is the #1 operational bottleneck the player diagnoses moment to moment?** (`primaryBottleneck`)
   - `customer-queues` — wait times spike and guests walk out angry
   - `staff-capacity` — skilled workers tire out or get overloaded across stations
   - `supply-inventory` — hot items stock out or perishable stock spoils unsold
   - `floor-layout` — congestion and long walking distances throttle throughput
   - `cashflow-runway` — rent, payroll, and restock costs outpace incoming revenue
   - `reputation-demand` — keeping stars/hype high enough to fill seats profitably

4. **What loss condition gives management choices real stakes?** (`failureCondition`)
   - `bankruptcy` — cash reserves drop below zero (or credit limit) at cycle close
   - `reputation-collapse` — rating falls below survival threshold and demand dries up
   - `debt-deadline` — failing to meet a recurring loan/rent payment target
   - `inspection-shutdown` — failing compliance, cleanliness, or quality audits
   - `none-sandbox` — cozy no-fail sandbox driven by profit milestones and expansion

## Stage 2: Tuning & Feel Knobs

- **`pricingControl`** (`"fixed-catalog" | "per-item-sliders" | "dynamic-tiers" | "demand-negotiation"`, default `"per-item-sliders"`): Controls how directly players trade profit margin against demand elasticity.
- **`staffModel`** (`"none-solo" | "generic-slots" | "named-traits-and-fatigue" | "shift-scheduled-specialists"`, default `"named-traits-and-fatigue"`): Depth of hiring, wages, burnout, and training mechanics.
- **`demandVolatility`** (`"steady" | "day-cycle-rushes" | "seasonal-trends" | "event-shocks"`, default `"day-cycle-rushes"`): Shapes whether traffic is calm and predictable or spiked by rush hours and trend shifts.
- **`startingRunwayCycles`** (`integer`, `1`–`30`, default `5`): Cycles of fixed upkeep covered by starting cash with zero revenue; lower values feel tense, higher values invite experimentation.
- **`loanAndDebtMechanics`** (`boolean`, default `true`): Enables emergency financing with interest payments so cash crunches become strategic dilemmas rather than instant dead-ends.
- **`feedbackCharts`** (`array` of `"cashflow-ledger" | "queue-heatmap" | "customer-thought-bubbles" | "margin-breakdown" | "reputation-trend" | "bottleneck-alerts"`, default `["cashflow-ledger", "customer-thought-bubbles", "bottleneck-alerts"]`): Visual diagnostic cues that make economic causality immediately legible.
- **`uniqueTwist`** (`string`, optional): Signature economic hook (e.g., rival sabotage, cursed clientele, dynamic supply auctions).
- **`notes`** (`string`, optional): Freeform balancing ratios, wage curves, or simulation notes.

## Quick Presets

### Preset 1: Late-Night Ramen Counter (Tight Venue Optimization)

```json
{
  "businessDomain": "venue-service",
  "revenueModel": "per-customer-service",
  "primaryBottleneck": "customer-queues",
  "failureCondition": "debt-deadline",
  "pricingControl": "per-item-sliders",
  "staffModel": "named-traits-and-fatigue",
  "demandVolatility": "day-cycle-rushes",
  "startingRunwayCycles": 4,
  "loanAndDebtMechanics": true,
  "feedbackCharts": [
    "cashflow-ledger",
    "customer-thought-bubbles",
    "bottleneck-alerts"
  ],
  "uniqueTwist": "Midnight salaryman rush doubles tips for hot bowls served under 20 seconds, but noisy drunk regulars lower neighbor reputation if unseated quickly."
}
```

### Preset 2: Indie Micro-Studio Tycoon (Project Release Cycles)

```json
{
  "businessDomain": "studio-production",
  "revenueModel": "project-releases",
  "primaryBottleneck": "cashflow-runway",
  "failureCondition": "bankruptcy",
  "pricingControl": "dynamic-tiers",
  "staffModel": "shift-scheduled-specialists",
  "demandVolatility": "seasonal-trends",
  "startingRunwayCycles": 6,
  "loanAndDebtMechanics": true,
  "feedbackCharts": [
    "cashflow-ledger",
    "margin-breakdown",
    "reputation-trend"
  ],
  "uniqueTwist": "Every shipped project spawns live community bug tickets that either drain next-project dev velocity or earn long-tail cult reputation when patched."
}
```

## One-Shot Guardrails

- **Cap SKUs / services to 3–5 items** in Slice 1 (e.g., cheap high-volume, balanced staple, high-margin luxury) so pricing elasticity is actually noticeable.
- **Cap staff archetypes to 2–3 roles** (e.g., Prep, Service, Janitor) and keep maximum headcount under 8 in the opening slice.
- **Limit operating cycle duration to 60–120 seconds** followed by a crisp end-of-cycle P&L ledger card (Revenue − COGS − Wages − Rent = Net).
- **Show 1 spatial floor or 1 unified management board**, never nested multi-tab enterprise ERP spreadsheets, for Slice 1.
- **Defer** multi-branch franchises, stock markets, complex HR talent trees, and randomized legal lawsuits to later slices.

## Common AI Prototyping Pitfalls

1. **Invisible Economic Causality (Silent Death Spirals):** AI prototypes often deduct upkeep silently and show a flat number ticking down without explaining *why* profit vanished. **Fix:** Surface a line-item end-of-day ledger plus on-canvas thought bubbles (`"Too pricey!"`, `"Wait too long!"`, `"Out of stock!"`) directly above departing customers.
2. **Broken Elasticity Curves (Infinite Price Exploit):** Naive formulas forget to penalize demand when prices rise, letting players charge $999 for ramen and win immediately. **Fix:** Define an explicit reference price and smooth sigmoid/piecewise demand drop-off above `1.4x` market value, with clear customer pushback icons.
3. **Zero-Friction Money Printing:** Without a real constraint (queue walkouts, restock lead times, or wage overhead), players just spam upgrades linearly. **Fix:** Couple growth to at least one scaling sink (payroll per cycle, equipment maintenance, or spoilage) so expanding prematurely actually hurts margins.
4. **Menu-Only Static Prototypes:** Coding agents sometimes reduce tycoons to 12 HTML buttons with no visible agents or live rhythm. **Fix:** Render visible customer dots/sprites moving through queues and stations so congestion and idle staff can be diagnosed at a glance.

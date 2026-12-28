# Haggling & Shopkeeping (`haggling-shop`)

- **Family:** Social & Micro/Mini-Game (`social-minigame`)
- **Roles:** `primary`, `overlay`, `mini-game`
- **Example Games:** Recettear, Moonlighter, Potionomics
- **Pairs Well With:** `extraction`, `dungeon-crawler`, `management-tycoon`, `deckbuilder`
- **Suggested Mini-Games:** `inspection-paperwork`, `inventory-packing`, `timing-bar-qte`
- **Schema:** `schemas/genres/haggling-shop.schema.json`

Pricing strategy, customer patience reading, counter-offer tension, and shifting market margins—perfect as the daytime economic payoff for dungeon/extraction loot or as a standalone mercantile loop.

## Stage 1: Core Loop Questions

1. **How does the player price and negotiate items?** (`pricingMechanism`)
   - `shelf-price-tag-reactions`: Set shelf price tags up front and read shopper reaction bubbles as they browse (Moonlighter).
   - `turn-based-counter-offer`: Quote a percentage/price at the counter and trade back-and-forth bids (Recettear).
   - `card-or-mood-persuasion`: Play pitch/rapport cards to raise buyer interest while managing stress (Potionomics).
   - `blind-bid-valuation`: Appraise an item's hidden defects/provenance and quote an opening offer (Pawn Stars / Dealer's Life).
   - `slider-sweet-spot-quote`: Fast push-your-luck price slider balancing profit margin against walkout chance.

2. **How do customers telegraph their willingness to pay?** (`customerSignalModel`)
   - `facial-mood-icons`: Instant visual emojis/faces (Sparkling Eyes = Steal, Happy = Fair, Sweat = Steep, Angry = Walkout).
   - `patience-bar-and-barks`: Visible patience meter paired with terse dialogue cues ("Too rich for me!").
   - `hidden-budget-with-tells`: Subtle behavioral tells (eye darting, hesitation, archetype hints) without an explicit meter.
   - `transparent-willingness-range`: Known market band shown up front so skill shifts to trend timing and combo building.

3. **How does fair market value evolve over play?** (`marketDynamics`)
   - `static-base-values`: Fixed anchor prices so players focus purely on customer archetype reads.
   - `supply-demand-saturation`: Selling too many of one item crashes its demand until stock rotates.
   - `daily-trend-events`: Morning headlines spike or tank specific categories ("Plague Scare: Potions +45%!").
   - `reputation-driven-multipliers`: Higher shop prestige unlocks wealthier buyers willing to pay steeper markups.
   - `scarcity-and-stock-rotation`: Rare/one-of-a-kind loot commands auction-style bidding premiums.

4. **What happens when greed pushes a customer to walk out?** (`walkoutConsequence`)
   - `lose-sale-only`: Buyer leaves empty-handed; you keep the item and lose time.
   - `reputation-hit`: Shop rating drops, slowing future foot traffic or shrinking max markup.
   - `customer-cooldown`: That specific buyer refuses to return for several turns/days.
   - `crowd-mood-contagion`: An angry storm-out lowers patience for other shoppers currently in the store.
   - `missed-debt-quota-risk`: Lost revenue directly threatens a looming weekly rent/debt payment (Recettear).

## Stage 2: Tuning & Feel Knobs

- **`maxNegotiationRounds`** (`integer`, 1–8, default `3`): Three counter-offer rounds hits the sweet spot—enough for a bold opener, a read, and a closing compromise without stalling the queue.
- **`fairPriceTolerancePercent`** (`number`, 5–50, default `15`): Margin band around market value considered safe. Wider bands feel forgiving; tight bands (`8–12%`) reward sharp ledger tracking.
- **`sweetSpotMarkupPercent`** (`number`, 5–100, default `25`): Ideal profit margin above base value where customers still smile and combo streaks trigger.
- **`customerArchetypeCount`** (`integer`, 2–12, default `4`): Distinct silhouettes with clear mechanical identities (e.g., Penny-Pincher, Hurried Adventurer, Wealthy Noble, Collector).
- **`displaySlotCount`** (`integer`, 1–24, default `4`): Active shelves or counter slots visible at once. Keep to 3–6 in Slice 1.
- **`comboStreakBonus`** (`boolean`, default `true`): Rewards consecutive near-pin sales with rising tips, XP, or foot-traffic bursts—preventing players from lazily underpricing everything at 90%.
- **`uniqueTwist`** (`string`): Signature mercantile wrinkle (e.g., selling cursed dungeon relics cheaply spreads rumors that mutate tomorrow's customers).

## Quick Presets

### Preset 1: Counter-Offer Debt-Quota Shop (Recettear-Style)
```json
{
  "pricingMechanism": "turn-based-counter-offer",
  "customerSignalModel": "patience-bar-and-barks",
  "marketDynamics": "daily-trend-events",
  "walkoutConsequence": "missed-debt-quota-risk",
  "maxNegotiationRounds": 3,
  "fairPriceTolerancePercent": 12,
  "sweetSpotMarkupPercent": 20,
  "customerArchetypeCount": 4,
  "displaySlotCount": 4,
  "comboStreakBonus": true,
  "uniqueTwist": "Hitting a customer's exact sweet spot on the first quote awards a 'Pin!' combo bonus that fills your rent gauge faster."
}
```

### Preset 2: Shelf-Tag Supply & Demand Boutique (Moonlighter-Style)
```json
{
  "pricingMechanism": "shelf-price-tag-reactions",
  "customerSignalModel": "facial-mood-icons",
  "marketDynamics": "supply-demand-saturation",
  "walkoutConsequence": "reputation-hit",
  "maxNegotiationRounds": 1,
  "fairPriceTolerancePercent": 15,
  "sweetSpotMarkupPercent": 25,
  "customerArchetypeCount": 3,
  "displaySlotCount": 4,
  "comboStreakBonus": false,
  "uniqueTwist": "Every customer reaction auto-logs into your merchant notebook so price discovery compounds across days."
}
```

## One-Shot Guardrails

- **Cap Slice 1 at 4–6 items, 3–4 customer archetypes, and a 2-minute shop day** (or 8–10 customer visits) ending in a clear Daily Ledger summary.
- **Give each customer archetype an unmistakable visual silhouette/badge** and predictable economic personality (e.g., Noble accepts up to +35% but has 2 patience; Bargain Hunter caps at +5% but has 4 patience).
- **Show quick percentage buttons** (`-10%`, `100%`, `+15%`, `+30%`) alongside fine adjustment so negotiation feels snappy, never like typing taxes into a spreadsheet.
- **Defer shop decorating, theft chasing, and supplier crafting** to later slices unless directly tied to the core hypothesis.

## Common AI Prototyping Pitfalls

1. **Optimal dominant strategy of always quoting 100%:** If there's no reward for bold markups and walkouts punish harshly, players just sell everything at base price. *Fix:* Pair a meaningful rent/profit quota or `comboStreakBonus` with clear markup headroom so reading archetypes is required to beat targets.
2. **Unreadable invisible price ranges:** Customers randomly walking out on `+16%` when the previous customer happily paid `+25%` feels broken if archetypes aren't telegraphed. *Fix:* Clearly display customer archetype tags and record past accepted/rejected price anchors in a live item price history widget.
3. **Slow dialogue padding:** Writing multi-sentence LLM-style banter per counter-offer drags a 10-second sale into a 60-second chore. *Fix:* Use punchy 3–6 word barks + instant animated mood icons and crisp coin-clink feedback.
4. **Deadlock when inventory empties mid-day:** If the player sells out early and has to stare at an empty room waiting for the clock, pacing dies. *Fix:* Add an instant "Close Shop / End Day" button or auto-trigger day wrap-up when all shelves empty.

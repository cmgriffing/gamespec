# Mini-Game Advisor & Pacing-Contrast Framework

Great indie games use embedded or alternating mini-games to create **emotional contrast**, **tactile variety**, and **risk/reward punctuation** (e.g., *Dave the Diver*'s diving ↔ sushi bar, *Hades*'s combat ↔ fishing, *Inscryption*'s card table ↔ room escape, *Moonlighter*'s dungeon ↔ shopkeeping).

Run this proactive brainstorming beat during `draft` (right after core loop mechanics stabilize) and `expand` modes.

---

## 1. The Pacing-Contrast Principle

A mini-game earns its place when it **contrasts** with the main loop along at least one axis while **feeding resources, buffs, or risk** directly back into the main loop:

| Main Loop Pacing | Best Contrasting Mini-Game Feel | Example Loop Link (`stakes`) |
| --- | --- | --- |
| **High-intensity real-time action** (platformer, twin-stick, FPS, soulslike) | Calm precision, spatial packing, or tense 15-second lock/hack pause | Unlock rare vault weapon / heal charges; failure triggers ambush or alarm |
| **Deliberate turn-based / strategy** (tactics, deckbuilder, 4X, RPG) | Short tactile reflex/timing check, probability reroll, or negotiation | Boost attack crit / discount upgrade / recruit rare unit |
| **Resource / run-based extraction** (roguelite, survival, dungeon) | Cargo tetris, shop haggling, forging, or breach bypass | Fit more loot back to hub / multiply haul value / lose fragile cargo on failure |
| **Narrative / investigative** (visual novel, mystery, walking sim) | Paperwork audit, tactile mixing/cooking, lock/signal decoding, word puzzles | Uncover hidden testimony / earn rent / miss a lead if botched |
| **Cozy sim / management** (farming, tycoon, colony) | Gentle fishing/foraging, rhythmic crafting, rush-hour order sprint | High-grade ingredients / festival prize / customer tip bonus |

---

## 2. Curated Recommendations by Primary Genre Family

Pick **2–3 tailored pitches** (never dump the whole table) customized to the user's theme:

### Action & Movement (`platformer-2d`, `top-down-action`, `twin-stick-shooter`, `metroidvania`, `fps`, `stealth`, `soulslike`)
- `lockpicking-hacking` — High-tension 10–25s vault/terminal bypass mid-run for shortcut gates or rare gear.
- `fishing-foraging` — Cozy 15–30s breather at hub/rest shrines for temporary buffs or currency.
- `crafting-forging` — Tactile between-run weapon tempering or charm tuning.
- `timing-bar-qte` — Crisp 2–5s reload-active, parry-riposte, or chest-crack skill check.
- `haggling-shop` — Negotiation with black-market vendors between runs.

### Arcade, Vehicle & Sports (`racing`, `flight-space`, `endless-runner`, `arcade-bounce-pinball`, `sports`)
- `timing-bar-qte` — Pit-stop tuning, boost start-line timing, or clutch trick landing.
- `inventory-packing` — Cargo bay / hull module loadout tetris between sorties.
- `crafting-forging` — Garage tuning or thruster calibration.
- `dice-slot-engine` — Post-race prize wheel or sponsor wager.

### Strategy & Tactics (`tower-defense`, `turn-based-tactics`, `rts`, `auto-battler`, `4x-grand-strategy`)
- `lockpicking-hacking` — Remote turret override or intel decryption before a mission.
- `inspection-paperwork` — War-room requisition approvals or border/supply audits.
- `inventory-packing` — Squad loadout / backpack synergy grid between battles.
- `haggling-shop` — Mercenary contract or diplomatic trade haggling.

### RPG, Runs & Risk (`roguelike-roguelite`, `extraction`, `action-rpg`, `turn-based-rpg`, `dungeon-crawler`, `creature-collector`)
- `inventory-packing` — Push-your-luck backpack tetris where loot shape competes with healing items.
- `haggling-shop` — Post-raid merchant stall pricing and customer reads.
- `dice-slot-engine` — Shrine gamble / cursed altar push-your-luck rolls.
- `fishing-foraging` — Between-delve camp gathering or monster bait catching.
- `timing-bar-qte` — Paper-Mario-style attack/guard action commands or capture throws.

### Narrative & Atmosphere (`visual-novel`, `interactive-fiction`, `point-and-click`, `mystery-deduction`, `dating-social-sim`, `survival-horror`)
- `inspection-paperwork` — Cross-referencing manifests, alibis, or case dossiers.
- `time-management-cooking` — Bartending / cafe shifts where dialogue unfolds while pouring drinks.
- `spatial-escape-puzzle` — Locked diorama box or security contraption blocking a clue.
- `lockpicking-hacking` — Quietly cracking a diary, safe, or terminal under threat.

### Puzzle, Card, Dice & Board (`deckbuilder`, `card-battler`, `dice-slot-engine`, `grid-match-puzzle`, `board-tabletop`)
- `haggling-shop` — Negotiating rare cards, relics, or card-removal discounts.
- `crafting-forging` — Fusing two cards/dice faces into a custom hybrid piece.
- `dice-slot-engine` — Event-room wager machine to duplicate or corrupt a card.
- `arcade-bounce-pinball` — Physical pachinko/plinko reward drop between encounters.

### Sim, Sandbox & Management (`management-tycoon`, `city-base-builder`, `colony-sim`, `automation-factory`, `farming-life-sim`, `survival-crafting`)
- `fishing-foraging` — Active seasonal harvesting with tension reel feel.
- `time-management-cooking` — Rush-hour dinner service or tavern shift alternating with farm/day prep.
- `haggling-shop` — Farmers-market or boutique counter negotiation.
- `crafting-forging` — Hands-on smithing/brewing that determines item star quality.

---

## 3. Pitching & Wiring Accepted Mini-Games

When pitching 2–3 ideas to the user, format each option in 2 lines:
1. **Name + Genre ID** (e.g., *Vault Signal Breach — `lockpicking-hacking`*)
2. **When it triggers + Loop payoff** (e.g., *"Triggered at optional sealed vaults mid-run (~15s); success grants an overclock mod, failure trips a drone wave."*)

Always ask the user to choose:
- **Include now** (add to `mechanics.miniGames[]`),
- **Plan as Slice 2** (add to `mechanics.miniGames[]` and give it its own isolated slice so Slice 1 stays lean!), or
- **Skip** (keep the prototype single-loop).

When adding a mini-game to `mechanics.miniGames[]`:
1. Load `references/genres/<miniGameGenre>.md` and `schemas/genres/<miniGameGenre>.schema.json`.
2. Fill all wrapper metadata: `id`, `name`, `genre`, `trigger`, `durationSeconds` (`min`/`max`), `frequency`, `stakes` (`success` + `failure`), `optionalInMainLoop`, and validated `config`.
3. **One-shot guardrail:** Unless the mini-game IS half of the core alternating loop, keep it **out of Slice 1** and create a dedicated Slice 2 (`includedGenres: []`, `includedMiniGames: ["<id>"]`) so each sub-loop can be prototyped and fun-tested in isolation before integration!

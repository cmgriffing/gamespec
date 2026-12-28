# GameSpec Genre Catalog Index (65 Modules)

Use this compact routing index to identify the 1–4 modules relevant to the user's game before loading individual guides. **Do NOT load all 65 guides.** Load only the selected `skills/gamespec/references/genres/<id>.md` files (and validate configs against `schemas/genres/<id>.schema.json`).

**Role legend:** `[P]` primary genre · `[O]` overlay/blended genre · `[M]` embedded mini-game

---

## Action & Movement (`action-movement` — 14)

| ID | Roles | Summary | Guide |
| --- | --- | --- | --- |
| `platformer-2d` | `[P][M]` | Side-view jump, momentum, and obstacle traversal tuned around air control and coyote/buffer windows. | [platformer-2d.md](./platformer-2d.md) |
| `platformer-3d` | `[P]` | Three-dimensional spatial traversal emphasizing depth readability, movement chains, and vertical playgrounds. | [platformer-3d.md](./platformer-3d.md) |
| `metroidvania` | `[P][O]` | Interconnected world exploration gated by permanent traversal abilities, shortcuts, and map discovery. | [metroidvania.md](./metroidvania.md) |
| `top-down-action` | `[P][M]` | Overhead melee/dodge/ability combat focused on spacing, telegraphed attacks, and room-level encounters. | [top-down-action.md](./top-down-action.md) |
| `twin-stick-shooter` | `[P][M]` | Decoupled movement and 360-degree aiming built around projectile density, dodging, and weapon feel. | [twin-stick-shooter.md](./twin-stick-shooter.md) |
| `bullet-hell-shmup` | `[P][O][M]` | Dense, readable projectile patterns navigated with a tight player hitbox, grazing incentives, and screen-clearing bombs. | [bullet-hell-shmup.md](./bullet-hell-shmup.md) |
| `bullet-heaven` | `[P][M]` | Auto-firing horde survival where movement positioning, XP magnetism, and exponential build synergies drive the loop. | [bullet-heaven.md](./bullet-heaven.md) |
| `fps` | `[P]` | First-person gunplay, movement tech, and arena/corridor sightlines tuned for weapon punch and reload cadence. | [fps.md](./fps.md) |
| `third-person-action` | `[P]` | Over-the-shoulder or free-orbit 3D melee/ranged combat emphasizing lock-on targeting, combos, and camera clarity. | [third-person-action.md](./third-person-action.md) |
| `soulslike` | `[P][O]` | Deliberate stamina-governed combat, animation commitment, parry/dodge windows, and corpse-run risk stakes. | [soulslike.md](./soulslike.md) |
| `fighting` | `[P][M]` | Close-quarters 1v1 neutral footsies, frame-data offense/defense triangles, meter management, and combo cancels. | [fighting.md](./fighting.md) |
| `beat-em-up` | `[P][M]` | Crowd-control brawling across belt-scrolling arenas with hitstop, juggles, throws, and wave lock-ins. | [beat-em-up.md](./beat-em-up.md) |
| `stealth` | `[P][O][M]` | Information asymmetry, sight/sound cones, patrol routines, distraction tools, and tense alert escalation. | [stealth.md](./stealth.md) |
| `rhythm` | `[P][O][M]` | Beat-synchronized inputs governed by BPM clocks, judgement windows, streak multipliers, and audiovisual telegraphing. | [rhythm.md](./rhythm.md) |

## Arcade, Vehicle & Sports (`arcade-vehicle-sports` — 5)

| ID | Roles | Summary | Guide |
| --- | --- | --- | --- |
| `endless-runner` | `[P][M]` | Auto-advancing obstacle courses with escalating speed curves, lane/jump reflexes, and score multipliers. | [endless-runner.md](./endless-runner.md) |
| `arcade-bounce-pinball` | `[P][O][M]` | Elastic ricochet, paddle/flipper timing, bumper chains, and score-combo physics arenas. | [arcade-bounce-pinball.md](./arcade-bounce-pinball.md) |
| `racing` | `[P][M]` | Speed, drift grip curves, track flow, boost economy, and lap/checkpoint competition. | [racing.md](./racing.md) |
| `flight-space` | `[P][M]` | Six-degree or thruster-momentum craft control, dogfighting/docking, and orbital or aerial navigation. | [flight-space.md](./flight-space.md) |
| `sports` | `[P][M]` | Match-based scoring rulesets, ball/puck physics, team or 1v1 positioning, and clutch comeback mechanics. | [sports.md](./sports.md) |

## Strategy & Tactics (`strategy-tactics` — 5)

| ID | Roles | Summary | Guide |
| --- | --- | --- | --- |
| `tower-defense` | `[P][O][M]` | Spatial turret placement, enemy pathing/mazing, wave escalation, and resource reinvestment. | [tower-defense.md](./tower-defense.md) |
| `turn-based-tactics` | `[P][M]` | Grid positioning, action points, deterministic or probabilistic enemy telegraphs, and environmental combos. | [turn-based-tactics.md](./turn-based-tactics.md) |
| `rts` | `[P]` | Simultaneous resource harvesting, unit production, multi-unit selection/micro, and map control. | [rts.md](./rts.md) |
| `auto-battler` | `[P][O][M]` | Shop/draft preparation alternating with automated squad resolution driven by unit synergies and board placement. | [auto-battler.md](./auto-battler.md) |
| `4x-grand-strategy` | `[P]` | Explore, expand, exploit, and exterminate across strategic regions, tech trees, diplomacy, and victory tracks. | [4x-grand-strategy.md](./4x-grand-strategy.md) |

## RPG, Runs & Risk (`rpg-runs-risk` — 6)

| ID | Roles | Summary | Guide |
| --- | --- | --- | --- |
| `roguelike-roguelite` | `[P][O]` | Procedural run structure, build-defining draft choices, escalating hazards, permadeath stakes, and optional meta-progression. | [roguelike-roguelite.md](./roguelike-roguelite.md) |
| `extraction` | `[P][O]` | Push-your-luck raids where carrying more loot increases risk until reaching a contested or timed extraction point. | [extraction.md](./extraction.md) |
| `action-rpg` | `[P][O]` | Real-time combat paired with character stats, loot affixes, skill trees, and escalating gear builds. | [action-rpg.md](./action-rpg.md) |
| `turn-based-rpg` | `[P][O]` | Menu or timeline-driven party/solo combat centered on elemental weaknesses, status effects, and resource economy. | [turn-based-rpg.md](./turn-based-rpg.md) |
| `dungeon-crawler` | `[P][O]` | Room-by-room or grid-stepped subterranean delves combining navigation, traps, resource attrition, and treasure rooms. | [dungeon-crawler.md](./dungeon-crawler.md) |
| `creature-collector` | `[P][O]` | Capturing, raising, evolving, and synergetically teaming distinct creatures across elemental or trait matchups. | [creature-collector.md](./creature-collector.md) |

## Narrative & Atmosphere (`narrative-atmosphere` — 7)

| ID | Roles | Summary | Guide |
| --- | --- | --- | --- |
| `visual-novel` | `[P][O]` | Character portrait scenes, branching dialogue trees, relationship flags, and narrative route convergence. | [visual-novel.md](./visual-novel.md) |
| `interactive-fiction` | `[P][O]` | Prose-driven choice systems, state variables, skill checks, and parser or hypertext narrative branching. | [interactive-fiction.md](./interactive-fiction.md) |
| `point-and-click` | `[P][M]` | Scene hotspots, inventory item combinations, environmental clues, and dialogue-driven puzzle chains. | [point-and-click.md](./point-and-click.md) |
| `mystery-deduction` | `[P][O][M]` | Clue gathering, contradiction spotting, hypothesis boards, and player-authored logical conclusions. | [mystery-deduction.md](./mystery-deduction.md) |
| `exploration-walking-sim` | `[P][O]` | Low-combat spatial discovery driven by sightlines, environmental storytelling, landmarks, and quiet pacing. | [exploration-walking-sim.md](./exploration-walking-sim.md) |
| `dating-social-sim` | `[P][O]` | Time-slotted social schedules, affinity/bond progression, gift/dialogue preferences, and character milestones. | [dating-social-sim.md](./dating-social-sim.md) |
| `survival-horror` | `[P][O]` | Resource scarcity, vulnerability, visibility constraints, stalking threats, and save-point tension. | [survival-horror.md](./survival-horror.md) |

## Puzzle, Card, Dice & Board (`puzzle-card-dice-board` — 10)

| ID | Roles | Summary | Guide |
| --- | --- | --- | --- |
| `grid-match-puzzle` | `[P][O][M]` | Tile-matching, falling blocks, chain cascades, and board clearing under move or time pressure. | [grid-match-puzzle.md](./grid-match-puzzle.md) |
| `sokoban-logic-puzzle` | `[P][M]` | Deterministic tile-pushing and rule-interaction puzzles with instant undo/reset and elegant aha moments. | [sokoban-logic-puzzle.md](./sokoban-logic-puzzle.md) |
| `physics-puzzle` | `[P][M]` | Gravity, trajectory, joints, fluid, or bridge-building puzzles solved through physical experimentation. | [physics-puzzle.md](./physics-puzzle.md) |
| `spatial-escape-puzzle` | `[P][O][M]` | Environmental contraptions, perspective tricks, locked-room mechanisms, and tactile object inspection. | [spatial-escape-puzzle.md](./spatial-escape-puzzle.md) |
| `inspection-paperwork` | `[P][O][M]` | Cross-referencing documents, spotting discrepancies under evolving rules, and making consequential approve/deny calls. | [inspection-paperwork.md](./inspection-paperwork.md) |
| `deckbuilder` | `[P][O][M]` | Draw/play/discard cycle where acquiring, upgrading, and thinning cards reshapes engine synergies over a run. | [deckbuilder.md](./deckbuilder.md) |
| `card-battler` | `[P][M]` | Lane or board-based head-to-head card combat built around mana curves, keywords, and tempo trades. | [card-battler.md](./card-battler.md) |
| `dice-slot-engine` | `[P][O][M]` | Probability mitigation, reroll economics, custom die faces or slot reels, and push-your-luck combo multipliers. | [dice-slot-engine.md](./dice-slot-engine.md) |
| `word-trivia` | `[P][M]` | Lexical deduction, letter-tile assembly, anagramming, or knowledge prompts with streak and constraint scoring. | [word-trivia.md](./word-trivia.md) |
| `board-tabletop` | `[P][O][M]` | Digital tabletop loops using worker placement, hex/tile drafting, turn phases, and transparent victory points. | [board-tabletop.md](./board-tabletop.md) |

## Sim, Sandbox & Management (`sim-sandbox-management` — 9)

| ID | Roles | Summary | Guide |
| --- | --- | --- | --- |
| `management-tycoon` | `[P][O]` | Economic inflows/outflows, staffing, pricing, customer demand, and bottleneck optimization. | [management-tycoon.md](./management-tycoon.md) |
| `city-base-builder` | `[P][O]` | Spatial zoning, adjacency synergies, infrastructure utilities, and defensive or civic growth. | [city-base-builder.md](./city-base-builder.md) |
| `colony-sim` | `[P]` | Indirect agent management through task priorities, needs/mood simulation, emergent crises, and base survival. | [colony-sim.md](./colony-sim.md) |
| `automation-factory` | `[P][O]` | Resource extraction, transport logistics, machine throughput ratios, and recursive production chains. | [automation-factory.md](./automation-factory.md) |
| `farming-life-sim` | `[P][O]` | Day/season calendars, stamina budgeting, crop/homestead cycles, town routines, and cozy progression. | [farming-life-sim.md](./farming-life-sim.md) |
| `survival-crafting` | `[P][O]` | Gathering raw materials, managing vitals/hazards, unlocking tech tiers, and building shelter against the environment. | [survival-crafting.md](./survival-crafting.md) |
| `idle-incremental` | `[P][O][M]` | Compounding generators, exponential upgrade curves, unlockable automation, and prestige reset multipliers. | [idle-incremental.md](./idle-incremental.md) |
| `time-management-cooking` | `[P][O][M]` | Parallel order queues, station prep pipelines, customer patience timers, and rush-hour choreography. | [time-management-cooking.md](./time-management-cooking.md) |
| `sandbox-physics-toy` | `[P][O][M]` | Open-ended systemic toys, emergent material/physics interactions, and expressive player-driven experiments. | [sandbox-physics-toy.md](./sandbox-physics-toy.md) |

## Social & Micro/Mini-Game (`social-minigame` — 8)

| ID | Roles | Summary | Guide |
| --- | --- | --- | --- |
| `party-microgames` | `[P][M]` | Rapid-fire 3-10 second micro-challenges with instant visual verbs, escalating tempo, and brisk pass/fail beats. | [party-microgames.md](./party-microgames.md) |
| `social-deduction` | `[P][O]` | Hidden roles, asymmetric objectives, task execution, timed discussion/voting rounds, and bluffing tells. | [social-deduction.md](./social-deduction.md) |
| `fishing-foraging` | `[P][M]` | Calm-to-tense catch-and-reel or resource-spotting sub-loops with tension gauges, bite tells, and rarity tables. | [fishing-foraging.md](./fishing-foraging.md) |
| `lockpicking-hacking` | `[P][M]` | High-tension bypass sub-loops using tumblers, signal matching, circuit routing, or trace-timer pressure. | [lockpicking-hacking.md](./lockpicking-hacking.md) |
| `crafting-forging` | `[P][M]` | Tactile item creation combining ingredient ratios, temperature/timing steps, and quality-tier outcomes. | [crafting-forging.md](./crafting-forging.md) |
| `haggling-shop` | `[P][O][M]` | Pricing strategy, customer patience reads, counter-offer negotiation, and dynamic supply/demand margins. | [haggling-shop.md](./haggling-shop.md) |
| `inventory-packing` | `[P][O][M]` | Spatial grid-tetris item organization where shape rotation, adjacency bonuses, and weight trade-offs matter. | [inventory-packing.md](./inventory-packing.md) |
| `timing-bar-qte` | `[M]` | Crisp sweet-spot meter, radial dial, or short input sequence translating precision timing into tiered outcomes. | [timing-bar-qte.md](./timing-bar-qte.md) |

## Fallback (`custom` — 1)

| ID | Roles | Summary | Guide |
| --- | --- | --- | --- |
| `custom` | `[P][O][M]` | Structured creative escape hatch for novel verbs and experimental loops outside standard genre conventions. | [custom.md](./custom.md) |

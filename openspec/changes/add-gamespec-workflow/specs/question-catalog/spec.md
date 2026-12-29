## ADDED Requirements

### Requirement: Discoverable genre coverage

The catalog SHALL cover at least 120 genre and subgenre profiles spanning traversal, melee and stealth, shooters, RPGs, strategy, management, puzzles, tabletop, narrative, life and creative play, vehicles and sports, and rhythm and social play. Each profile SHALL resolve to at least two genre-specific design questions and a suggested observable probe. A profile SHALL be discoverable by its ID, label, applicable aliases and associated mechanics. Adding a profile SHALL NOT require editing the skill's startup instructions.

#### Scenario: Discover a profile from plain language

- **WHEN** a designer describes routing resources through conveyor belts and production machines
- **THEN** lookup returns factory automation and relevant production and transport mechanics without requiring the designer to know the profile ID

#### Scenario: Check coverage when the catalog changes

- **WHEN** a required profile loses its second question or its only probe
- **THEN** the catalog check identifies the affected profile and missing material

### Requirement: Selective and conditional question retrieval

Each question SHALL have a stable ID, decision target, applicability conditions, priority and prompt. The catalog SHALL support options, follow-ups and suggested checks. Lookup SHALL return compact matches before loading selected prompts. It SHALL suppress inapplicable, already answered, delegated and deferred topics unless the designer requests reconsideration.

#### Scenario: Follow a conditional branch

- **WHEN** a platformer designer chooses a single jump and rules out grappling
- **THEN** the active interview retrieves relevant jump questions and skips hook attachment, swing momentum and unrelated advanced mechanics

#### Scenario: Scale without loading the library

- **WHEN** unrelated profiles are added and the same focused query is repeated
- **THEN** the returned relevant questions and the set of prompt bodies read into the conversation remain unchanged

### Requirement: Compose hybrid and unfamiliar games

The catalog SHALL combine selected profiles through reusable mechanics, deduplicate overlapping decision targets, and surface interaction questions when their contributing systems are active. Genre labels SHALL suggest topics without imposing mechanics as mandatory rules. Unclassified games SHALL support author-defined actions, state changes, feedback, constraints and observations.

#### Scenario: Resolve a hybrid timing rule

- **WHEN** card play and stealth both depend on the same unresolved clock
- **THEN** the skill asks once what advances patrols and applies the answer to both systems
- **AND** it can ask when detection occurs relative to a multi-tile move

#### Scenario: Preserve an unfamiliar design

- **WHEN** no known profile fits a game about arranging shadows
- **THEN** the designer can describe how a shadow changes, what the player sees and what a successful experiment would demonstrate without accepting a preset genre

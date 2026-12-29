## ADDED Requirements

### Requirement: Independent one-shot inputs

GameSpec SHALL validate prototype readiness before freezing a revision. It SHALL prepare a self-contained handoff containing the canonical brief, referenced builder inputs, experiment and shared evaluation criteria. Independent runs SHALL start from the same frozen content and exclude interview history, generated review pages, prior builder choices and evaluation results.

#### Scenario: Build from a clean session

- **WHEN** two independent builders receive a frozen stealth card game
- **THEN** each can identify the same required timing rule, shared test and open movement decision without consulting the designer's chat
- **AND** neither receives the other's design or results

#### Scenario: Block an incomplete experiment

- **WHEN** the designer requests a handoff for a proposal missing a hypothesis
- **THEN** GameSpec reports the missing hypothesis and leaves the proposal editable without creating a ready run

### Requirement: Directed variations remain identifiable

The designer SHALL be able to supply a distinct exploration instruction for a run. The handoff SHALL label the run as directed, retain the instruction separately from shared intent, and reject instructions that contradict required constraints.

#### Scenario: Explore two presentations

- **WHEN** one run is asked to explore sound cues and another to explore visual forecasts for a threat
- **THEN** both retain the original shared brief and each records only its own additional direction

#### Scenario: Prevent a change to shared rules

- **WHEN** a directed instruction replaces mandatory turn-based actions with real-time play
- **THEN** the handoff identifies the conflicting rule and requires resolution before treating the run as comparable under that brief

### Requirement: Capture the realized design

Each interpretation SHALL be a separately validated JSON record tied to a game, revision, run ID and build reference. It SHALL describe chosen mechanics, assumptions, deviations from constraints or preferences, launch and reset instructions, and reproducible checks specific to the realization. Recording an interpretation SHALL leave the frozen brief unchanged.

#### Scenario: Different valid implementations

- **WHEN** one builder chooses a two-tile dash and another uses movement between rooms for an open movement model
- **THEN** both choices and their local checks are recorded under distinct runs
- **AND** neither choice becomes a shared requirement

#### Scenario: Reject a mismatched record

- **WHEN** an interpretation names a revision different from its handoff
- **THEN** the system reports the mismatch and prevents linking the record to that handoff

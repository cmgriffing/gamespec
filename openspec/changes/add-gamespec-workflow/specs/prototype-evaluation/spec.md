## ADDED Requirements

### Requirement: Evidence for shared and local checks

An evaluation SHALL be validated JSON linked to the frozen revision, run and tested build. It SHALL distinguish shared acceptance criteria from interpretation-specific checks. Each check SHALL identify setup, action, expected result, observation method and outcome. Passed and failed checks SHALL include observed evidence. Blocked and untested checks SHALL explain the missing evidence. Manual procedures and automated execution SHALL be distinguishable.

#### Scenario: Verify a local timing rule

- **WHEN** a builder specifies an exit scan every second card before escape
- **THEN** an evaluator can record the results of a dash and two steps from both starting countdowns
- **AND** the countdown checks apply only to that interpretation

#### Scenario: A build cannot run

- **WHEN** the evaluator cannot launch the referenced build
- **THEN** affected checks are marked blocked with the reason and no gameplay success is inferred from the brief or builder's claims

### Requirement: Short human playtest

The evaluation SHALL include a separate human playtest record with a task, observation prompts, expected signals and actual participation. It SHALL keep participant behavior and feedback separate from evaluator conclusions. A missing session SHALL be marked pending or unavailable. Complete evaluation SHALL require evidence from both rule checks and a human playtest.

#### Scenario: Understand a timing cue

- **WHEN** a tester plays a room and then repeats it with a changed initial patrol position
- **THEN** the reviewer records whether the tester changed tactics and how they explained the choice
- **AND** the report can identify confusing feedback even when all rule checks pass

#### Scenario: No human evidence yet

- **WHEN** every automated check passes but nobody has played the prototype
- **THEN** the rule results remain visible and the evaluation stays incomplete with human evidence outstanding

### Requirement: Compare independent interpretations fairly

GameSpec SHALL compare runs on the same revision using common criteria, preserving directed variations, missing evidence, distinct design choices, local results and unexpected discoveries. It SHALL distinguish implementation defects, specification gaps and experience findings. Comparing different revisions SHALL flag changed conditions and prevent presenting them as equivalent trials.

#### Scenario: A discovery is worth keeping

- **WHEN** both demos meet a shared threat prediction rule but testers explain only the room-based patrol clearly
- **THEN** the comparison links the observation to the relevant run, records the difference and preserves the other run's valid rule results

#### Scenario: A criterion changes between trials

- **WHEN** two reports use revisions that define different goals
- **THEN** the comparison identifies the revision difference and keeps results against the changed goals separate

### Requirement: Revise deliberately

The designer SHALL be able to choose which findings to adopt, run another experiment, stop, or recommend promotion. Adopting a design change SHALL create a new revision with the parent, affected decisions, rationale and evidence references. An evaluation SHALL NOT silently relax requirements, overwrite a frozen brief, or change historical results.

#### Scenario: Promote one discovery into the next brief

- **WHEN** the designer adopts the patrol preview as required while leaving movement open
- **THEN** the child revision contains that change and a link to the supporting finding
- **AND** the parent brief, interpretations and evaluations remain reproducible from their original records

#### Scenario: Diagnose a defect without redesign

- **WHEN** a demo advances the guard twice despite a required single advance
- **THEN** the reviewer can record an implementation failure and request a corrected build against the same brief without changing the original criterion

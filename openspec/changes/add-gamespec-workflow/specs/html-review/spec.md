## ADDED Requirements

### Requirement: Disposable human review page

GameSpec SHALL generate optional HTML from a selected game JSON revision and its referenced media using a reusable template. The page SHALL identify the game and source revision. Rendering SHALL leave the source untouched. Authoring, validation, handoff and evaluation SHALL work without HTML. The skill SHALL take edits through the JSON workflow.

#### Scenario: Remove or edit a review page

- **WHEN** a reviewer edits the title in the HTML or deletes the page and regenerates it
- **THEN** the page shows the title and revision from the JSON
- **AND** the stored decisions, assets and builder inputs are unchanged

#### Scenario: Review an earlier experiment

- **WHEN** the reviewer selects revision one after revision two has been created
- **THEN** the resulting page identifies revision one and displays only its design and referenced media

### Requirement: Visual communication of intent

The page SHALL present the pitch, player experience, core loop, active mechanics and creative constraints. When present it SHALL include a visual explanation of the gameplay sequence, imagery with captions, prototype scope, checks and playtest plan. It SHALL distinguish requirements from inspirations and open decisions and omit irrelevant sections.

#### Scenario: Show a gameplay storyboard

- **WHEN** a brief includes three ordered steps and illustrations for observing a patrol, choosing a card and resolving the move
- **THEN** the reviewer can follow the steps in order and understand the action and resulting feedback from text alone
- **AND** exploratory images remain labeled as examples

#### Scenario: Present a compact proposal

- **WHEN** a proposal has no images, narrative, characters or test plan
- **THEN** the page remains readable with the available information and omits empty galleries, rosters and test sections

### Requirement: Portable and accessible media

Each media reference SHALL carry an ID, project-relative source, purpose, origin, intended influence, description and alternative text for informative imagery. The renderer SHALL keep authored text inert, restrict local file reads to project assets, work offline, and preserve essential content in narrow layouts, keyboard navigation and print.

#### Scenario: Missing illustration

- **WHEN** an optional image is absent
- **THEN** the renderer displays a labeled fallback with its intended meaning and continues the review
- **AND** a missing required builder asset separately fails prototype readiness

#### Scenario: Review untrusted notes

- **WHEN** notes contain markup or an image source resolves outside the project asset directory
- **THEN** the page displays the notes as text, reports the invalid asset reference and does not access the outside file

#### Scenario: Read without a pointer or wide screen

- **WHEN** a reviewer uses a narrow screen or keyboard alone, or prints the brief
- **THEN** the game loop, design constraints, captions and experiment remain available without hover-only interactions

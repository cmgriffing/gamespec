## Context

[GameSpec](proposal.md) starts in a repository with only a README and a license. A designer might bring one sentence or several pages of notes. A builder needs enough information to make a playable experiment in one pass. A reviewer needs to see what happened, what the designer actually required, and what the builder invented.

A different implementation can teach the designer something. Success means that independent builders understand the same experiment and have room to surprise the designer.

## Goals / Non-Goals

**Goals**

- Let a designer stop at a useful proposal or continue to a testable prototype brief.
- Keep the interview small as the question library grows and let a fresh session resume it.
- Make game specifications portable across agents and engines. Keep HTML review optional while retaining human playtesting as part of demo evaluation.
- Separate evidence about rule compliance from evidence about a player's experience.

**Non-goals**

- A hosted editor, automatic dispatch to other agents, a game engine, or production-game generation.
- A second editable specification in HTML or Markdown, or automatic generation of artwork.
- A universal game simulation language, a requirement to automate every playtest, or an automatic winner based on a single score.

## Decisions

### 1. Keep the game in one versioned JSON document

A proposal and a prototype brief are stages of the same [game specification](specs/game-specification/spec.md). Independent editable pitch and build documents would drift. A draft can be edited in place. Freezing a brief assigns its immutable revision for handoff. A later edit creates a child revision with a rationale.

| Section | Information to preserve |
| --- | --- |
| Identity | Game ID, working title, schema version, revision, parent, stage |
| Concept | Pitch, audience, fantasy, desired experience, genre labels, inspirations with qualities to borrow and avoid |
| Target | World dimensions, rendering, camera, platform, inputs, player count, engine or framework preferences |
| Play | Core loop, player actions, timing, feedback, consequences, optional goals and progression, active mechanics |
| Presentation | Art direction, readability, sound, optional story and world, asset references and intent |
| Experiment | Hypothesis, playable scope, exclusions, acceptable stand-ins, shared checks and playtest plan |
| Decisions | Stable IDs, subject, constraint, rationale, origin, assumptions and outstanding questions |

Each decision has one authoritative value. Questions and checks refer to it by ID. A decision can be **required**, **preferred**, **bounded**, **open**, **experimental**, or **excluded**. Required rules, exclusions and bounds determine compliance. Preferences guide interpretation. Open decisions belong to the builder. Experimental decisions identify differences the reviewer wants to compare. A missing answer with no delegation remains unresolved.

Keep workflow progress, builder reports, and observations separate from game intent. A possible local layout is shown below. Only the selected revision and its referenced inputs travel to an independent builder.

```text
project/
  work.json                         interview position and decision references
  revisions/r1/game.json            frozen brief
  revisions/r1/assets/              referenced media
  revisions/r1/review.html          optional, generated
  runs/r1/a/interpretation.json     choices, build reference and run instructions
  runs/r1/a/evaluation.json         checks, observations and limitations
  runs/r1/b/...
  runs/r1/comparison.json           evidence and proposed next steps
  revisions/r2/game.json            revised intent with r1 as parent
```

### 2. Validate at the point of use

Use JSON Schema Draft 2020-12 with local references for shared types and conditional requirements for active mechanics. Model a hybrid as a set of mechanics. A single exclusive genre selector would reject legitimate combinations. A new mechanic can start with named actions, effects and observable examples before it has a specialized definition.

| Check | What it can establish | Example failure |
| --- | --- | --- |
| Schema | Types, permitted values, required fields for the stage | A bounded decision has no bounds |
| Cross-reference and readiness checks | Unique IDs, resolvable targets, consistent constraints, available required assets, shared criteria with observable outcomes | A check depends on an excluded action |
| Design review | Potential contradictions that require judgment | All actions cost energy and the only charger may be unreachable |
| Demo evaluation | Actual behavior and player observations | The alert changes correctly but a tester cannot tell why |

Allow incomplete drafts while rejecting malformed data. A proposal needs a coherent concept and loop. A handoff requires a specified experiment, executable or manually reproducible checks, a short human test, and no unresolved blockers. Report issues with a location, reason and repair suggestion. An open choice is complete. A validator must never fill it in to make a check pass.

Link each shared check to the decisions it verifies. Check explicit limits and required values against those decisions during validation. If a check fixes a choice the designer left open, ask whether to generalize the check, reserve it for a specific interpretation, or change the brief. Flag ambiguities in free text for review.

### 3. Retrieve only the guidance needed for the next decision

The [skill](specs/guided-interview/spec.md) starts with a small router. It selects authoring, validation, review, handoff, evaluation or revision. Each operation loads its own instructions. An interview then selects one stage and asks a small batch of questions. It extracts existing answers before asking anything.

```text
Pitch or resume point
  → active stage and relevant game fields
  → catalog lookup by aliases, verbs and enabled mechanics
  → matching question IDs and short descriptions
  → applicable unanswered prompts and follow-ups
  → update decisions and checkpoint the next step
```

The [catalog](specs/question-catalog/spec.md) maps genre profiles to reusable mechanic questions. Each prompt has an ID, applicability conditions, decision target, priority, question, optional choices, follow-ups and an optional check idea. Resolve duplicates by decision target. Ask about interactions only when the contributing mechanics are active. The [coverage appendix](genre-coverage.md) records the initial breadth for authors. It is never an interview prompt.

For a stealth card game, retrieve detection, card play and action timing. If the pitch says every card advances patrols, skip the timing question. Ask whether guards can react during a multi-tile move. Load deck construction only if acquiring or replacing cards matters. A designer can leave the answer to the builder and ask to compare it later.

Persist the current stage, addressed question IDs, deferred topics and next unresolved decision. Read current values from the JSON on resume and reconsider dependent answers after a change. A checkpoint allows a fresh session to start small. Selective loading alone cannot remove previously read text from a long conversation. Test resource reads with an unrelated profile present and after adding many more profiles.

### 4. Generate the human view locally

A template renderer builds [HTML review](specs/html-review/spec.md) from a selected revision and local assets. Asking an agent to rewrite HTML after each edit would cost context and introduce another place to change requirements.

Start with the title, revision, pitch, and what the prototype tests. Follow with a visual loop, relevant mechanic sections, artwork or storyboards, and a clear distinction between constraints and creative choices. An image reference carries a purpose, origin, design intent, alternative text and influence on the design. An exploratory image carries no implicit requirement. Use captions and text fallbacks, omit irrelevant sections, and keep the layout usable on a phone, with a keyboard and in print.

Render authored text as text and resolve media within the project. A missing illustrative image yields a labeled placeholder. A missing required input also blocks handoff. Review feedback changes the JSON through the interview. Deleting every generated page leaves all design decisions intact.

### 5. Freeze the experiment and record each interpretation

A [handoff](specs/prototype-handoff/spec.md) is self-contained. Independent runs receive the same revision, shared checks and referenced materials with no prior interpretations or private interview history. For directed variations, label the extra instruction per run and keep it outside the shared brief. A builder records its choices, deviations, tested build, launch and reset procedures, and interpretation-specific checks. The skill can prepare and ingest these records without controlling a builder's runtime.

**Worked example — Second Bell**

The designer wants to learn whether players can predict danger and deliberately choose a slower route. Cards advance a visible threat. Movement distance, map representation and threat visualization are open. The shared check asks the reviewer to play a card from a known state and verify that the displayed threat advances as advertised.

| Interpretation | Builder choice | Local check |
| --- | --- | --- |
| A | A guard scans the exit every two cards. A dash reaches it in one card. Two steps take two cards. Scans resolve before escape. | With two cards until the scan, dash escapes and two steps lose. With one card left, the outcomes reverse. |
| B | A patrol moves between rooms after each card. Entering its destination triggers detection. | When the next destination is the exit, moving there immediately fails. Waiting in a safe room until the patrol leaves allows escape. |

Both can satisfy the brief. Applying A's two-card countdown to B would erase the very difference the designer wanted to explore.

### 6. Keep observations distinct from decisions

The [evaluation](specs/prototype-evaluation/spec.md) records rule results and a short human playtest for each run. A check describes setup, action, expected outcome and the observation method. An engine-specific runner can supply evidence where available. Otherwise a reviewer follows a concrete manual procedure. An unavailable build or missing tester leaves explicit gaps.

For Second Bell, let the player try a room, change the patrol's starting state, and watch whether they change tactics before asking why. Record their explanation separately from the evaluator's interpretation. A passing check can coincide with confusing play.

Compare shared criteria across the same revision, list unique discoveries separately, and surface missing evidence. Diagnose implementation defects, under-specified rules and weak design hypotheses independently. The designer can select a discovery for a new revision, request another experiment, stop, or promote the concept. A disappointing demo never silently rewrites its own acceptance criteria.

## Risks / Trade-offs

- **Catalog growth increases context cost** → Keep lookup local, read only selected prompts and test the read trace against unrelated additions.
- **Genre assumptions crowd out originality** → Treat labels as suggestions, allow custom mechanics, and retain explicit delegation.
- **Presentation biases independent runs** → Exclude review pages and previous results from handoff. Share only the design inputs named by the brief.
- **Subjective evidence can be overstated** → Keep observations, sample size, limitations and missing sessions visible. Avoid a universal fun score.

## Migration Plan

There is no existing specification format to migrate. Start with one end-to-end hybrid example, then expand coverage and test contrasting games. Version the format independently from game revisions. Reject unsupported schema versions with a diagnostic and preserve the input. Reverting the skill or regenerating HTML must leave historical JSON and assets untouched.

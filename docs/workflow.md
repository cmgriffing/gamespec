# GameSpec workflow

Run these examples from the checkout after `npm ci`. Each command also works from another directory with an absolute path to the skill script. Commands print JSON on success, except for `help`. Invalid input exits nonzero with diagnostics. File paths are relative to the caller. Image paths are relative to the selected game file.

## Author and resume

Use a directory per editable project. The skill conducts the interview. The CLI supplies guidance, retrieval and checks without making creative choices. To try a saved pitch in a fresh shell, run

```sh
gamespec_cli="$PWD/skills/gamespec/scripts/gamespec.mjs"
work=$(mktemp -d)
cp examples/second-bell/draft.json "$work/game.json"
node "$gamespec_cli" guide author draft
node "$gamespec_cli" lookup "stealth card game"
node "$gamespec_cli" topics "$work/game.json" --mechanics card-play,detection
node "$gamespec_cli" questions "$work/game.json" hybrid.reaction,stealth.senses --mechanics card-play,detection
node "$gamespec_cli" checkpoint "$work/game.json" --addressed timing.shared --defer card-cost --next detection
node "$gamespec_cli" resume "$work/game.json"
```

Extract facts from notes first. Ask a small batch of related questions. Offer alternatives and explain why the choice matters. Write answers to the [game document](../skills/gamespec/schemas/game.schema.json). Give `play.mechanics` entries stable IDs and names as they become active. Use `--mechanics` to preview additional systems or `--profiles` for a complete profile. A genre alone never makes its mechanics mandatory.

Use each question target as a decision ID. Every decision carries a subject, origin (designer, assumption or evidence) and rationale. Keep prerequisites in `dependsOn`. Preserve unconfirmed assumptions visibly and confirm any that would bind a builder.

| Constraint | Payload | Effect |
| --- | --- | --- |
| required | scalar `value` | All builds must comply |
| bounded | `bounds` with min, max and unit | Builders choose within the inclusive range |
| excluded | none | Outside this experiment |
| preferred | scalar `value` | Guide the builder and explain departures |
| open | none | Delegate the choice |
| experimental | none | Compare different choices |

Record unknowns in `unresolved` with a question and a blocking flag. Keep later ideas in `future`. Skipping an answer does not delegate it. Use `--defer` for temporarily skipped targets, `--defer ""` to clear the list on the next checkpoint and `--revisit` to ask again.

Save progress with `checkpoint` after saving JSON. The sibling `work.json` keeps IDs, stage, next topic and fingerprints of answers. It has no authority over decisions. Resume reads the current game even when the checkpoint is stale or missing. A change to a prerequisite flags dependent decisions and checks. Review these before updating the checkpoint.

## Validate by stage

```sh
node "$gamespec_cli" validate "$work/game.json"
node "$gamespec_cli" validate examples/second-bell/proposal.json
node "$gamespec_cli" validate examples/second-bell/proposal.json --stage prototype
```

The final command intentionally reports readiness gaps. It leaves the proposal intact.

- A **draft** needs schemaVersion `1.0`, gameId, revision and stage. Omit answers you do not have.
- A **proposal** adds title, concept pitch, intended player experience and an ordered play loop of steps and feedback. Stop here if this is the requested result.
- A **prototype** adds actions, active mechanics, decisions and a testable experiment. Include a hypothesis, scope, setup, required decision IDs, exclusions, shared checks and a human playtest plan. Clear blockers. A mechanic references actions and decisions and states an effect and example. Card play references `timing` and `draw-policy`. Detection references `detection`. A custom system can use the general mechanic shape.

Keep world dimensions independent of rendering and camera. Record the framework as a decision and reference its ID from `target.framework`. Story, goals and progression are optional.

A shared check links to an action and makes one or more assertions. `equals` repeats a required value, `between` repeats a complete bound with units, `absent` tests an exclusion and `verify` refers to a hard rule without restating its value. Keep interpretation-specific choices such as a two-tile dash in local checks. Review free text for contradictions the structured fields cannot express.

The validator separates schema, consistency and readiness errors from advice. Each diagnostic provides a location, reason and repair. Design concerns can be recorded under `concerns`. To use an external Draft 2020-12 validator, register the [local schemas](../skills/gamespec/schemas) by their `$id` values. The CLI also checks references, constraints and files.

## Regenerate HTML

```sh
node "$gamespec_cli" render examples/second-bell/game.json --out "$work/review.html"
```

By default the page is `review.html` next to its source. Use a dedicated HTML destination because regeneration replaces the page. Make edits in the JSON and rerun the command. The generated page is self-contained, and the workflow works without it.

Use `media` entries pointing to PNG, JPEG, GIF or WebP files below `assets/`. Include purpose, origin, influence, intent, description, alt and builder use. Reference a media ID from a loop step for an ordered storyboard. Other images appear in a gallery. A required builder file must exist. Optional files travel if available. Review-only files stay with the revision. Exploratory influence carries no design commitment. Invalid paths and symbolic links are refused, and missing images have text fallbacks.

## Freeze and hand off

Begin a fresh experiment from the supplied prototype. Use a new revision ID for future briefs. The CLI verifies frozen JSON and asset fingerprints before issuing a packet.

```sh
gamespec_cli="$PWD/skills/gamespec/scripts/gamespec.mjs"
bell="$PWD/examples/second-bell"
project=$(mktemp -d)
node "$gamespec_cli" freeze "$bell/game.json" "$project"
node "$gamespec_cli" handoff "$project" r1 a
node "$gamespec_cli" handoff "$project" r1 b
node "$gamespec_cli" handoff "$project" r1 c --direction "$bell/visual.json"
```

Give each builder **only** `runs/r1/RUN/handoff/`. The shared folder contains game.json and named builder inputs. Its sibling run.json identifies the run and any direction. Directions target a decision ID and supply a scalar value. Include a matching unit for a bounded number. The tool checks structured constraints. Review additional prose before sharing.

Ask the builder for a [record](../skills/gamespec/schemas/interpretation.schema.json) identifying the actual build, choices, assumptions, deviations, launch and reset steps, and local procedures. The following commands ingest the example records and prepare a blank evaluation for run A.

```sh
node "$gamespec_cli" interpret "$project" r1 a "$bell/runs/a/interpretation.json"
node "$gamespec_cli" interpret "$project" r1 b "$bell/runs/b/interpretation.json"
node "$gamespec_cli" plan "$project" r1 a > "$project/working-evaluation.json"
```

## Evaluate and compare

For a real run, follow the exact build's launch instructions. Record shared and local results separately in the working file. Do not change the procedures. Give passed and failed checks an observation, and blocked or untested checks a reason. State manual or automated execution. When launch is blocked, mark affected checks blocked.

Follow the [short playtest guide](../skills/gamespec/references/playtest.md). Separate observed behavior and feedback from conclusions. Record participation, surprises and limits. Missing human evidence keeps evaluation incomplete. A complete evaluation can still contain failed checks. A fixture never counts as real participation.

Use `assess` to check a working record without storing it. Use `evaluate` once to preserve the selected report, including gaps. Issue a new run for a replacement build. The commands below use illustrative evidence.

```sh
node "$gamespec_cli" assess "$project" r1 a "$project/working-evaluation.json"
node "$gamespec_cli" evaluate "$project" r1 a "$bell/runs/a/evaluation.json"
node "$gamespec_cli" evaluate "$project" r1 b "$bell/runs/b/evaluation.json"
node "$gamespec_cli" compare "$project" r1/a r1/b > "$project/comparison.json"
```

Compare shared outcomes within each revision. Look at each run's local checks, participant feedback, direction, surprises and limitations separately. Different revisions appear in separate groups. There is no automatic winner.

## Select a change

Classify findings as implementation defects, specification gaps or experience findings. A defect should cite the failed check. An experience finding cites participants. Link findings to affected decision IDs when considering a revision.

Use [a decision record](../skills/gamespec/schemas/decision.schema.json) to request retry, stop, promote or revise. The first three actions record a designer's disposition without changing the brief. A revision needs explicit replacement decisions linked to selected findings. The [worked decision](../examples/second-bell/adopt.json) promotes a forecast to a requirement and keeps dash distance open.

```sh
node "$gamespec_cli" decide "$project" r1 "$bell/adopt.json"
node "$gamespec_cli" render "$project/revisions/r2/game.json"
node "$gamespec_cli" render "$project/revisions/r1/game.json"
```

The new revision contains its parent, rationale, affected IDs and evidence references. Its checks must remain consistent. The original JSON, assets and run records stay available. Run and revision IDs are lowercase slugs. Reusing an existing destination fails without replacing history.

# Handoff

Run `validate GAME --stage prototype`. Summarize the hypothesis, commitments, exclusions, freedoms, checks and human task. Surface blockers. Freeze only an explicitly chosen prototype.

Run `freeze GAME PROJECT` then `handoff PROJECT REVISION RUN` for each builder. IDs are lowercase slugs. Give each builder only the returned handoff directory. Its `shared/game.json` and referenced builder images are authoritative. Read the mode in `run.json`. Keep review pages, transcripts and other attempts out. Do not dispatch a builder automatically.

For a directed exploration add `--direction FILE` to handoff. Supply a JSON object such as `{"decisionId":"threat-display","value":"Preview the next room"}`. Use a number and matching `unit` within bounds. Check prose for conflicts with other decisions. Resolve contradictions before packaging.

Collect the realized design with `interpret PROJECT REVISION RUN FILE` using `schemas/interpretation.schema.json`. Match gameId, revision and runId to the packet. Include a distinct buildId, an exact build reference, launch and reset steps, mechanics, choices, assumptions, deviations and reproducible localChecks. Give local checks new IDs, setup, action, expected result and observation method. Explain deviations with their decisionId and reason. Never mark a rule as passed from builder statements.

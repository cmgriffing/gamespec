# Define the experiment

Ask which uncertainty one playable slice can test. Keep the smallest useful setup, actions and visible outcomes. Use the local `schemas/game.schema.json` definitions for the sections being authored. Describe actions with ID, name and effect. For each active mechanic give an ID, name, actionIds, decisionIds, effect and example. Card play references timing and draw-policy, detection references detection. The named choices can be open. For unfamiliar systems describe an action, state change, feedback, constraints and an observable example.

Set `experiment.hypothesis`, scope, setup, standIns if useful, required decision IDs and exclusions (an empty list means none). Describe a reproducible check with a known setup, actionId, action, expected visible result, observation method and assertions linked to hard rules. Use verify, equals, between or absent. Keep a builder's particular solution out of shared tests. Add a short `playtest` task, prompts and expected signals.

Assess with `validate GAME --stage prototype`. Show the hypothesis, commitments, freedoms, exclusions, checks and human task together. Resolve blockers without pulling future ideas into scope. When ready set `stage` to `prototype` and revalidate before offering handoff.

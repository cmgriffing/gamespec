# Decide and revise

Use the comparison or the named reports to show the evidence for each proposed change. Distinguish a defect that warrants retrying a build from an unclear rule and a finding about the experience. Let the designer choose. A promotion is a recommendation, with limitations and missing evidence made explicit.

Prepare a JSON record following `schemas/decision.schema.json` and run `decide PROJECT REVISION FILE`. Include schemaVersion, gameId, revision, a new id, action, rationale and evidence. Each evidence link gives revision, runId, buildId and findingId. Use `retry`, `stop` or `promote` for a recorded decision that leaves the experiment unchanged.

For `revise`, include childRevision and an adopt array of complete replacement decisions. Retain their IDs, set origin to `evidence` and select findings whose decisionIds support the replacements. Keep unrelated choices out of adopt. The tool revalidates the child, copies the original media and freezes it under its own revision. Conflicts with existing checks require an explicit redesign of the experiment. Never overwrite a parent or historical report.

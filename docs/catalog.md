# Extend the interview catalog

The portable library under [skills/gamespec/catalog](../skills/gamespec/catalog) separates search terms, decision metadata and prompt bodies. Read the [catalog schema](../skills/gamespec/schemas/catalog.schema.json) for field definitions.

## Add a profile

1. Pick a stable lowercase slug and a family. Search [mechanics.json](../skills/gamespec/catalog/mechanics.json) for reusable systems first. For a new system, add its ID and an array of short aliases or verbs. Use unambiguous terms. Punctuation and case are normalized.
2. In [topics.json](../skills/gamespec/catalog/topics.json), give each new question a `group.key` ID, a decision `target`, a `needs` array of all contributing mechanic IDs, priority from 1 (first) to 3, and a concise summary. Questions sharing a target compete for one slot. Lower priority numbers win, followed by the more specific combination of active systems.
3. Put the body under that key in `prompts/group.json`. Include the question in `prompt`. Add options when the trade-offs are useful. Give at least one question per profile a concrete, observable `trial`. These trials do not become acceptance criteria automatically.
4. Add the profile to [profiles.json](../skills/gamespec/catalog/profiles.json). Include id, family, label, aliases, mechanics and questionIds. Reference at least two applicable questions with distinct targets. Keep the base questions reachable before any optional branches. No startup instructions need editing.

For example, a route-finding profile could reuse `movement.model` and add a question about orientation. These are sample entries, in file order.

```json
{ "orientation": ["navigate by landmarks"] }
```

```json
{ "id": "movement.landmarks", "target": "navigation-cues", "needs": ["orientation"], "priority": 2, "summary": "Finding the way back" }
```

```json
{ "landmarks": { "prompt": "Which landmarks remain visible on the return trip?", "trial": "Turn around at the fork and retrace the route without a map." } }
```

```json
{ "id": "route-finding", "family": 1, "label": "Route finding", "aliases": ["orienteering"], "mechanics": ["movement", "orientation"], "questionIds": ["movement.model", "movement.landmarks"] }
```

## Add a branch or hybrid

Use `followUps` on the parent to list related IDs. A conditional child adds `when` with the parent's target and accepted values. For example, `movement.jump` leads to `movement.single` only when the `jump-type` value is `single`. Use `--after movement.jump` to inspect applicable follow-ups after saving that decision.

For a hybrid, put both mechanic IDs in `needs`. The harvest question uses farming and automation. One mechanic alone will not trigger it. Avoid assuming deck construction from card play. Unclassified ideas can use `--mechanics custom` to start from player actions, effects, feedback, constraints and observations.

## Check coverage and selective retrieval

```sh
gamespec_cli="$PWD/skills/gamespec/scripts/gamespec.mjs"
game=examples/second-bell/draft.json
node "$gamespec_cli" catalog-check
node "$gamespec_cli" lookup "stealth card game"
node "$gamespec_cli" topics "$game" --mechanics card-play,detection
node "$gamespec_cli" questions "$game" timing.shared,hybrid.reaction,stealth.senses --mechanics card-play,detection
node --test test/catalog.test.mjs test/coverage.test.mjs
```

Lookup returns compact matches. Topics returns IDs and summaries. Only the selected, applicable bodies reach the conversation. In this example `timing.shared` is omitted because timing is already answered. The resources list names the metadata files and the returned prompt entries with a `#key` suffix. The tests compare a reduced catalog against the full library and check every profile in the coverage appendix. Add an equivalent test for the new profile or interaction.

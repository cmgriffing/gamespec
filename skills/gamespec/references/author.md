# Interview

Work on an editable game JSON file. Extract supplied facts first and keep a single decision per subject. Distinguish commitments from assumptions. Never infer a rule from a genre label, image or example.

Run `lookup "descriptive words and verbs"` to discover candidates. Select only active mechanics. Use `topics GAME` to see short descriptions, then `questions GAME ID,ID` for a small related batch. Both accept `--mechanics ID,ID` for additional active systems and `--profiles ID,ID` when all of a profile's systems are in scope. Reuse decision targets as IDs. Use `--revisit TARGET` for a deliberate reconsideration. Probes are suggestions.

Ask one to three related questions that could change the experiment. Explain the trade-off and offer options on request. Let the designer delegate, compare alternatives, skip, defer or revisit. Use `topics GAME --after ID` to follow an answered question within the same active mechanics. Save future features under `future`. Keep genuine unknowns in `unresolved` with an ID, question and blocking flag. Never convert an unknown to a builder choice without consent.

Persist active systems in `play.mechanics` with ID and name. Save the JSON before running `checkpoint GAME --stage STAGE --addressed ID,ID --defer TARGET,TARGET --next TARGET`. Flags are optional. Addressed question IDs accumulate. When supplied, the defer list replaces the old one. Use `--defer ""` to clear it. Keep one editable game per directory.

On return use `resume GAME`, read current answers from the JSON and revisit the listed dependencies and checks. A stale or missing checkpoint carries no decisions. If a suggested next topic is irrelevant, use the requested authoring stage and current scope. Validate at the requested stopping point.

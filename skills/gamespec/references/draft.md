# Capture the pitch

Start a new file with `{"schemaVersion":"1.0","gameId":"short-slug","revision":"r1","stage":"draft"}`. Use lowercase hyphenated IDs. Preserve the working title, `concept.pitch`, player experience, audience, fantasy, genre labels and references that are already known. Ask what a player does and what should feel different as a result. A designer can stop with a partial pitch.

Every entry in `decisions` needs an ID, subject, constraint, origin and rationale, including exclusions and assumptions. For example, `{"id":"timing","subject":"Action timing","constraint":"required","value":"turn-based","origin":"designer","rationale":"Give players time to plan."}`.

Required and preferred choices have a scalar value. Bounded choices have `bounds` with min, max and unit. Open, experimental and excluded choices have neither. Open delegates to the builder. Experimental asks to compare alternatives. Name prerequisites with `dependsOn`. Use origin `assumption` for a tentative inference and verify it before treating it as a commitment.

Run `validate GAME` and offer to continue to a proposal. Save the next focus with `checkpoint GAME --stage proposal` when moving on.

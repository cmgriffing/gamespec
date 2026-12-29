# Review

Run `render GAME` on the requested revision. This writes `review.html` beside the JSON. Use `--out PAGE.html` for a separate destination. Share the offline path and explain any missing or unsafe imagery. A missing required input can block handoff even when the page renders.

Use `play.loop[].mediaId` for ordered illustrations. Each `media` entry has id, src, purpose, origin, influence, intent, description, alt and builder. Keep PNG, JPEG, GIF or WebP files in the source directory's `assets/` subtree. Distinguish influence (exploratory, preferred, required) from whether the file is for review, optional or required by builders.

Treat the page as disposable. Apply requested edits to the editable JSON or propose a child of a frozen revision, then regenerate. Do not change a brief to match an edited page.

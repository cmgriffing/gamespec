# Evaluate

Use `plan PROJECT REVISION RUN` to start a separate evaluation JSON file. Keep the copied procedures and build identity intact. Inspect the interpretation's launch and reset steps. Mark the launch launched, blocked or untested. Keep a reason only for missing evidence.

Check shared and local procedures separately. Set execution to manual or automated. For passed or failed checks include what you actually observed under `observed`. Blocked and untested checks need a `reason` instead. Mark every check blocked if launch failed. Never infer success from the builder's account.

For a human session, follow [playtest.md](playtest.md). Keep observations apart from conclusions. Link findings to checkIds or participantIds, and to any relevant decisionIds. Classify each as implementation-defect, specification-gap or experience. Capture surprises and limitations. Do not rate fun with a single score.

Use `assess PROJECT REVISION RUN FILE` while collecting evidence. Report gaps even if all rules passed. Use `evaluate PROJECT REVISION RUN FILE` to store the reviewed record once. For a new build issue a fresh run. Compare with `compare PROJECT REVISION/RUN REVISION/RUN`. Report the shared outcomes by revision and keep directed instructions, local checks and discoveries attached to their own runs.

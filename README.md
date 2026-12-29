# GameSpec

GameSpec is a portable [Agent Skill](skills/gamespec/SKILL.md) for turning a game idea into a proposal or a brief for one-shot prototypes. The interview adapts to the mechanics in play. Independent builders can try different solutions to the same experiment.

A versioned JSON document holds the game design. Local tools validate it, render an optional offline review, prepare independent handoffs and compare reported evidence. The tools do not build or play games. No engine, account, model or editor is needed to run them.

## Try it from a clean checkout

Use Node.js 22 or newer and npm. From the repository root run

```sh
npm ci
npm test
npm run walkthrough
```

The walkthrough prints the path of a fresh temporary project. Open `revisions/r1/review.html` for the illustrated brief, read `runs/r1/comparison.json`, then open `revisions/r2/review.html` to see the selected change. To keep a project at a particular location, pass a new directory with `npm run walkthrough -- ./bell-trial`.

**Second Bell is a fixture.** The example compares a countdown and a room patrol. Both pass the same scripted threat check. Only the scripted participant in the second run explains the forecast. The designer adopts the preview and leaves movement open. No player participated and the records do not establish that the idea works.

## Install the skill

An agent with access to this checkout can use [skills/gamespec](skills/gamespec) directly. For discovery, link that directory into your agent's skill directory after running `npm ci`. For example, on a system using `~/.agents/skills` with no existing GameSpec installation, run

```sh
mkdir -p "$HOME/.agents/skills"
ln -s "$PWD/skills/gamespec" "$HOME/.agents/skills/gamespec"
```

For a standalone installation, copy only `skills/gamespec` into the desired skill directory and run `npm install --prefix /path/to/gamespec --omit=dev --ignore-scripts`. The CLI entry point is `node /path/to/gamespec/scripts/gamespec.mjs help`. The skill carries its own schemas, catalog and review template. It works offline once dependencies are installed.

In a skill-aware agent, try

> $gamespec Interview me about a stealth card game. Every card advances the patrol. Leave movement to the builder and stop at a proposal.

> $gamespec Resume ./tower/game.json. I want to compare two threat displays.

> $gamespec Render ./tower/game.json for review.

## Follow a design

- [Author, resume, validate and render](docs/workflow.md#author-and-resume) a draft, proposal or prototype.
- [Freeze, compare and revise](docs/workflow.md#freeze-and-hand-off) a brief with shared checks, local procedures and human observations.
- [Add a profile and check retrieval](docs/catalog.md) in the catalog of 120 profiles across twelve families.
- Browse the [Draft 2020-12 schemas](skills/gamespec/schemas) or run `npm run gamespec -- help`.

| Example | What it demonstrates |
| --- | --- |
| [Second Bell](examples/second-bell/game.json) | A [partial pitch](examples/second-bell/draft.json), [minimal proposal](examples/second-bell/proposal.json), storyboard, six kinds of decisions and [two interpretations](examples/second-bell/runs) |
| [Late Light](examples/precision-platformer.json) | A precision platformer with a bounded input window |
| [Last Leaf](examples/deckbuilder.json) | Card acquisition and recycling alongside delegated hand size |
| [Clay Line](examples/factory.json) | A reproducible production check and an experimental belt limit |
| [Last Ferry](examples/mystery.json) | A mystery with a story, world and character |
| [Still Water](examples/photography.json) | An open-ended photography sandbox without a score or ending |

## Verification

`npm test` runs the local suite, including the catalog coverage check and the fresh-process walkthrough. `npm run gamespec -- catalog-check` audits the portable library on its own.

The optional `npm run test:review` uses Playwright with Chromium or an installed Google Chrome. If neither is present, run `npx playwright install chromium` first. The audit checks the minimal and illustrated pages offline at five widths, tabs through the page, runs axe and generates A4 print output. Set `GAMESPEC_REVIEW_DIR` to a scratch directory to retain screenshots and PDFs.

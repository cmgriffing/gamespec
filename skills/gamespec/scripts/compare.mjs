import { fail } from './io.mjs'
import { loadEvaluation } from './evaluation.mjs'

export function compare(project, selectors) {
  if (new Set(selectors).size !== selectors.length || selectors.length < 2) {
    fail('/runs', 'Two distinct runs are needed.', 'Pass at least two different REVISION/RUN pairs.')
  }
  const groups = new Map()
  const warnings = []
  for (const selector of selectors) {
    const pair = selector.split('/')
    if (pair.length !== 2) fail('/runs', 'Invalid run ' + selector, 'Use REVISION/RUN.')
    const { game, run, interpretation, evaluation, summary } = loadEvaluation(project, ...pair)
    const { gameId, revision, runId } = run
    const { build, buildId, mechanics, choices, assumptions, deviations } = interpretation
    const { launch, local, playtest, findings, surprises, limitations } = evaluation
    if (!groups.has(revision)) {
      const { hypothesis, setup, scope, checks } = game.experiment
      groups.set(revision, { gameId, revision, hypothesis, setup, scope,
        shared: checks.map(check => ({ ...check, results: [] })), runs: [] })
    }
    const group = groups.get(revision)
    for (const check of group.shared) {
      const { execution, outcome, observed, reason } = evaluation.shared.find(r => r.id === check.id)
      check.results.push({ runId, buildId, execution, outcome, observed, reason, fixture: evaluation.fixture })
    }
    group.runs.push({ ...run, build, buildId, mechanics, choices, assumptions, deviations, launch,
      summary, local, playtest, findings, surprises, limitations })
    if (summary.fixture) warnings.push(selector + ' is a fixture. No actual playtest took place.')
    if (run.mode === 'directed') warnings.push(selector + ' includes a directed variation.')
    if (!summary.complete) warnings.push(selector + ' has evidence gaps. See its summary.')
  }
  if (groups.size > 1) warnings.unshift('Different revisions have different conditions. Compare only within each group.')
  return { sameRevision: groups.size === 1, warnings, groups: [...groups.values()] }
}

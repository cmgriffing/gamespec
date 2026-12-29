import { mkdirSync } from 'node:fs'
import { fail } from './io.mjs'
import { assertSchema } from './schema.mjs'
import { directory, frozen, matchIdentity, saveRevision, storeRecord } from './project.mjs'
import { loadEvaluation } from './evaluation.mjs'
import { uniqueBy } from './interpretation.mjs'

function resolveEvidence(project, parent, ref) {
  matchIdentity(ref, { revision: parent.revision })
  const { evaluation } = loadEvaluation(project, ref.revision, ref.runId)
  matchIdentity(evaluation, { ...ref, gameId: parent.gameId })
  const finding = evaluation.findings.find(f => f.id === ref.findingId)
  if (!finding) fail('/evidence', 'Missing finding ' + ref.findingId, 'Use a finding from the named evaluation.')
  return finding
}

export function decide(project, revision, decision) {
  assertSchema('decision', decision)
  const { game, path } = frozen(project, revision)
  matchIdentity(decision, game)
  const { action, evidence, rationale, adopt } = decision
  const findings = evidence.map(ref => resolveEvidence(project, game, ref))
  if (action !== 'revise') {
    const root = directory(project, 'decisions', revision)
    mkdirSync(root, { recursive: true })
    return { action, path: storeRecord(root, decision.id, decision) }
  }

  uniqueBy(adopt, 'id', '/adopt')
  const child = structuredClone(game)
  child.parent = revision
  child.revision = decision.childRevision
  child.change = { rationale, evidence, decisionIds: adopt.map(d => d.id) }
  for (const [i, rule] of adopt.entries()) {
    const index = child.decisions.findIndex(d => d.id === rule.id)
    if (index === -1 || !findings.some(f => f.decisionIds?.includes(rule.id))) {
      fail('/adopt/' + i, 'No selected finding supports ' + rule.id, 'Select a finding linked to this decision.')
    }
    if (rule.origin !== 'evidence') fail('/adopt/' + i + '/origin', 'Missing evidence origin.', 'Use evidence as the decision origin.')
    child.decisions[index] = rule
    const { required, exclusions } = child.experiment
    child.experiment.required = required.filter(id => id !== rule.id)
    child.experiment.exclusions = exclusions.filter(id => id !== rule.id)
    if (['required', 'bounded'].includes(rule.constraint)) child.experiment.required.push(rule.id)
    if (rule.constraint === 'excluded') child.experiment.exclusions.push(rule.id)
  }
  // Any inherited check that now contradicts the new rule blocks publication.
  return { action, ...saveRevision(project, child, path, decision) }
}

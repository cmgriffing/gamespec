import { join } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { fail, readJson } from './io.mjs'
import { assertSchema } from './schema.mjs'
import { findRule, matchIdentity, storeRecord } from './project.mjs'
import { loadBuild, uniqueBy } from './interpretation.mjs'

const procedure = ({ id, setup, action, expected, method }) => ({ id, setup, action, expected, method })
const observed = result => ['passed', 'failed'].includes(result.outcome)

export function plan(project, revision, runId) {
  const { game, interpretation } = loadBuild(project, revision, runId)
  const pending = check => ({
    ...procedure(check), execution: 'manual', outcome: 'untested', reason: 'Awaiting execution.'
  })
  return {
    schemaVersion: game.schemaVersion, gameId: game.gameId, revision, runId, buildId: interpretation.buildId,
    fixture: interpretation.build.startsWith('fixture:'),
    launch: { status: 'untested', reason: 'Awaiting launch.' },
    shared: game.experiment.checks.map(pending),
    local: interpretation.localChecks.map(pending),
    playtest: { ...game.experiment.playtest, status: 'pending', participants: [], reason: 'No session yet.' },
    findings: [], surprises: [], limitations: []
  }
}

function verifyChecks(record, field, checks) {
  const results = record[field]
  uniqueBy(results, 'id', '/' + field)
  const criteria = new Map(checks.map(c => [c.id, procedure(c)]))
  results.forEach((result, index) => {
    const path = '/' + field + '/' + index
    const check = criteria.get(result.id)
    if (!check || !isDeepStrictEqual(check, procedure(result))) {
      fail(path, 'Unknown or changed ' + field + ' criterion ' + result.id, 'Copy the exact procedure from plan.')
    }
    if (record.launch.status !== 'launched' && result.outcome !== record.launch.status) {
      fail(path, 'Gameplay evidence conflicts with launch status.', 'Use ' + record.launch.status + ' and explain the missing evidence.')
    }
    criteria.delete(result.id)
  })
  if (criteria.size) fail('/' + field, 'Missing checks ' + [...criteria.keys()].join(', '), 'Include every check, even if untested.')
}

function validate(record, { game, interpretation }) {
  assertSchema('evaluation', record)
  matchIdentity(record, interpretation)
  if (interpretation.build.startsWith('fixture:') && !record.fixture) {
    fail('/fixture', 'Simulated builds cannot produce real playtest evidence.', 'Keep this example labeled as a fixture.')
  }
  verifyChecks(record, 'shared', game.experiment.checks)
  verifyChecks(record, 'local', interpretation.localChecks)
  const { task, prompts, signals, status, participants } = record.playtest
  if (!isDeepStrictEqual({ task, prompts, signals }, game.experiment.playtest)) {
    fail('/playtest', 'The human task, prompts or signals changed.', 'Use the frozen playtest plan.')
  }
  if (record.launch.status !== 'launched' && status === 'observed') {
    fail('/playtest/status', 'No build was launched.', 'Mark the session pending or unavailable.')
  }
  uniqueBy(participants, 'id', '/playtest/participants')
  uniqueBy(record.findings, 'id', '/findings')
  const results = [...record.shared, ...record.local]
  record.findings.forEach((finding, i) => {
    const path = '/findings/' + i
    finding.decisionIds?.forEach(id => findRule(game, id, path + '/decisionIds'))
    finding.participantIds?.forEach(id => {
      if (!participants.some(p => p.id === id)) fail(path, 'Unknown participant ' + id, 'Link an actual participant in this record.')
    })
    const checks = (finding.checkIds ?? []).map(id => {
      const result = results.find(r => r.id === id)
      if (!result) fail(path, 'Unknown check ' + id, 'Use a check from this run.')
      return result
    })
    if (finding.kind === 'implementation-defect' && !checks.some(c => c.outcome === 'failed')) {
      fail(path, 'Defect lacks a failed check.', 'Link the observed failure or report a limitation.')
    }
  })

  const gaps = results.filter(r => !observed(r)).map(r => ({ id: r.id, reason: r.reason }))
  if (status !== 'observed') gaps.push({ id: 'playtest', reason: record.playtest.reason })
  if (record.fixture) gaps.push({ id: 'fixture', reason: 'Illustrative evidence only. No actual playtest.' })
  return {
    complete: gaps.length === 0,
    fixture: record.fixture,
    rules: results.some(r => r.outcome === 'failed') ? 'failed' : results.every(observed) ? 'passed' : 'incomplete',
    human: status, sampleSize: participants.length, gaps
  }
}

export function evaluate(project, revision, runId, record, checkOnly = false) {
  const context = loadBuild(project, revision, runId)
  const summary = validate(record, context)
  if (!checkOnly) summary.path = storeRecord(context.path, 'evaluation', record)
  return summary
}

export function loadEvaluation(project, revision, runId) {
  const context = loadBuild(project, revision, runId)
  const evaluation = readJson(join(context.path, 'evaluation.json'))
  const summary = validate(evaluation, context)
  return { ...context, evaluation, summary }
}

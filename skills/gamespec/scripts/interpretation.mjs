import { join } from 'node:path'
import { fail, readJson } from './io.mjs'
import { assertSchema } from './schema.mjs'
import { conflicts, findRule, loadRun, matchIdentity, storeRecord } from './project.mjs'

export function uniqueBy(items, key, path, reserved = []) {
  const seen = new Set(reserved)
  items.forEach((item, i) => {
    if (seen.has(item[key])) fail(path + '/' + i + '/' + key, 'Duplicate ID ' + item[key], 'Choose a distinct ID.')
    seen.add(item[key])
  })
}

function validate(record, { game, run }) {
  assertSchema('interpretation', record)
  matchIdentity(record, run)
  uniqueBy(record.localChecks, 'id', '/localChecks', game.experiment.checks.map(c => c.id))
  uniqueBy(record.choices, 'decisionId', '/choices')
  uniqueBy(record.deviations, 'decisionId', '/deviations')
  record.deviations.forEach((d, i) => findRule(game, d.decisionId, '/deviations/' + i))
  record.choices.forEach((choice, i) => {
    const rule = findRule(game, choice.decisionId, '/choices/' + i)
    const different = conflicts(rule, choice) || (rule.constraint === 'preferred' && rule.value !== choice.value)
    if (different && !record.deviations.some(d => d.decisionId === rule.id)) {
      fail('/choices/' + i, 'Unexplained deviation from ' + rule.id, 'Record what changed and why under deviations.')
    }
  })
}

export function interpret(project, revision, runId, record) {
  const context = loadRun(project, revision, runId)
  validate(record, context)
  return { path: storeRecord(context.path, 'interpretation', record), buildId: record.buildId }
}

export function loadBuild(project, revision, runId) {
  const context = loadRun(project, revision, runId)
  const interpretation = readJson(join(context.path, 'interpretation.json'))
  validate(interpretation, context)
  return { ...context, interpretation }
}

import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { plan, evaluate, loadEvaluation } from '../skills/gamespec/scripts/evaluation.mjs'
import { build, experiment } from './runs.mjs'

test('plan reproduces common criteria, with dash and steps from both local countdown starts', t => {
  const project = experiment(t)
  const record = build(project, 'a')
  const template = plan(project, 'r1', 'a')
  assert.deepEqual(template.local.map(c => c.id), ['dash-2','steps-2','dash-1','steps-1'])
  assert.deepEqual(template.shared.map(c => c.id), ['advance-once'])
  assert.ok(template.local.every(c => c.outcome === 'untested'))
  const initial = evaluate(project, 'r1', 'a', template, true)
  assert.equal(initial.complete, false)
  assert.equal(initial.rules, 'incomplete')
  assert.ok(!existsSync(join(project,'runs/r1/a/evaluation.json')))
  const result = evaluate(project, 'r1', 'a', record)
  assert.equal(result.rules, 'passed')
  assert.equal(result.fixture, true)
  assert.equal(result.complete, false)
  assert.deepEqual(loadEvaluation(project,'r1','a').evaluation, record)
  assert.throws(() => evaluate(project,'r1','a',record), /already exists/)
})

test('launch failure requires explicit gaps, never a successful check or claimed playtest', t => {
  const project = experiment(t)
  const record = build(project, 'b')
  const data = plan(project, 'r1', 'b')
  data.launch = { status:'blocked', reason:'Build file missing.' }
  const assess = () => evaluate(project, 'r1', 'b', data, true)
  assert.throws(assess, /launch/)
  for (const c of [...data.shared, ...data.local]) {
    c.outcome = 'blocked'
    c.reason = 'Missing build.'
  }
  data.playtest.status = 'unavailable'
  assert.equal(assess().complete, false)
  assert.equal(assess().rules, 'incomplete')
  data.playtest = record.playtest
  assert.throws(assess, /launched/)
  data.shared = record.shared
  assert.throws(assess, /launch/)
})

test('passed rules alone leave human evidence outstanding and failed rules remain visible', t => {
  const project = experiment(t)
  const data = build(project, 'a', { simulated: false })
  const assess = () => evaluate(project, 'r1', 'a', data, true)
  assert.equal(assess().complete, true)
  const observations = data.playtest
  data.playtest = plan(project, 'r1', 'a').playtest
  data.findings = []
  for (const result of data.local) result.execution = 'automated'
  const status = assess()
  assert.equal(status.rules, 'passed')
  assert.equal(status.complete, false)
  assert.equal(status.gaps[0].id, 'playtest')
  assert.equal(status.sampleSize, 0)
  data.playtest = observations
  const result = data.shared[0]
  result.outcome = 'failed'
  result.observed = 'The guard advanced twice on one card.'
  data.findings = [{ id:'twice',kind:'implementation-defect',description:result.observed,checkIds:[result.id] }]
  assert.equal(assess().rules, 'failed')
  assert.equal(assess().complete, true)
  result.outcome = 'passed'
  assert.throws(assess, /Defect/)
})

test('reject altered procedures, invented references, mixed scopes and missing evidence', t => {
  const project = experiment(t)
  const data = build(project, 'a')
  for (const change of [
    r => { r.buildId = 'different' },
    r => { r.fixture = false },
    r => { r.shared[0].expected = 'Move twice.' },
    r => { r.local[0].method = 'Guess.' },
    r => { delete r.shared[0].observed },
    r => { r.local[0].outcome = 'failed'; delete r.local[0].observed },
    r => { r.local[0].outcome = 'blocked'; delete r.local[0].observed },
    r => { r.playtest.task = 'A different goal.' },
    r => { r.playtest.participants = [] },
    r => { r.playtest.status = 'pending' },
    r => { r.findings[0].participantIds = ['ghost'] },
    r => { r.local.push(r.shared[0]) },
    r => { r.local.pop() },
    r => { r.local[0] = r.local[1] }
  ]) {
    const copy = structuredClone(data)
    change(copy)
    assert.throws(() => evaluate(project, 'r1', 'a', copy, true), change.toString())
  }
})

import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { example, files, fixture } from './support.mjs'
import { build, experiment, reviewed } from './runs.mjs'
import { compare } from '../skills/gamespec/scripts/compare.mjs'
import { decide } from '../skills/gamespec/scripts/decide.mjs'
import { evaluate, plan } from '../skills/gamespec/scripts/evaluation.mjs'
import { frozen, handoff, saveRevision } from '../skills/gamespec/scripts/project.mjs'
import { render } from '../skills/gamespec/scripts/render.mjs'

test('compare only the shared rule and keep choices, discoveries, direction, limits and local checks per run', t => {
  const project = reviewed(t)
  const before = files(project)
  const result = compare(project, ['r1/a','r1/b'])
  assert.ok(result.sameRevision)
  const [{shared, runs:[a,b]}] = result.groups
  assert.deepEqual(shared.map(c => c.id), ['advance-once'])
  assert.deepEqual(shared[0].results.map(r => r.outcome), ['passed','passed'])
  assert.deepEqual(shared[0].results.map(r => r.execution), ['automated','manual'])
  assert.equal(a.local.length, 4)
  assert.equal(b.local.length, 2)
  assert.deepEqual(b.direction, fixture('visual'))
  assert.equal(a.direction, undefined)
  assert.equal(b.findings[0].id, 'preview')
  assert.equal(a.findings[0].id, 'misread-count')
  assert.ok(a.surprises.length && b.limitations.length)
  assert.notDeepEqual(a.choices, b.choices)
  assert.equal(b.summary.gaps[0].id, 'fixture')
  assert.deepEqual(files(project), before)
  assert.throws(() => compare(project,['r1/a','r1/a']), /distinct/)
})

test('different hypotheses and missing evidence stay in separate groups', t => {
  const project = reviewed(t)
  const next = fixture()
  next.revision = 'r3'
  next.experiment.hypothesis = 'The forecast is legible without color.'
  next.experiment.checks[0].expected = 'The forecast changes shape on each card.'
  saveRevision(project, next, example)
  build(project, 'b', {revision:'r3'})
  evaluate(project, 'r3', 'b', plan(project, 'r3', 'b'))
  const result = compare(project, ['r1/b','r3/b'])
  assert.equal(result.sameRevision, false)
  assert.match(result.warnings[0], /Different revisions/)
  const [a,b] = result.groups
  assert.notEqual(a.hypothesis, b.hypothesis)
  assert.notEqual(a.shared[0].expected, b.shared[0].expected)
  assert.equal(a.shared[0].results.length, 1)
  assert.equal(b.shared[0].results[0].outcome, 'untested')
  assert.equal(b.runs[0].playtest.status, 'pending')
})

test('a defect can be retried and a specification gap recorded without relaxing the original requirement', t => {
  const project = experiment(t)
  const record = build(project, 'a')
  record.shared[0].outcome = 'failed'
  record.shared[0].observed = 'The guard moved twice on one card.'
  record.findings.push(
    {id:'twice',kind:'implementation-defect',description:record.shared[0].observed,checkIds:['advance-once']},
    {id:'scan',kind:'specification-gap',description:'No rule for mid-route detection.',checkIds:['steps-2']}
  )
  evaluate(project,'r1','a',record)
  const before = files(join(project, 'revisions'))
  const decision = {schemaVersion:'1.0',gameId:'second-bell',revision:'r1',id:'retry-a',action:'retry',
    rationale:'Fix double advances under the same rule.',evidence:[{revision:'r1',runId:'a',buildId:'bell-01',findingId:'twice'}]}
  for (const action of ['retry','stop','promote']) {
    const response = {...decision,id:action,action,rationale:action + ' based on the review.'}
    const result = decide(project, 'r1', response)
    assert.deepEqual(JSON.parse(readFileSync(result.path)), response)
    assert.throws(() => decide(project,'r1',response), /already exists/)
  }
  assert.deepEqual(files(join(project, 'revisions')), before)
})

test('adoption is explicit, evidence-linked and leaves old records, media and unselected choices intact', t => {
  const project = reviewed(t)
  const before = files(project)
  const decision = fixture('adopt')
  for (const edit of [
    d => { d.evidence[0].findingId = 'missing' },
    d => { d.evidence[0].buildId = 'unknown' },
    d => { d.evidence = [] },
    d => { d.adopt[0].id = 'dash-distance' },
    d => { d.adopt[0].origin = 'assumption' },
    d => { d.childRevision = 'r1' }
  ]) {
    const copy = structuredClone(decision)
    edit(copy)
    assert.throws(() => decide(project,'r1',copy))
    assert.ok(!existsSync(join(project,'revisions/r2')))
  }
  const result = decide(project,'r1',decision)
  assert.equal(result.revision, 'r2')
  const parent = frozen(project,'r1')
  const child = frozen(project,'r2')
  assert.equal(child.game.parent, 'r1')
  assert.deepEqual(child.game.change.evidence, decision.evidence)
  assert.deepEqual(child.game.change.decisionIds, ['threat-display'])
  assert.ok(child.game.experiment.required.includes('threat-display'))
  assert.equal(child.game.decisions.find(d => d.id === 'threat-display').constraint, 'required')
  for (const d of parent.game.decisions.filter(d => d.id !== 'threat-display')) {
    assert.deepEqual(child.game.decisions.find(rule => rule.id === d.id), d)
  }
  for (const m of child.game.media) assert.deepEqual(child.files.get(m.src),parent.files.get(m.src))
  for (const [path, bytes] of Object.entries(before)) assert.deepEqual(readFileSync(join(project,path)), bytes)
  handoff(project,'r2','c')
  const html = render(join(parent.path, 'game.json')).file
  assert.ok(!readFileSync(html,'utf8').includes(decision.adopt[0].value))
  assert.throws(() => decide(project, 'r1', decision), /already exists/)
})

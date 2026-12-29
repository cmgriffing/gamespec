import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { validateGame } from '../skills/gamespec/scripts/validate.mjs'
import { cli, example, fixture, scratch } from './support.mjs'

function check(game, stage) {
  const before = structuredClone(game)
  const report = validateGame(game, { root: example, stage })
  assert.deepEqual(game, before)
  for (const diagnostic of [...report.errors, ...report.advice]) {
    for (const field of ['kind', 'location', 'reason', 'repair']) assert.ok(diagnostic[field], field)
  }
  return report
}

for (const [file, stage] of [['draft', 'draft'], ['proposal', 'proposal'], ['game', 'prototype']]) {
  test('Second Bell validates at ' + stage, () => {
    const report = check(fixture(file))
    assert.equal(report.stage, stage)
    assert.deepEqual(report.errors, [])
  })
}

test('drafts allow omissions, proposals need a coherent loop, later stages are assessed on copies', () => {
  const draft = fixture('draft')
  assert.ok(check(draft, 'proposal').errors.some(e => e.location === '/concept/experience'))
  const proposal = fixture('proposal')
  const report = check(proposal, 'prototype')
  for (const field of ['hypothesis', 'checks', 'playtest']) {
    assert.ok(report.errors.some(e => e.location === '/experiment/' + field))
  }
  assert.equal(check(proposal).valid, true)
  delete proposal.play.loop
  assert.equal(check(proposal).valid, false)
  assert.equal(check(fixture(), 'draft').valid, false)
})

test('reject unsupported versions and malformed drafts before semantic checks', () => {
  for (const input of [null, [], {}, { ...fixture('draft'), schemaVersion: '9' },
    { ...fixture('draft'), play: 'jump' }, { ...fixture('draft'), title: '  ' },
    { ...fixture('draft'), decisions: [null] }, { ...fixture('draft'), stage: 'final' }]) {
    const report = check(input)
    assert.ok(!report.valid && report.errors.every(e => e.kind === 'schema'))
  }
  assert.match(check({ schemaVersion: 10 }).errors[0].reason, /Unsupported/)
})

test('a missing mechanic reference produces one repair naming the needed decision', () => {
  const g = fixture()
  g.play.mechanics[0].decisionIds = ['timing','dash-distance']
  const {errors} = check(g)
  assert.equal(errors.length, 1)
  assert.match(errors[0].repair, /draw-policy/)
})

test('valid and invalid CLI inputs are byte-for-byte unchanged', t => {
  const file = join(scratch(t), 'game.json')
  for (const content of ['{broken', '{"schemaVersion":"999"}', JSON.stringify(fixture('proposal'))]) {
    writeFileSync(file, content)
    const result = cli('validate', file)
    assert.equal(result.status, content.includes('proposal') ? 0 : 1)
    assert.equal(readFileSync(file, 'utf8'), content)
    if (result.status) assert.ok(JSON.parse(result.stdout || result.stderr).errors[0].repair)
  }
})

const cases = [
  ['missing bounds', g => delete g.decisions[8].bounds, '/decisions/8/bounds'],
  ['inverted bounds', g => { g.decisions[8].bounds.min = 7 }, '/decisions/8/bounds'],
  ['duplicate rule', g => g.decisions.push(g.decisions[0]), '/decisions/11/id'],
  ['duplicate action', g => g.play.actions.push(g.play.actions[0]), '/play/actions/2/id'],
  ['duplicate check', g => g.experiment.checks.push(g.experiment.checks[0]), '/experiment/checks/1/id'],
  ['duplicate media', g => g.media.push(g.media[0]), '/media/3/id'],
  ['duplicate mechanic', g => g.play.mechanics.push(g.play.mechanics[0]), '/play/mechanics/2/id'],
  ['unknown action', g => { g.experiment.checks[0].actionId = 'removed' }, '/experiment/checks/0/actionId', /removed/],
  ['unknown mechanic rule', g => { g.play.mechanics[0].decisionIds.push('ghost') }, '/play/mechanics/0/decisionIds/3'],
  ['unknown check rule', g => { g.experiment.checks[0].assertions[0].decisionId = 'ghost' }, '/experiment/checks/0/assertions/0/decisionId'],
  ['unresolved blocker', g => g.unresolved = [{id:'camera', question:'Who controls it?', blocking:true}], '/unresolved/0'],
  ['missing input', g => { g.media[0].src = 'assets/no-image.png' }, '/media/0/src'],
  ['unknown input', g => { g.play.loop[0].mediaId = 'unlisted' }, '/play/loop/0/mediaId'],
  ['excluded action', g => { g.decisions[9].id = 'play-card' }, '/experiment/checks/0/actionId'],
  ['require excluded feature', g => g.experiment.required.push('persistent-upgrades'), '/experiment/required/2'],
  ['contradictory rules', g => g.decisions.push({ ...g.decisions[0], id:'upgrades', subject:'Persistent upgrades' }), '/decisions/11/subject'],
  ['detection constraint', g => { g.play.mechanics[1].decisionIds = ['timing'] }, '/play/mechanics/1/decisionIds'],
  ['cards constraint', g => { g.play.mechanics[0].decisionIds = ['timing'] }, '/play/mechanics/0/decisionIds'],
  ['implicit fixed choice', g => { g.decisions[4].value = 2 }, '/decisions/4/value']
]
for (const [description, edit, location, pattern = /./] of cases) {
  test('diagnose ' + description, () => {
    const g = fixture()
    edit(g)
    const { errors } = check(g)
    assert.ok(errors.some(e => e.location === location && pattern.test(e.reason)), JSON.stringify(errors))
  })
}

test('a shared check cannot fix an open two-tile dash, contradict a rule or narrow a bound', () => {
  for (const assertion of [
    { decisionId:'dash-distance', operator:'equals', value:2 },
    { decisionId:'threat-display', operator:'equals', value:'countdown' },
    { decisionId:'timing', operator:'equals', value:'real-time' },
    { decisionId:'encounter-length', operator:'between', bounds:{min:3,max:4,unit:'minutes'} },
    { decisionId:'encounter-length', operator:'between', bounds:{min:2,max:5,unit:'seconds'} }
  ]) {
    const g = fixture()
    g.experiment.checks[0].assertions.push(assertion)
    const conflict = check(g).errors.find(e => e.location === '/experiment/checks/0/assertions/2')
    assert.ok(conflict.reason.includes(assertion.decisionId))
    assert.match(conflict.repair, /local check/)
  }
})

test('delegation, a future idea and design concerns do not become blockers', () => {
  const g = fixture()
  g.unresolved = [{id:'music', question:'Which instruments?', blocking:false}]
  g.concerns = ['Will a new player see the danger?']
  g.experiment.checks[0].assertions.push(
    {decisionId:'persistent-upgrades', operator:'absent'},
    {decisionId:'encounter-length', operator:'between', bounds:g.decisions[8].bounds}
  )
  const report = check(g)
  assert.deepEqual(report.errors, [])
  assert.equal(report.advice[0].kind, 'design')
  assert.equal(g.decisions.find(d => d.id === 'draw-policy').constraint, 'open')
})

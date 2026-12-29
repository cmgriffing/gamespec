import test from 'node:test'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { cli, fixture, scratch } from './support.mjs'

function call(...args) {
  const result = cli(...args)
  assert.equal(result.status, 0, result.stderr)
  return JSON.parse(result.stdout)
}

test('fresh sessions use current commitments, keep deferrals and revisit changed dependencies only', t => {
  const root = scratch(t)
  const file = join(root, 'game.json')
  const g = fixture()
  g.unresolved = [{id:'guard-reaction',question:'React mid-move?',blocking:false}]
  g.decisions.push({id:'turn-order',subject:'Order',constraint:'required',origin:'designer',
    rationale:'Let the guard respond.',value:'player first',dependsOn:['patrol-advance']})
  writeFileSync(file, JSON.stringify(g))
  call('checkpoint', file, '--addressed', 'timing.shared,cards.draw', '--defer', 'card-cost', '--next', 'guard-reaction')
  const contents = readFileSync(join(root, 'work.json'), 'utf8')
  assert.ok(!contents.includes('turn-based') && !contents.includes(g.presentation.art))
  const before = call('resume', file)
  assert.deepEqual(before.addressed, ['timing.shared', 'cards.draw'])
  assert.equal(before.next, 'guard-reaction')
  assert.deepEqual(before.changed, [])
  assert.equal(call('questions', file, 'cards.cost').prompts.length, 0)
  assert.equal(call('questions', file, 'cards.cost', '--revisit', 'card-cost').prompts.length, 1)

  g.decisions[0].value = 'real-time'
  writeFileSync(file, JSON.stringify(g))
  const resumed = call('resume', file)
  assert.deepEqual(resumed.changed, ['timing'])
  assert.deepEqual(resumed.reconsider.decisions.sort(), ['detection', 'patrol-advance', 'turn-order'])
  assert.deepEqual(resumed.reconsider.checks, ['advance-once'])
  assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')), g)
  assert.equal(readFileSync(join(root, 'work.json'), 'utf8'), contents)
})

test('missing, stale and broken checkpoints cannot overwrite the source or hide new work', t => {
  const root = scratch(t)
  const file = join(root, 'draft.json')
  const work = join(root, 'work.json')
  const g = fixture('draft')
  g.presentation = { art: 'Paper puppets' }
  writeFileSync(file, JSON.stringify(g))
  const first = call('resume', file)
  assert.equal(first.status, 'missing')
  assert.equal(first.next, 'detection')
  assert.ok(!existsSync(work))
  call('checkpoint', file, '--defer', 'detection', '--stage', 'proposal')
  g.revision = 'r2'
  writeFileSync(file, JSON.stringify(g))
  const stale = call('resume', file)
  assert.equal(stale.status, 'stale')
  assert.equal(stale.stage, 'draft')
  assert.equal(stale.next, 'detection')
  writeFileSync(work, 'unrelated')
  assert.equal(call('resume', file).status, 'invalid')
  assert.equal(cli('checkpoint', file).status, 1)
  assert.equal(readFileSync(work, 'utf8'), 'unrelated')
  assert.equal(readFileSync(file, 'utf8'), JSON.stringify(g))
})

test('an answered next topic disappears on resume even when its old question was addressed', t => {
  const file = join(scratch(t), 'game.json')
  const g = fixture('draft')
  g.play = { mechanics: [{id:'detection',name:'Guards'}] }
  writeFileSync(file, JSON.stringify(g))
  call('checkpoint', file, '--addressed', 'stealth.senses')
  delete g.unresolved
  g.decisions.push(fixture().decisions.find(d => d.id === 'detection'))
  writeFileSync(file, JSON.stringify(g))
  assert.equal(call('resume', file).next, 'suspicion')
})

test('a finished proposal stops cleanly and an explicit next topic respects current presentation answers', t => {
  const file = join(scratch(t), 'game.json')
  const g = fixture('proposal')
  writeFileSync(file, JSON.stringify(g))
  assert.equal(call('resume', file).next, null)
  call('checkpoint', file, '--next', 'art-direction')
  assert.equal(call('resume', file).next, 'art-direction')
  g.presentation = { art: 'Ink and paper' }
  writeFileSync(file, JSON.stringify(g))
  assert.equal(call('resume', file).next, null)
  call('checkpoint', file, '--stage', 'prototype')
  assert.equal(call('resume', file).next, 'hypothesis')
})

import assert from 'node:assert/strict'
import test from 'node:test'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { files, fixture, scratch } from './support.mjs'

test('fresh CLI processes take a pitch to two clean handoffs, compare fixtures and freeze an evidence-linked child', t => {
  const script = fileURLToPath(new URL('../examples/walkthrough.mjs', import.meta.url))
  const root = scratch(t)
  const result = JSON.parse(execFileSync(process.execPath, [script, join(root,'new project')], {cwd:root,encoding:'utf8'}))
  const read = path => JSON.parse(readFileSync(join(result.project,path)))
  assert.deepEqual(result.asked, ['hybrid.reaction','stealth.senses'])
  assert.equal(result.next, 'detection')
  assert.ok(result.results.every(r => r.fixture && !r.complete))
  const shared = id => files(join(result.project, 'runs/r1', id,'handoff/shared'))
  assert.deepEqual(shared('a'), shared('b'))
  const comparison = read('runs/r1/comparison.json')
  assert.equal(comparison.groups[0].runs.length,2)
  assert.ok(comparison.groups[0].runs.every(r => r.mode === 'independent'))
  const child = read('revisions/r2/game.json')
  assert.equal(child.parent, result.parent.revision)
  assert.equal(child.change.evidence[0].findingId, 'preview')
  assert.deepEqual(read('revisions/r1/game.json'), fixture())
})

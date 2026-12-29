import assert from 'node:assert/strict'
import test from 'node:test'
import { cpSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { cli, example, files, fixture, scratch } from './support.mjs'
import { freeze, handoff } from '../skills/gamespec/scripts/project.mjs'
import { render } from '../skills/gamespec/scripts/render.mjs'
import { interpret, loadBuild } from '../skills/gamespec/scripts/interpretation.mjs'

test('reject incomplete experiments without leaving a frozen directory or modifying the proposal', t => {
  const project = scratch(t)
  const proposal = join(example, 'proposal.json')
  const before = readFileSync(proposal)
  const result = cli('freeze', proposal, project)
  assert.equal(result.status, 1)
  assert.ok(JSON.parse(result.stderr).errors.some(e => e.location === '/experiment/hypothesis'))
  assert.deepEqual(readFileSync(proposal), before)
  assert.deepEqual(readdirSync(project), [])
})

test('a frozen brief survives edits to the source and cannot be overwritten or silently modified', t => {
  const project = scratch(t)
  const source = join(project, 'source')
  cpSync(example, source, {recursive:true})
  const file = join(source, 'game.json')
  const {path} = freeze(file, project)
  const snapshot = files(path)
  writeFileSync(file, JSON.stringify({...fixture(),title:'Replacement'}))
  assert.throws(() => freeze(file, project), /already exists/)
  assert.deepEqual(files(path), snapshot)
  assert.throws(() => handoff(project, 'r1', '../escape'), /Invalid/)
  writeFileSync(join(path, 'game.json'), JSON.stringify({...fixture(),title:'Tampered'}))
  assert.throws(() => handoff(project, 'r1', 'a'), /changed/)
  assert.ok(!existsSync(join(project, 'runs')))
  writeFileSync(join(path, 'game.json'), snapshot['game.json'])
  writeFileSync(join(path, 'assets/watch.png'), readFileSync(join(path, 'assets/resolve.png')))
  assert.throws(() => handoff(project, 'r1', 'a'), /changed/)
})

test('only canonical JSON and named builder materials enter each independent shared directory', t => {
  const project = scratch(t)
  const {path} = freeze(join(example, 'game.json'), project)
  render(join(path, 'game.json'))
  writeFileSync(join(path, 'work.json'), 'private')
  writeFileSync(join(path, 'assets/unrelated.png'), 'unused')
  const a = handoff(project, 'r1', 'a')
  writeFileSync(join(a.path, '..', 'evaluation.json'), 'old result')
  writeFileSync(join(a.path, '..', 'interpretation.json'), 'prior choices')
  const b = handoff(project, 'r1', 'b')
  assert.throws(() => handoff(project, 'r1', 'a'), /already exists/)
  const shared = files(join(a.path, 'shared'))
  assert.deepEqual(Object.keys(shared).sort(), ['assets/choose.png','assets/watch.png','game.json'])
  assert.deepEqual(shared, files(join(b.path, 'shared')))
  assert.deepEqual(JSON.parse(shared['game.json']), fixture())
  assert.deepEqual(readdirSync(b.path).sort(), ['run.json','shared'])
  assert.equal(b.mode, 'independent')
  assert.equal(JSON.parse(readFileSync(join(b.path, 'run.json'))).runId, 'b')
})

test('labeled directions stay separate, preserve constraints and cannot change another run', t => {
  const project = scratch(t)
  const {path} = freeze(join(example, 'game.json'), project)
  const before = files(path)
  const a = handoff(project, 'r1', 'a', fixture('sound'))
  const original = files(a.path)
  const b = handoff(project, 'r1', 'b', fixture('visual'))
  assert.equal(a.mode, 'directed')
  assert.deepEqual(a.direction, fixture('sound'))
  assert.deepEqual(b.direction, fixture('visual'))
  assert.deepEqual(files(join(a.path, 'shared')), files(join(b.path, 'shared')))
  assert.deepEqual(files(a.path), original)
  assert.deepEqual(files(path), before)
  for (const direction of [
    {decisionId:'timing',value:'real-time'},
    {decisionId:'persistent-upgrades',value:true},
    {decisionId:'encounter-length',value:7,unit:'minutes'},
    {decisionId:'encounter-length',value:3,unit:'seconds'},
    {decisionId:'unknown',value:'off'}
  ]) {
    assert.throws(() => handoff(project, 'r1', 'other', direction), new RegExp(direction.decisionId))
  }
  assert.ok(!existsSync(join(project,'runs/r1/other')))
  handoff(project, 'r1', 'other', {decisionId:'encounter-length',value:3,unit:'minutes'})
})

test('store independent interpretations with matching identities and distinct local procedures', t => {
  const project = scratch(t)
  const {path} = freeze(join(example, 'game.json'), project)
  const snapshot = files(path)
  for (const id of ['a','b']) {
    handoff(project,'r1',id)
    const record = fixture('runs/' + id + '/interpretation')
    for (const key of ['gameId','revision','runId']) {
      assert.throws(() => interpret(project,'r1',id,{...record,[key]:'other'}), /does not match/)
    }
    for (const key of ['launch','reset','choices','assumptions','deviations','build','localChecks']) {
      const invalid = structuredClone(record)
      delete invalid[key]
      assert.throws(() => interpret(project, 'r1',id, invalid), new RegExp(key))
    }
    const invalid = structuredClone(record)
    invalid.localChecks[0].id = 'advance-once'
    assert.throws(() => interpret(project,'r1',id,invalid), /Duplicate/)
    assert.throws(() => interpret(project,'r1',id,{...record,choices:[{decisionId:'timing',value:'real-time'}]}), /deviation/)
    interpret(project,'r1',id,record)
    assert.deepEqual(loadBuild(project,'r1',id).interpretation,record)
    assert.throws(() => interpret(project,'r1',id,record), /already exists/)
  }
  assert.deepEqual(files(path), snapshot)
})

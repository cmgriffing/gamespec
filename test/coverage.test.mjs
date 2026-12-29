import assert from 'node:assert/strict'
import test from 'node:test'
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { fixture, scratch } from './support.mjs'
import * as expanded from '../skills/gamespec/scripts/catalog.mjs'
import { checkCatalog, readCatalog } from '../skills/gamespec/scripts/coverage.mjs'
import { lookup, questions } from '../skills/gamespec/scripts/catalog.mjs'

function appendix() {
  const root = new URL('../openspec/changes/', import.meta.url)
  const file = 'add-gamespec-workflow/genre-coverage.md'
  if (existsSync(new URL(file, root))) return readFileSync(new URL(file, root), 'utf8')
  const archive = new URL('archive/', root)
  const change = readdirSync(archive).find(name => name.endsWith('-add-gamespec-workflow'))
  return readFileSync(new URL(change + '/genre-coverage.md', archive), 'utf8')
}

const data = readCatalog()
test('a small catalog and all twelve families yield the same focused trace', async t => {
  const root = scratch(t)
  const scripts = join(root, 'scripts')
  const catalog = join(root, 'catalog')
  mkdirSync(scripts)
  mkdirSync(join(catalog,'prompts'), { recursive:true })
  for (const file of ['catalog.mjs', 'io.mjs']) {
    copyFileSync(new URL('../skills/gamespec/scripts/' + file, import.meta.url), join(scripts, file))
  }
  // In this isolated copy no unrelated question files or workflow guides exist.
  const put = (name, value) => writeFileSync(join(catalog, name + '.json'), JSON.stringify(value))
  const systems = ['card-play','detection','timing','custom']
  put('mechanics', Object.fromEntries(systems.map(id => [id, data.mechanics[id]])))
  put('profiles', data.profiles.filter(p => p.id === 'stealth'))
  put('topics', data.topics.filter(q => q.needs.every(m => systems.includes(m))))
  put('prompts/hybrid', { reaction:data.prompts.hybrid.reaction })
  put('prompts/stealth', { senses:data.prompts.stealth.senses })
  const small = await import(pathToFileURL(join(scripts, 'catalog.mjs')))
  function focus(library) {
    const game = fixture('draft')
    const matches = library.lookup('A stealth card game')
    const options = {mechanics:matches.mechanics.join(',')}
    const topics = library.selectTopics(game,options)
    const result = library.questions(game,'timing.shared,stealth.senses,hybrid.reaction',options)
    return { matches, topics, result }
  }
  assert.deepEqual(focus(expanded), focus(small))
  assert.deepEqual(focus(expanded).result.prompts.map(q => q.id), ['hybrid.reaction','stealth.senses'])
})
test('coverage detects lost questions, trials, aliases, IDs, dependencies and broken references', () => {
  const checks = [
    [d => d.profiles.find(p => p.id === 'stealth').questionIds.pop(), 'stealth', /two distinct/],
    [d => { delete d.prompts.stealth.senses.trial; delete d.prompts.stealth.fade.trial }, 'stealth', /trial/],
    [d => d.profiles.push(d.profiles[0]), 'profiles', /Duplicate/],
    [d => d.profiles[0].aliases.push('?!'), 'profiles', /alias/],
    [d => d.topics.push(d.topics[0]), 'topics', /Duplicate/],
    [d => d.topics[0].needs.push('nonexistent'), 'topics', /Unknown mechanic/],
    [d => d.topics[0].followUps = ['cards.cost'], 'topics', /follow-up/],
    [d => { delete d.prompts.stealth.senses }, 'stealth', /Missing/]
  ]
  for (const [edit, path, pattern] of checks) {
    const changed = structuredClone(data)
    edit(changed)
    const { errors } = checkCatalog(changed)
    assert.ok(errors.some(e => e.location.includes(path) && pattern.test(e.reason)), JSON.stringify(errors))
  }
})

test('every appendix profile is discoverable and yields two applicable prompts and a trial', () => {
  const result = checkCatalog(data)
  assert.deepEqual(result.errors, [])
  assert.ok(result.profiles >= 120 && result.families >= 12)
  let family = 0
  let rows = 0
  for (const line of appendix().split('\n')) {
    if (/^## \d+\./.test(line)) family++
    if (!line.startsWith('| ') || line.startsWith('| Profile') || line.startsWith('| ---')) continue
    const label = line.split('|')[1].trim()
    const p = data.profiles.find(p => p.label === label && p.family === family)
    assert.ok(p, 'Missing ' + label)
    for (const key of [p.id, p.label, ...p.aliases, ...p.mechanics]) {
      assert.ok(lookup(key).profiles.some(candidate => candidate.id === p.id), p.id + ' via ' + key)
    }
    const { prompts } = questions({}, p.questionIds.join(','), { profiles:p.id })
    assert.ok(prompts.length >= 2 && prompts.some(q => q.trial), label)
    rows++
  }
  assert.equal(rows, 120)
})

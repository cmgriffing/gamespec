import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// Replay designer answers and illustrative reports. No model, builder or human tester is invoked.
const here = dirname(fileURLToPath(import.meta.url))
const input = (...parts) => join(here, 'second-bell', ...parts)
const script = resolve(here, '../skills/gamespec/scripts/gamespec.mjs')
const project = process.argv[2] ? resolve(process.argv[2]) : mkdtempSync(join(tmpdir(), 'gamespec-walkthrough-'))
if (process.argv[2]) mkdirSync(project)
const edit = join(project, 'authoring')
mkdirSync(edit)
const file = join(edit, 'game.json')
const read = path => JSON.parse(readFileSync(path, 'utf8'))
const write = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + '\n')
const command = (...args) => JSON.parse(execFileSync(process.execPath, [script, ...args], { cwd: project, encoding: 'utf8' }))

const draft = read(input('draft.json'))
write(file, draft)
command('validate', file)
const { mechanics } = command('lookup', draft.concept.genres.join(' '))
const systems = ['--mechanics', mechanics.join(',')]
const {topics} = command('topics', file, ...systems)
const {prompts} = command('questions', file, topics.slice(0,2).map(t => t.id).join(','), ...systems)
command('checkpoint', file, '--addressed', 'timing.shared', '--next', 'detection')
const resumed = command('resume', file)
write(file, { ...draft, ...read(input('proposal.json')) })
command('validate', file)
command('render', file, '--out', join(edit, 'proposal.html'))

// These snapshots stand in for the designer's answers to the remaining questions.
cpSync(input('assets'), join(edit, 'assets'), {recursive:true})
write(file, read(input('game.json')))
command('validate', file, '--stage', 'prototype')
const parent = command('freeze', file, project)
for (const id of ['a', 'b']) command('handoff', project, 'r1', id)
const results = []
for (const id of ['a', 'b']) {
  command('interpret', project, 'r1', id, input('runs', id, 'interpretation.json'))
  const pending = command('plan', project, 'r1', id)
  write(join(edit, id + '-plan.json'), pending)
  results.push(command('evaluate', project, 'r1', id, input('runs', id, 'evaluation.json')))
}
const comparison = command('compare', project, 'r1/a', 'r1/b')
write(join(project, 'runs/r1/comparison.json'), comparison)
const child = command('decide', project, 'r1', input('adopt.json'))
for (const {path} of [parent,child]) command('render', join(path, 'game.json'))
console.log(JSON.stringify({
  project, notice:'Fixtures only. No prototype was built or playtested.',
  asked:prompts.map(p => p.id), next:resumed.next, results, parent, child
}, null, 2))

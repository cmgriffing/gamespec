#!/usr/bin/env node
import { dirname } from 'node:path'
import { parseArgs } from 'node:util'
import { fail, issue, readJson } from './io.mjs'

const help = `Usage: gamespec <command> [options]
  guide author [draft|proposal|prototype]
  guide validate|review|handoff|evaluate|revise
  validate GAME [--stage proposal|prototype]
  lookup "pitch, genre or mechanic"
  catalog-check
  topics GAME [--profiles IDS] [--mechanics IDS] [--defer TARGETS] [--revisit TARGETS] [--after ID]
  questions GAME IDS [same options as topics]
  checkpoint GAME [--stage STAGE] [--addressed IDS] [--defer TARGETS] [--next TARGET]
  resume GAME
  render GAME [--out PAGE.html]
  freeze GAME PROJECT
  handoff PROJECT REVISION RUN [--direction FILE]
  interpret PROJECT REVISION RUN FILE
  plan PROJECT REVISION RUN
  assess PROJECT REVISION RUN FILE
  evaluate PROJECT REVISION RUN FILE
  compare PROJECT REVISION/RUN REVISION/RUN [...]
  decide PROJECT REVISION FILE
  Supply comma-separated IDs and targets.`

async function main([command = 'help', ...args]) {
  if (command === 'help' || command === '--help') return console.log(help)
  function parse(min, max = min, flags = []) {
    const options = Object.fromEntries(flags.map(key => [key, { type: 'string' }]))
    const { positionals, values } = parseArgs({ args, options, allowPositionals: true })
    if (positionals.length < min || positionals.length > max) fail('/', 'Wrong number of arguments for ' + command, help)
    return [positionals, values]
  }

  if (command === 'guide') {
    const [params] = parse(1, 2)
    return (await import('./guide.mjs')).guide(...params)
  }
  if (command === 'validate') {
    const [[file], { stage }] = parse(1, 1, ['stage'])
    return (await import('./validate.mjs')).validateGame(readJson(file), { root: dirname(file), stage })
  }
  if (command === 'lookup') {
    const [[query]] = parse(1)
    return (await import('./catalog.mjs')).lookup(query)
  }
  if (command === 'catalog-check') {
    parse(0)
    return (await import('./coverage.mjs')).checkCatalog()
  }
  if (command === 'topics' || command === 'questions') {
    const count = command === 'topics' ? 1 : 2
    const [[file, ids], options] = parse(count, count, ['profiles', 'mechanics', 'defer', 'revisit', 'after'])
    const { selectTopics, questions } = await import('./catalog.mjs')
    const { assertSchema } = await import('./schema.mjs')
    const game = readJson(file)
    assertSchema('game', game)
    const { interviewOptions } = await import('./progress.mjs')
    const active = interviewOptions(file, game, options)
    return command === 'topics' ? selectTopics(game, active) : questions(game, ids, active)
  }
  if (command === 'checkpoint' || command === 'resume') {
    const flags = command === 'checkpoint' ? ['stage', 'addressed', 'defer', 'next'] : []
    const [[file], options] = parse(1, 1, flags)
    return (await import('./progress.mjs')).progress(file, options, command === 'checkpoint')
  }
  if (command === 'render') {
    const [[file], { out }] = parse(1, 1, ['out'])
    return (await import('./render.mjs')).render(file, out)
  }
  if (command === 'freeze') {
    const [params] = parse(2)
    return (await import('./project.mjs')).freeze(...params)
  }
  if (command === 'handoff') {
    const [params, { direction }] = parse(3, 3, ['direction'])
    return (await import('./project.mjs')).handoff(...params, direction === undefined ? undefined : readJson(direction))
  }
  if (command === 'interpret') {
    const [[project, revision, run, file]] = parse(4)
    return (await import('./interpretation.mjs')).interpret(project, revision, run, readJson(file))
  }
  if (command === 'plan') {
    const [params] = parse(3)
    return (await import('./evaluation.mjs')).plan(...params)
  }
  if (command === 'assess' || command === 'evaluate') {
    const [[project, revision, run, file]] = parse(4)
    return (await import('./evaluation.mjs')).evaluate(project, revision, run, readJson(file), command === 'assess')
  }
  if (command === 'compare') {
    const [[project, ...runs]] = parse(3, Infinity)
    return (await import('./compare.mjs')).compare(project, runs)
  }
  if (command === 'decide') {
    const [[project, revision, file]] = parse(3)
    return (await import('./decide.mjs')).decide(project, revision, readJson(file))
  }
  fail('/', 'Unknown command ' + command, help)
}

try {
  const result = await main(process.argv.slice(2))
  if (result !== undefined) console.log(JSON.stringify(result, null, 2))
  if (result?.valid === false) process.exitCode = 1
} catch (error) {
  const report = error.report ?? { valid: false, errors: [issue('io', '/', error.message, 'Check the arguments and file permissions.')], advice: [] }
  console.error(JSON.stringify(report, null, 2))
  process.exitCode = 1
}

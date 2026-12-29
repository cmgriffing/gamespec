import { createHash } from 'node:crypto'
import { existsSync, lstatSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { list, selectTopics } from './catalog.mjs'
import { fail, readJson, replaceFile } from './io.mjs'
import { assertSchema } from './schema.mjs'

const stages = ['draft', 'proposal', 'prototype']
const fileFor = file => join(dirname(file), 'work.json')
const strings = value => Array.isArray(value) && value.every(s => typeof s === 'string')

function signatures(game) {
  // Store fingerprints of commitments, never a second copy of their answers.
  return Object.fromEntries((game.decisions ?? []).map(d => {
    const b = d.bounds
    const commitment = [d.constraint, d.value, b?.min, b?.max, b?.unit, d.dependsOn?.toSorted()]
    return [d.id, createHash('sha256').update(JSON.stringify(commitment)).digest('hex').slice(0, 16)]
  }))
}

function readWork(file, game) {
  const path = fileFor(file)
  if (!existsSync(path)) return { status: 'missing' }
  let saved
  try {
    if (!lstatSync(path).isFile()) return { status: 'invalid' }
    saved = readJson(path)
  } catch {
    return { status: 'invalid' }
  }
  if (saved?.operation !== 'author' || !stages.includes(saved.stage) || !strings(saved.addressed) ||
      !strings(saved.deferred) || !saved.signatures || typeof saved.signatures !== 'object' ||
      !(saved.next === null || typeof saved.next === 'string')) return { status: 'invalid' }
  if (saved.gameId !== game.gameId || saved.revision !== game.revision) return { status: 'stale' }
  return { status: 'current', saved }
}

export function interviewOptions(file, game, options) {
  const { saved } = readWork(file, game)
  return { ...options, defer: [...(saved?.deferred ?? []), ...list(options.defer)].join(',') }
}

function reconsider(game, changed) {
  const affected = new Set(changed)
  const decisions = []
  for (let more = true; more;) {
    more = false
    for (const rule of game.decisions ?? []) {
      if (!affected.has(rule.id) && rule.dependsOn?.some(id => affected.has(id))) {
        decisions.push(rule.id)
        affected.add(rule.id)
        more = true
      }
    }
  }
  const checks = (game.experiment?.checks ?? []).filter(check =>
    check.assertions.some(a => affected.has(a.decisionId))).map(check => check.id)
  return { decisions, checks }
}

function nextTopic(game, stage, current, deferred, requested, saved) {
  const fields = {
    title: game.title, pitch: game.concept?.pitch, experience: game.concept?.experience,
    loop: game.play?.loop, audience: game.concept?.audience, 'art-direction': game.presentation?.art,
    hypothesis: game.experiment?.hypothesis, setup: game.experiment?.setup, scope: game.experiment?.scope,
    checks: game.experiment?.checks, playtest: game.experiment?.playtest
  }
  const pending = id => !deferred.includes(id) && !Object.hasOwn(current, id) &&
    !(Object.hasOwn(fields, id) && fields[id] !== undefined)
  if (requested) {
    if (!pending(requested)) fail('/next', 'The next topic is already answered or deferred.', 'Choose a current unresolved topic.')
    return requested
  }
  const unresolved = (game.unresolved ?? []).filter(u => pending(u.id))
  const topics = game.play?.mechanics?.length
    ? selectTopics(game, { defer: deferred.join(',') }).topics.map(q => q.target).filter(pending)
    : []
  if (saved && pending(saved) &&
      (Object.hasOwn(fields, saved) || unresolved.some(u => u.id === saved) || topics.includes(saved))) return saved
  if (unresolved.length) return (unresolved.find(u => u.blocking) ?? unresolved[0]).id
  // An accepted proposal or a finished experiment does not need another interview.
  if (stage === game.stage && stage !== 'draft') return null
  const core = stage === 'prototype' ? ['hypothesis', 'scope', 'setup', 'checks', 'playtest'] : ['pitch', 'experience', 'loop', 'title']
  return topics[0] ?? core.find(pending) ?? null
}

export function progress(file, options = {}, save = false) {
  const game = readJson(file)
  assertSchema('game', game)
  const { status, saved } = readWork(file, game)
  const current = signatures(game)
  const changed = saved ? [...new Set([...Object.keys(current), ...Object.keys(saved.signatures)])]
    .filter(id => saved.signatures[id] !== current[id]) : []
  const stage = options.stage ?? (stages.indexOf(saved?.stage) > stages.indexOf(game.stage) ? saved.stage : game.stage)
  if (!stages.includes(stage)) fail('/stage', 'Unknown stage.', 'Use draft, proposal or prototype.')
  const deferred = [...new Set(options.defer === undefined ? saved?.deferred : list(options.defer))]
    .filter(id => !Object.hasOwn(current, id))
  const addressed = [...new Set([...(saved?.addressed ?? []), ...list(options.addressed)])]
  const next = nextTopic(game, stage, current, deferred, options.next, saved?.next)
  const checkpoint = { gameId: game.gameId, revision: game.revision, operation: 'author', stage, addressed, deferred, next }
  if (save) {
    if (status === 'invalid') fail('/work.json', 'This file is not an interview checkpoint.', 'Preserve it elsewhere before saving progress.')
    replaceFile(fileFor(file), JSON.stringify({ ...checkpoint, signatures: current }, null, 2) + '\n')
  }
  return { ...checkpoint, status: save ? 'saved' : status, changed, reconsider: reconsider(game, changed) }
}

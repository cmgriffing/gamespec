import { createHash } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fail, readJson } from './io.mjs'
import { readAsset } from './media.mjs'
import { assertSchema } from './schema.mjs'
import { assertReady } from './validate.mjs'

export const json = data => JSON.stringify(data, null, 2) + '\n'
export const digest = bytes => createHash('sha256').update(bytes).digest('hex')

export function directory(root, ...segments) {
  for (const segment of segments) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(segment) || segment.length > 80) {
      fail('/id', 'Invalid project ID ' + segment, 'Use lowercase letters, digits and single hyphens.')
    }
    root = join(root, segment)
    const info = lstatSync(root, { throwIfNoEntry: false })
    if (info && !info.isDirectory()) fail(root, 'Expected a project directory.', 'Use a directory without links.')
  }
  return root
}

export function storeRecord(root, name, data) {
  const path = join(root, name + '.json')
  if (existsSync(path)) fail(path, 'This record already exists.', 'Keep the original and use a new identifier.')
  writeFileSync(path, json(data), { flag: 'wx' })
  return path
}

// Stage every file before exposing a new immutable revision or run.
export function publish(path, write) {
  if (existsSync(path)) fail(path, 'This directory already exists.', 'Choose an unused revision or run ID.')
  mkdirSync(dirname(path), { recursive: true })
  const temp = mkdtempSync(join(dirname(path), '.pending-'))
  try {
    write(temp)
    renameSync(temp, path)
  } catch (error) {
    rmSync(temp, { recursive: true, force: true })
    throw error
  }
}

function snapshot(game, root) {
  assertReady(game, root)
  const files = new Map([['game.json', json(game)]])
  for (const m of game.media ?? []) {
    const { bytes } = readAsset(root, m.src)
    if (bytes) files.set(m.src, bytes)
    else if (m.builder === 'required') fail(m.src, 'Required image unavailable.', 'Restore the required file.')
  }
  return files
}

export function writeFiles(root, files) {
  for (const [name, bytes] of files) {
    const path = join(root, name)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, bytes, { flag: 'wx' })
  }
}

const manifest = files => Object.fromEntries(Array.from(files, ([key, bytes]) => [key, digest(bytes)]))

export function freeze(file, project) {
  const game = readJson(file)
  return saveRevision(project, game, dirname(file))
}

export function saveRevision(project, game, root, decision) {
  const files = snapshot(game, root)
  const path = directory(project, 'revisions', game.revision)
  publish(path, dest => {
    writeFiles(dest, files)
    storeRecord(dest, 'manifest', manifest(files))
    if (decision) storeRecord(dest, 'decision', decision)
  })
  return { revision: game.revision, path }
}

export function frozen(project, revision) {
  const path = directory(project, 'revisions', revision)
  const game = readJson(join(path, 'game.json'))
  const files = snapshot(game, path)
  if (game.revision !== revision || !isDeepStrictEqual(readJson(join(path, 'manifest.json')), manifest(files))) {
    fail(path, 'The frozen revision or its inputs changed.', 'Restore the original revision and create a child for edits.')
  }
  return { game, path, files }
}

export function matchIdentity(record, expected) {
  for (const key of ['gameId', 'revision', 'runId', 'buildId']) {
    if (expected[key] !== undefined && record[key] !== expected[key]) {
      fail('/' + key, key + ' does not match ' + expected[key] + '.', 'Use the correct source record for this run.')
    }
  }
}

export function findRule(game, id, path) {
  const rule = game.decisions.find(d => d.id === id)
  if (!rule) fail(path, 'Unknown decision ' + id, 'Refer to a decision in the frozen brief.')
  return rule
}

export function conflicts(rule, choice) {
  if (rule.constraint === 'excluded') return true
  if (rule.constraint === 'required') return rule.value !== choice.value
  const b = rule.bounds
  return !!b && (choice.unit !== b.unit || typeof choice.value !== 'number' || choice.value < b.min || choice.value > b.max)
}

function validateRun(run, game, runId) {
  assertSchema('run', run)
  matchIdentity(run, { ...game, runId })
  if (run.direction) {
    const rule = findRule(game, run.direction.decisionId, '/direction/decisionId')
    if (conflicts(rule, run.direction)) {
      fail('/direction', 'Direction conflicts with ' + rule.constraint + ' decision ' + rule.id + '.',
        'Choose a variation within the brief or create a new revision.')
    }
  }
}

function builderInputs({ game, files }) {
  const allowed = new Set(['game.json', ...(game.media ?? []).filter(m => m.builder !== 'review').map(m => m.src)])
  return new Map([...files].filter(([name]) => allowed.has(name)))
}

export function handoff(project, revision, runId, direction) {
  const source = frozen(project, revision)
  const { game } = source
  const run = { schemaVersion: game.schemaVersion, gameId: game.gameId, revision, runId,
    ...(direction === undefined ? { mode: 'independent' } : { mode: 'directed', direction }) }
  const destination = directory(project, 'runs', revision, runId)
  validateRun(run, game, runId)
  publish(destination, dest => {
    const packet = join(dest, 'handoff')
    writeFiles(join(packet, 'shared'), builderInputs(source))
    storeRecord(packet, 'run', run)
    storeRecord(dest, 'receipt', { run: digest(json(run)) })
  })
  return { ...run, path: join(destination, 'handoff') }
}

export function loadRun(project, revision, runId) {
  const source = frozen(project, revision)
  const path = directory(project, 'runs', revision, runId)
  const packet = directory(path, 'handoff')
  const run = readJson(join(packet, 'run.json'))
  validateRun(run, source.game, runId)
  if (readJson(join(path, 'receipt.json')).run !== digest(json(run))) {
    fail('/direction', 'The issued run was changed.', 'Restore the issued run or prepare a new handoff.')
  }
  const shared = directory(packet, 'shared')
  for (const [name, bytes] of builderInputs(source)) {
    const actual = name === 'game.json' ? readFileSync(join(shared, name)) : readAsset(shared, name).bytes
    if (!actual || digest(actual) !== digest(bytes)) {
      fail(name, 'Handoff differs from its frozen source.', 'Restore the original packet or create another run.')
    }
  }
  return { path, game: source.game, run }
}

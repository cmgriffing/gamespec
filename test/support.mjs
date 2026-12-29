import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readJson } from '../skills/gamespec/scripts/io.mjs'

export const example = fileURLToPath(new URL('../examples/second-bell/', import.meta.url))
export const fixture = (name = 'game') => readJson(join(example, name + '.json'))

export function files(root) {
  return Object.fromEntries(readdirSync(root, { recursive: true, withFileTypes: true })
    .filter(f => f.isFile()).map(f => join(f.parentPath, f.name))
    .map(path => [path.slice(root.length + 1), readFileSync(path)]))
}

export function scratch(t) {
  const path = mkdtempSync(join(tmpdir(), 'gamespec-test-'))
  t.after(() => rmSync(path, { recursive: true, force: true }))
  return path
}

const script = fileURLToPath(new URL('../skills/gamespec/scripts/gamespec.mjs', import.meta.url))
export function cli(...args) {
  return spawnSync(process.execPath, [script, ...args], { cwd: tmpdir(), encoding: 'utf8' })
}

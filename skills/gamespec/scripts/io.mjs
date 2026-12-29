import { readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'

// Regeneration must never write through an existing link to a source file.
export function replaceFile(file, data) {
  const temp = file + '.' + randomUUID() + '.tmp'
  writeFileSync(temp, data, { flag: 'wx' })
  try {
    renameSync(temp, file)
  } catch (error) {
    unlinkSync(temp)
    throw error
  }
}

export function issue(kind, location, reason, repair) {
  return { kind, location: location || '/', reason, repair }
}

export class DiagnosticError extends Error {
  constructor(errors, advice = []) {
    super(errors[0].reason)
    this.report = { valid: false, errors, advice }
  }
}

export function fail(location, reason, repair, kind = 'consistency') {
  throw new DiagnosticError([issue(kind, location, reason, repair)])
}

export function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch (error) {
    const malformed = error instanceof SyntaxError
    fail(String(file), error.message, malformed ? 'Correct the JSON syntax.' : 'Check the file path and permissions.',
      malformed ? 'schema' : 'io')
  }
}

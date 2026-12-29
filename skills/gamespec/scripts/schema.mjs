import Ajv2020 from 'ajv/dist/2020.js'
import { readJson, issue, DiagnosticError } from './io.mjs'

const load = name => readJson(new URL('../schemas/' + name + '.schema.json', import.meta.url))
const ajv = new Ajv2020({ allErrors: true, verbose: true, strict: true, strictRequired: false, ownProperties: true })
ajv.addSchema(load('common'))
const validators = new Map()

function validator(name) {
  if (!validators.has(name)) {
    if (name === 'run' || name === 'interpretation') validator('direction')
    if (name === 'decision') validator('game')
    validators.set(name, ajv.compile(load(name)))
  }
  return validators.get(name)
}

function diagnostic({ keyword, instancePath, message, params, schema }) {
  const field = params.missingProperty ?? params.additionalProperty
  const path = field ? instancePath + '/' + field.replaceAll('~', '~0').replaceAll('/', '~1') : instancePath
  const fixes = {
    required: 'Supply ' + field + ' or continue at an earlier stage.',
    additionalProperties: 'Remove or rename ' + field + '.',
    enum: 'Choose one of ' + params.allowedValues?.join(', ') + '.',
    const: 'Use ' + JSON.stringify(params.allowedValue) + '.',
    uniqueItems: 'Remove the repeated item.',
    minItems: 'Supply at least ' + params.limit + ' item(s).',
    pattern: 'Use nonblank text or a lowercase, hyphenated ID as appropriate.',
    contains: 'Add the missing decision ID ' + schema?.const + ' to this mechanic.',
    'false schema': 'Remove this field or change the decision or operator.'
  }
  return issue('schema', path, message, fixes[keyword] ?? 'Correct the value to match the schema.')
}

export function schemaErrors(name, data) {
  if (data?.schemaVersion !== undefined && data.schemaVersion !== '1.0') {
    return [issue('schema', '/schemaVersion', 'Unsupported GameSpec version ' + JSON.stringify(data.schemaVersion),
      'Use a compatible validator or migrate a copy to version 1.0.')]
  }
  const validate = validator(name)
  if (validate(data)) return []
  // Report the missing member once, without suggesting replacement of every valid ID.
  return validate.errors.filter(e => e.keyword !== 'if' && !e.schemaPath.endsWith('/contains/const')).map(diagnostic)
}

export function assertSchema(name, data) {
  const errors = schemaErrors(name, data)
  if (errors.length) throw new DiagnosticError(errors)
}

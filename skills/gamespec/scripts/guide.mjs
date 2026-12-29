import { readFileSync } from 'node:fs'
import { fail } from './io.mjs'

export function guide(operation, stage) {
  const operations = ['author', 'validate', 'review', 'handoff', 'evaluate', 'revise']
  if (!operations.includes(operation)) fail('/operation', 'Unknown operation.', 'Choose ' + operations.join(', ') + '.')
  const resources = ['references/' + operation + '.md']
  if (operation === 'author') {
    stage ??= 'draft'
    if (!['draft', 'proposal', 'prototype'].includes(stage)) fail('/stage', 'Unknown authoring stage.', 'Choose draft, proposal or prototype.')
    resources.push('references/' + stage + '.md')
  } else if (stage) fail('/stage', 'This guide has no stages.', 'Omit the stage.')
  const instructions = resources.map(path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')).join('\n')
  return { resources, instructions }
}

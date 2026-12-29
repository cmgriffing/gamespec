import { join } from 'node:path'
import { example, fixture, scratch } from './support.mjs'
import { freeze, handoff } from '../skills/gamespec/scripts/project.mjs'
import { interpret } from '../skills/gamespec/scripts/interpretation.mjs'
import { evaluate } from '../skills/gamespec/scripts/evaluation.mjs'

export function experiment(t) {
  const project = scratch(t)
  freeze(join(example, 'game.json'), project)
  return project
}

export function build(project, id, { direction, revision = 'r1', simulated = true } = {}) {
  handoff(project, revision, id, direction)
  const interpretation = { ...fixture('runs/' + id + '/interpretation'), revision }
  const record = { ...fixture('runs/' + id + '/evaluation'), revision, fixture: simulated }
  if (!simulated) interpretation.build = 'local-test-build'
  interpret(project, revision, id, interpretation)
  return record
}

export function reviewed(t) {
  const project = experiment(t)
  for (const id of ['a','b']) {
    const record = build(project, id, { direction: id === 'b' ? fixture('visual') : undefined })
    evaluate(project, 'r1', id, record)
  }
  return project
}

import { schemaErrors } from './schema.mjs'
import { issue, DiagnosticError } from './io.mjs'
import { readAsset } from './media.mjs'

const hardRules = ['required', 'bounded', 'excluded']

function checkAssertion(rule, assertion) {
  if (!hardRules.includes(rule.constraint)) {
    return 'A shared check cannot fix a ' + rule.constraint + ' decision (' + rule.id + ').'
  }
  switch (assertion.operator) {
    case 'verify':
      return
    case 'equals':
      if (rule.constraint === 'required' && rule.value === assertion.value) return
      break
    case 'between': {
      const b = assertion.bounds
      if (rule.constraint === 'bounded' && b.min === rule.bounds.min &&
          b.max === rule.bounds.max && b.unit === rule.bounds.unit) return
      break
    }
    case 'absent':
      if (rule.constraint === 'excluded') return
  }
  return 'Assertion conflicts with the ' + rule.constraint + ' rule ' + rule.id + '.'
}

function consistency(game, stage, root, errors, advice) {
  const error = (path, reason, repair) => errors.push(issue('consistency', path, reason, repair))
  const ready = (path, reason, repair) => (stage === 'prototype' ? errors : advice)
    .push(issue('readiness', path, reason, repair))

  function index(items, path) {
    const map = new Map()
    items?.forEach((item, i) => {
      if (map.has(item.id)) error(path + '/' + i + '/id', 'Duplicate ID ' + item.id, 'Merge the entries or assign distinct IDs.')
      map.set(item.id, item)
    })
    return map
  }
  function resolve(map, id, path) {
    if (!map.has(id)) error(path, 'Unresolved reference ' + id, 'Restore the referenced entry or correct its ID.')
    return map.get(id)
  }
  const play = game.play ?? {}
  const experiment = game.experiment ?? {}
  const rules = index(game.decisions, '/decisions')
  const actions = index(play.actions, '/play/actions')
  const media = index(game.media, '/media')
  index(play.mechanics, '/play/mechanics')
  index(game.unresolved, '/unresolved')
  index(experiment.checks, '/experiment/checks')

  if (game.parent === game.revision) error('/parent', 'A revision cannot be its own parent.', 'Give the child a new revision ID.')
  game.change?.decisionIds.forEach((id, i) => resolve(rules, id, '/change/decisionIds/' + i))
  const players = game.target?.players
  if (players && players.min > players.max) error('/target/players', 'Inverted player count.', 'Set the minimum at or below the maximum.')
  if (game.target?.framework) resolve(rules, game.target.framework, '/target/framework')

  const subjects = new Map()
  game.decisions?.forEach((rule, i) => {
    const path = '/decisions/' + i
    const key = rule.subject.trim().toLowerCase().replace(/\s+/g, ' ')
    if (subjects.has(key)) error(path + '/subject', 'Conflicting decisions for ' + rule.subject + '.',
      'Keep one authoritative value under ' + subjects.get(key) + '.')
    subjects.set(key, rule.id)
    if (rule.bounds && rule.bounds.min > rule.bounds.max) {
      error(path + '/bounds', 'Inverted bounds for ' + rule.id, 'Set min at or below max in the same unit.')
    }
    rule.dependsOn?.forEach((id, j) => {
      const location = path + '/dependsOn/' + j
      const parent = resolve(rules, id, location)
      if (id === rule.id || (parent?.constraint === 'excluded' && rule.constraint !== 'excluded')) {
        error(location, 'Invalid dependency on ' + id, 'Choose another prerequisite or remove the dependency.')
      }
    })
  })
  game.unresolved?.forEach((topic, i) => {
    const path = '/unresolved/' + i
    if (rules.has(topic.id)) error(path, topic.id + ' is both decided and unresolved.', 'Keep only the current state of this topic.')
    if (topic.blocking) ready(path, topic.question, 'Resolve or deliberately delegate ' + topic.id + ' before freezing.')
  })
  for (const [field, allowed] of [['required', ['required', 'bounded']], ['exclusions', ['excluded']]]) {
    experiment[field]?.forEach((id, i) => {
      const path = '/experiment/' + field + '/' + i
      const rule = resolve(rules, id, path)
      if (rule && !allowed.includes(rule.constraint)) error(path, id + ' is ' + rule.constraint + '.',
        'Reference a ' + allowed.join(' or ') + ' decision here.')
    })
  }
  for (const field of ['actions', 'mechanics']) {
    play[field]?.forEach(({ id }, i) => {
      if (rules.get(id)?.constraint === 'excluded') error('/play/' + field + '/' + i,
        id + ' is excluded.', 'Remove the active item or change the exclusion.')
    })
  }
  play.mechanics?.forEach((m, i) => {
    const path = '/play/mechanics/' + i
    m.actionIds?.forEach((id, j) => resolve(actions, id, path + '/actionIds/' + j))
    m.decisionIds?.forEach((id, j) => resolve(rules, id, path + '/decisionIds/' + j))
  })
  play.loop?.forEach((step, i) => {
    if (step.mediaId) resolve(media, step.mediaId, '/play/loop/' + i + '/mediaId')
  })
  experiment.checks?.forEach((check, i) => {
    const path = '/experiment/checks/' + i
    resolve(actions, check.actionId, path + '/actionId')
    if (rules.get(check.actionId)?.constraint === 'excluded') {
      error(path + '/actionId', 'The action ' + check.actionId + ' is excluded.', 'Test an available action.')
    }
    check.assertions.forEach((a, j) => {
      const location = path + '/assertions/' + j
      const rule = resolve(rules, a.decisionId, location + '/decisionId')
      if (!rule) return
      const conflict = checkAssertion(rule, a)
      if (conflict) error(location, conflict,
        'Check a common outcome, reserve this assertion for a local check, or revise the decision.')
    })
  })
  game.media?.forEach((item, i) => {
    const asset = readAsset(root, item.src)
    if (!asset.reason) return
    const path = '/media/' + i + '/src'
    const reason = item.src + ' — ' + asset.reason
    const repair = 'Provide the image in assets/ or correct the reference.'
    if (asset.unsafe) error(path, reason, repair)
    else if (item.builder === 'required') ready(path, reason, repair)
    else advice.push(issue('media', path, reason, repair))
  })
  game.concerns?.forEach((reason, i) => advice.push(issue('design', '/concerns/' + i, reason, 'Investigate during playtesting.')))
}

export function validateGame(game, { root = '.', stage = game?.stage } = {}) {
  const stages = ['draft', 'proposal', 'prototype']
  const errors = schemaErrors('game', game)
  const advice = []
  if (!errors.length) {
    if (stages.indexOf(stage) < stages.indexOf(game.stage)) {
      errors.push(issue('schema', '/stage', 'Invalid or earlier target stage.', 'Request proposal or prototype readiness.'))
    } else if (stage !== game.stage) {
      // Assess a later stage without rewriting the source or assigning any decisions.
      const candidate = { ...game, stage }
      if (stage === 'prototype' && !game.experiment) candidate.experiment = {}
      errors.push(...schemaErrors('game', candidate))
    }
    consistency(game, stage, root, errors, advice)
  }
  return { valid: errors.length === 0, stage, errors, advice }
}

export function assertReady(game, root) {
  const { errors, advice } = validateGame(game, { root, stage: 'prototype' })
  if (game?.stage !== 'prototype') errors.push(issue('readiness', '/stage',
    'Only a prototype can be frozen.', 'Review the experiment and explicitly advance the stage to prototype.'))
  if (errors.length) throw new DiagnosticError(errors, advice)
}

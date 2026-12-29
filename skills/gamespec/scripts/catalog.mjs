import { readJson, fail } from './io.mjs'

const catalog = new URL('../catalog/', import.meta.url)
export const words = s => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
export const list = value => value ? value.split(',').map(s => s.trim()).filter(Boolean) : []

// Search only the small vocabulary. A genre suggests mechanics, never activates them.
export function lookup(query) {
  const profiles = readJson(new URL('profiles.json', catalog))
  const aliases = readJson(new URL('mechanics.json', catalog))
  const phrase = ' ' + words(query) + ' '
  const matches = term => phrase.includes(' ' + words(term) + ' ')
  const found = new Set()
  for (const [id, terms] of Object.entries(aliases)) {
    if ([id, ...terms].some(matches)) found.add(id)
  }
  const selected = profiles.filter(p => [p.id, p.label, ...p.aliases].some(matches) ||
    p.mechanics.some(id => words(id) === words(query)))
  for (const p of selected) for (const id of p.mechanics) found.add(id)
  if (!found.size) found.add('custom')
  return {
    resources: ['catalog/profiles.json', 'catalog/mechanics.json'],
    profiles: selected.map(({ id, label, mechanics }) => ({ id, label, mechanics })),
    mechanics: [...found]
  }
}

export function selectTopics(game, options = {}) {
  const resources = ['catalog/topics.json']
  const topics = readJson(new URL('topics.json', catalog))
  const active = new Set([...(game.play?.mechanics ?? []).map(m => m.id), ...list(options.mechanics)])
  const profiles = list(options.profiles)
  if (profiles.length) {
    resources.push('catalog/profiles.json')
    const index = readJson(new URL('profiles.json', catalog))
    for (const id of profiles) {
      const profile = index.find(p => p.id === id)
      if (!profile) fail('/profiles', 'Unknown profile ' + id, 'Find a profile ID with lookup.')
      for (const mechanic of profile.mechanics) active.add(mechanic)
    }
  }

  const rules = new Map(game.decisions?.map(d => [d.id, d]))
  const deferred = new Set(list(options.defer))
  const revisit = new Set(list(options.revisit))
  const prior = topics.find(q => q.id === options.after)
  if (options.after && !prior) fail('/after', 'Unknown question ID.', 'Use an ID from topics.')
  if (![...active].some(id => topics.some(q => q.needs.includes(id)))) active.add('custom')
  for (const id of active) {
    if ((rules.get(id)?.constraint === 'excluded' || deferred.has(id)) && !revisit.has(id)) active.delete(id)
  }
  const eligible = topics.filter(q =>
    (!prior || prior.followUps?.includes(q.id)) &&
    q.needs.every(id => active.has(id)) &&
    (!q.when || q.when.values.includes(rules.get(q.when.target)?.value)) &&
    (revisit.has(q.target) || (!rules.has(q.target) && !deferred.has(q.target)))
  )
  // A more specific interaction wins over generic prompts for the same decision.
  eligible.sort((a, b) => a.priority - b.priority || b.needs.length - a.needs.length)
  const byTarget = new Map()
  for (const { id, target, summary, priority } of eligible) {
    if (!byTarget.has(target)) byTarget.set(target, { id, target, summary, priority })
  }
  return { resources, mechanics: [...active], topics: [...byTarget.values()] }
}

export function questions(game, ids, options) {
  const { resources, topics } = selectTopics(game, options)
  const requested = new Set(list(ids))
  const selected = topics.filter(q => requested.has(q.id))
  const groups = new Map()
  const prompts = selected.map(topic => {
    requested.delete(topic.id)
    const [group, key] = topic.id.split('.')
    const path = 'prompts/' + group + '.json'
    if (!groups.has(group)) groups.set(group, readJson(new URL(path, catalog)))
    const body = groups.get(group)[key]
    if (!body) fail('/catalog/' + topic.id, 'Missing question body.', 'Run the catalog coverage check.')
    resources.push('catalog/' + path + '#' + key)
    return { ...topic, ...body }
  })
  return { resources, prompts, omitted: [...requested] }
}

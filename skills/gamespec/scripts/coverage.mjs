import { readdirSync } from 'node:fs'
import { issue, readJson } from './io.mjs'
import { schemaErrors } from './schema.mjs'
import { words } from './catalog.mjs'

export function readCatalog() {
  const root = new URL('../catalog/', import.meta.url)
  const get = path => readJson(new URL(path, root))
  const groups = readdirSync(new URL('prompts/', root)).filter(f => f.endsWith('.json'))
  return {
    profiles: get('profiles.json'), mechanics: get('mechanics.json'), topics: get('topics.json'),
    prompts: Object.fromEntries(groups.map(f => [f.slice(0, -5), get('prompts/' + f)]))
  }
}

export function checkCatalog(data = readCatalog()) {
  const errors = schemaErrors('catalog', data)
  if (errors.length) return { valid: false, errors }
  const { profiles, mechanics, topics, prompts } = data
  const add = (path, reason) => errors.push(issue('catalog', path, reason, 'Correct this entry and rerun catalog-check.'))
  if (profiles.length < 120) add('/profiles', 'The initial catalog needs at least 120 profiles.')
  for (let family = 1; family <= 12; family++) {
    if (!profiles.some(p => p.family === family)) add('/profiles', 'Missing family ' + family)
  }
  const checkNeeds = (path, needs) => {
    for (const m of needs) if (!Object.hasOwn(mechanics, m)) add(path, 'Unknown mechanic ' + m)
  }
  const byId = new Map()
  const aliases = new Map()
  function names(path, id, terms) {
    const local = new Set()
    for (const term of terms) {
      const key = words(term)
      if (!key || local.has(key) || (aliases.has(key) && aliases.get(key) !== id)) add(path, 'Invalid or ambiguous alias ' + term)
      aliases.set(key, id)
      local.add(key)
    }
  }
  for (const [id, terms] of Object.entries(mechanics)) names('/mechanics/' + id, id, [id, ...terms])
  aliases.clear()
  const body = id => {
    const [group, key] = id.split('.')
    return prompts[group]?.[key]
  }
  for (const q of topics) {
    const path = '/topics/' + q.id
    if (byId.has(q.id)) add(path, 'Duplicate question ID')
    byId.set(q.id, q)
    checkNeeds(path, q.needs)
    if (!body(q.id)?.prompt) add(path, 'Missing prompt')
  }
  for (const [group, items] of Object.entries(prompts)) {
    for (const key of Object.keys(items)) {
      const id = group + '.' + key
      if (!byId.has(id)) add('/prompts/' + id, 'Unreferenced prompt')
    }
  }
  for (const q of topics) {
    const path = '/topics/' + q.id
    for (const id of q.followUps ?? []) {
      const child = byId.get(id)
      if (!child || child.target === q.target || !child.needs.some(m => q.needs.includes(m)) ||
          (child.when && child.when.target !== q.target)) add(path, 'Inapplicable follow-up ' + id)
    }
    if (q.when && !topics.some(parent => parent.target === q.when.target && parent.followUps?.includes(q.id))) {
      add(path, 'Missing prerequisite for ' + q.when.target)
    }
  }
  const seen = new Set()
  for (const p of profiles) {
    const path = '/profiles/' + p.id
    if (seen.has(p.id)) add(path, 'Duplicate profile ID')
    seen.add(p.id)
    names(path, p.id, [p.label, ...p.aliases])
    if (words(p.id) !== words(p.label)) names(path, p.id, [p.id])
    checkNeeds(path, p.mechanics)
    const targets = new Set()
    let trial = false
    for (const id of p.questionIds) {
      const q = byId.get(id)
      if (!q || !body(id)?.prompt || !q.needs.every(m => p.mechanics.includes(m))) {
        add(path, 'Missing or inapplicable question ' + id)
        continue
      }
      targets.add(q.target)
      trial ||= !!body(id).trial
    }
    if (targets.size < 2) add(path, 'Needs two distinct, applicable decision targets.')
    if (!trial) add(path, 'Needs an observable trial.')
  }
  return { valid: !errors.length, profiles: profiles.length, families: new Set(profiles.map(p => p.family)).size,
    topics: topics.length, mechanics: Object.keys(mechanics).length, errors }
}

import assert from 'node:assert/strict'
import test from 'node:test'
import { fixture } from './support.mjs'
import { lookup, questions, selectTopics } from '../skills/gamespec/scripts/catalog.mjs'

const systems = { mechanics: 'card-play,detection' }

test('a singular card and experimental movement survive a fresh pitch without imposing a movement model', () => {
  const {mechanics} = lookup('stealth card movement guard watch turn-based hand route')
  assert.ok(mechanics.includes('card-play') && mechanics.includes('movement'))
  const game = {decisions:[{id:'movement',constraint:'experimental'}, {id:'grapple',constraint:'excluded'}]}
  assert.deepEqual(selectTopics(game, { mechanics:'grapple' }).topics, [])
  const {topics} = selectTopics(game, { mechanics:mechanics.join(',') })
  assert.ok(topics.every(q => q.target !== 'movement'))
  assert.ok(topics.some(q => q.id === 'hybrid.reaction'))
})

test('jump answers select only applicable follow-ups and suppress excluded grappling', () => {
  const options = { profiles:'precision-platformer,grappling' }
  const g = {decisions:[{id:'jump-type',value:'single'}, {id:'grapple',constraint:'excluded'}]}
  const targets = selectTopics(g, options).topics.map(t => t.target)
  assert.deepEqual(targets.sort(), ['jump-buffer','jump-release','ledge-grace'])
  const follow = () => selectTopics(g, {...options, after:'movement.jump'}).topics.map(t => t.id)
  assert.deepEqual(follow(), ['movement.single'])
  g.decisions[0].value = 'double'
  assert.deepEqual(follow(), ['movement.extra'])
  delete g.decisions[0].value
  assert.deepEqual(follow(), [])
})

test('stealth and extraction reference one detection decision', () => {
  const options = { profiles:'stealth,extraction-shooter' }
  const {topics} = selectTopics({}, options)
  assert.equal(topics.filter(t => t.target === 'detection').length, 1)
  assert.equal(questions(fixture(), 'stealth.senses',options).prompts.length, 0)
})

test('natural-language factory discovery and farming interactions require active systems', () => {
  const match = lookup('Routing resources through conveyor belts and production machines')
  assert.ok(match.profiles.some(p => p.id === 'factory-automation'))
  assert.ok(match.mechanics.includes('production') && match.mechanics.includes('transport'))
  const harvest = options => questions({}, 'hybrid.harvest', options).prompts
  assert.equal(harvest({ profiles:'factory-automation' }).length, 0)
  assert.equal(harvest({ mechanics:'farming' }).length, 0)
  assert.equal(harvest({ profiles:'factory-automation', mechanics:'farming' })[0].target, 'machine-harvest-cost')
  assert.equal(harvest({ profiles:'factory-automation,farming-simulation' }).length, 1)
})

test('unclassified shadow play can use the custom action, effect, feedback, limits and trial', () => {
  assert.deepEqual(lookup('arranging shadows on a courtyard wall').mechanics, ['custom'])
  const g = { play:{mechanics:[{id:'shadow-arranging'}]} }
  const { topics } = selectTopics(g)
  assert.deepEqual(topics.map(q => q.target), [
    'custom-action','custom-effect','custom-feedback','custom-limits','custom-observation'
  ])
  const result = questions(g, topics.map(q => q.id).join(','))
  assert.ok(result.prompts.every(q => q.prompt) && result.prompts.some(q => q.trial))
  assert.ok(result.resources.every(r => r === 'catalog/topics.json' || r.includes('/custom.json')))
})

test('other interaction examples are gated by all of their contributors', () => {
  for (const [id,systems] of [
    ['hybrid.solvability',['generation','puzzle']],
    ['hybrid.separation',['cooperation','survival']],
    ['hybrid.offbeat',['beat','combat']]
  ]) {
    assert.equal(questions({},id,{mechanics:systems.join(',')}).prompts.length, 1)
    for (const mechanics of systems) assert.equal(questions({},id,{mechanics}).prompts.length, 0)
  }
})

test('a short pitch finds systems before any question bodies are opened', () => {
  const match = lookup('A stealth card game')
  assert.deepEqual(match.profiles.map(p => p.id), ['stealth'])
  assert.deepEqual(new Set(match.mechanics), new Set(['card-play', 'detection']))
  assert.equal(lookup('sneaking').profiles[0].id, 'stealth')
  assert.ok(lookup('detection').profiles.some(p => p.id === 'stealth'))
  assert.ok(match.resources.every(s => !s.includes('prompts/')))
  const { topics } = selectTopics(fixture('draft'), systems)
  assert.ok(topics.every(q => !q.prompt && !q.options && !q.trial))
})

test('a card play alone never implies acquiring cards or recycling the discard pile', () => {
  const ids = 'cards.draw,tabletop.acquire,tabletop.deck-recycle'
  assert.deepEqual(questions({}, ids, { mechanics:'card-play' }).prompts.map(q => q.id), ['cards.draw'])
  assert.equal(questions({}, ids, { profiles:'deckbuilder' }).prompts.length, 3)
  assert.equal(questions(fixture(), ids, { profiles:'deckbuilder' }).prompts.length, 0)
})

test('time loops revisit relationships only when both systems are active', () => {
  for (const profiles of ['time-loop-adventure','dating-simulation']) {
    assert.equal(questions({},'hybrid.memory',{ profiles }).prompts.length, 0)
  }
  const options = { profiles:'time-loop-adventure,dating-simulation' }
  assert.equal(questions({}, 'hybrid.memory', options).prompts[0].target, 'relationship-reset')
})

test('shared targets resolve once, interactions require both systems', () => {
  const g = fixture('draft')
  delete g.decisions
  const { topics } = selectTopics(g, systems)
  assert.deepEqual(topics.filter(t => t.target === 'timing').map(t => t.id), ['timing.shared'])
  for (const mechanics of ['card-play', 'detection']) {
    assert.equal(questions(g, 'hybrid.reaction', { mechanics }).prompts.length, 0)
  }
})

test('a focused interview skips answered timing, deferred costs, delegation and excluded decks', () => {
  const g = fixture('draft')
  g.decisions.push(...fixture().decisions.filter(d => ['dash-distance', 'deck-construction'].includes(d.id)))
  const options = { ...systems, defer: 'card-cost' }
  const { topics } = selectTopics(g, options)
  assert.deepEqual(topics.map(t => t.id), ['hybrid.reaction', 'stealth.senses', 'cards.draw', 'stealth.fade'])
  const result = questions(g, 'timing.shared,hybrid.reaction,cards.draw,cards.cost,tabletop.acquire', options)
  assert.deepEqual(result.resources, [
    'catalog/topics.json', 'catalog/prompts/hybrid.json#reaction', 'catalog/prompts/cards.json#draw'
  ])
  assert.deepEqual(result.prompts.map(p => p.target), ['guard-reaction', 'draw-policy'])
  assert.ok(result.prompts.every(p => p.options.length && p.trial))
  assert.deepEqual(result.omitted, ['timing.shared', 'cards.cost', 'tabletop.acquire'])
  assert.equal(questions(g, 'timing.shared', { ...systems, revisit: 'timing' }).prompts.length, 1)
  assert.equal(questions(fixture(), 'cards.draw,stealth.senses').prompts.length, 0)
})

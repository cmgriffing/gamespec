import assert from 'node:assert/strict'
import test from 'node:test'
import { join } from 'node:path'
import { example, scratch } from './support.mjs'
import { readJson } from '../skills/gamespec/scripts/io.mjs'
import { validateGame } from '../skills/gamespec/scripts/validate.mjs'
import { freeze, handoff } from '../skills/gamespec/scripts/project.mjs'
import { render } from '../skills/gamespec/scripts/render.mjs'
import { selectTopics } from '../skills/gamespec/scripts/catalog.mjs'

for (const [name, systems] of Object.entries({
  'precision-platformer':['jump'],
  deckbuilder:['card-play','deck-construction'],
  factory:['production','transport','automation'],
  mystery:['investigation'],
  photography:['framing']
})) {
  test(name + ' can be checked, reviewed and handed off with only relevant sections', t => {
    const file = join(example, '..', name + '.json')
    const game = readJson(file)
    const { errors, advice } = validateGame(game)
    assert.deepEqual([...errors, ...advice], [])
    const { mechanics, topics } = selectTopics(game)
    assert.deepEqual(mechanics, systems)
    assert.ok(topics.every(q => !game.decisions.some(d => d.id === q.target)))
    assert.equal(!!game.narrative, name === 'mystery')
    assert.equal(game.media, undefined)
    if (name === 'photography') {
      assert.equal(game.play.goals, undefined)
      assert.equal(game.play.progression, undefined)
      assert.doesNotMatch(JSON.stringify(game), /score|victory|timer|loss condition/i)
    }
    const project = scratch(t)
    const source = freeze(file, project)
    assert.deepEqual(render(join(source.path, 'game.json')).warnings, [])
    assert.equal(handoff(project, 'r1', 'first').gameId, game.gameId)
  })
}

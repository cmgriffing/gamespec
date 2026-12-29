import assert from 'node:assert/strict'
import test from 'node:test'
import { cli } from './support.mjs'

test('the skill CLI runs outside the checkout and rejects unknown commands', () => {
  assert.match(cli('help').stdout, /gamespec/)
  assert.equal(cli('unknown').status, 1)
})

test('direct operations only read their own guide', () => {
  for (const operation of ['validate', 'review', 'handoff', 'evaluate', 'revise']) {
    const result = cli('guide', operation)
    assert.equal(result.status, 0, result.stderr)
    assert.deepEqual(JSON.parse(result.stdout).resources, ['references/' + operation + '.md'])
  }
  assert.equal(cli('guide', '../catalog').status, 1)
})

test('an authoring turn reads only the current stage', () => {
  for (const stage of ['draft', 'proposal', 'prototype']) {
    const { resources } = JSON.parse(cli('guide', 'author', stage).stdout)
    assert.deepEqual(resources, ['references/author.md', 'references/' + stage + '.md'])
  }
})

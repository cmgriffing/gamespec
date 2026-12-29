import assert from 'node:assert/strict'
import test from 'node:test'
import { cpSync, mkdirSync, readFileSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { render } from '../skills/gamespec/scripts/render.mjs'
import { validateGame } from '../skills/gamespec/scripts/validate.mjs'
import { example, fixture, scratch } from './support.mjs'

function prepare(t) {
  const root = scratch(t)
  cpSync(join(example, 'assets'), join(root, 'assets'), { recursive: true })
  const file = join(root, 'game.json')
  writeFileSync(file, JSON.stringify(fixture()))
  return { root, file, page:join(root, 'review.html') }
}

test('compact proposal keeps the ordered loop and omits unused sections', t => {
  const output = join(scratch(t), 'proposal.html')
  const result = render(join(example, 'proposal.json'), output)
  const html = readFileSync(output, 'utf8')
  assert.deepEqual(result.warnings, [])
  for (const id of ['gallery', 'checks', 'playtest', 'narrative', 'scope', 'decisions']) {
    assert.ok(!html.includes('id="' + id + '"'))
  }
  assert.ok(html.includes('Revision r1'))
  assert.ok(html.indexOf('Read the patrol') < html.indexOf('Choose a card'))
})

test('proposal mechanics with only names remain visible and review destinations cannot replace source files', t => {
  const root = scratch(t)
  const game = fixture('proposal')
  game.play.mechanics = [{ id:'movement', name:'Rooftop shortcuts' }]
  const file = join(root,'proposal.json')
  writeFileSync(file, JSON.stringify(game))
  assert.ok(readFileSync(render(file).file, 'utf8').includes('Rooftop shortcuts'))
  const link = join(root,'alias.html')
  symlinkSync(file,link)
  assert.throws(() => render(file,link), /Invalid output/)
  assert.deepEqual(JSON.parse(readFileSync(file)), game)
})

test('regenerating after edits and deletion is deterministic and never alters JSON or images', t => {
  const { root, file, page } = prepare(t)
  const game = fixture()
  const snapshot = () => [file, ...game.media.map(m => join(root, m.src))].map(path => readFileSync(path))
  const before = snapshot()
  render(file)
  const html = readFileSync(page, 'utf8')
  for (const text of [game.concept.pitch, game.concept.experience, game.experiment.hypothesis,
    game.experiment.playtest.task, ...game.decisions.map(d => d.subject), ...game.play.mechanics.map(m => m.name)]) {
    assert.ok(html.includes(text), text)
  }
  assert.equal((html.match(/data:image\/png;base64/g) ?? []).length, 3)
  let last = -1
  for (const m of game.media) {
    for (const field of ['origin', 'description', 'intent', 'influence']) assert.ok(html.includes(m[field]))
    const index = html.indexOf(m.alt.replaceAll("'", '&#39;'))
    assert.ok(index > last)
    last = index
  }
  writeFileSync(page, 'edited')
  render(file)
  assert.equal(readFileSync(page, 'utf8'), html)
  unlinkSync(page)
  render(file)
  assert.equal(readFileSync(page, 'utf8'), html)
  assert.throws(() => render(file, file))
  assert.deepEqual(snapshot(), before)
})

test('missing imagery falls back to meaning while builder availability gates readiness separately', t => {
  const { root, file, page } = prepare(t)
  const g = fixture()
  for (const index of [1, 0]) {
    const item = g.media[index]
    unlinkSync(join(root, item.src))
    const result = render(file)
    const html = readFileSync(page, 'utf8')
    assert.ok(html.includes('Image unavailable') && html.includes(item.alt) && html.includes(item.intent))
    assert.ok(result.warnings.some(w => w.location === '/media/' + index + '/src'))
    assert.equal(validateGame(g, { root }).valid, index === 1)
  }
})

test('pasted markup stays text, and traversal, URLs and symlinks do not expose outside data', t => {
  const dir = scratch(t)
  const root = join(dir, 'project')
  mkdirSync(join(root, 'assets'), { recursive:true })
  const file = join(root, 'game.json')
  const outside = join(dir, 'private.png')
  cpSync(join(example, 'assets', 'watch.png'), outside)
  symlinkSync(outside, join(root, 'assets', 'link.png'))
  symlinkSync(dir, join(root, 'assets', 'directory'))
  const g = fixture()
  g.title = '</title><script>alert(1)</script> {{BODY}} $&'
  g.concept.pitch = '<img src=x onerror="foo()">'
  g.media = [g.media[0]]
  g.play.loop = [g.play.loop[0]]
  for (const path of ['../private.png','assets/../../private.png','assets/..\\private.png',
    outside,'https://example.org/tracking.png','assets/link.png','assets/directory/private.png']) {
    g.media[0].src = path
    writeFileSync(file, JSON.stringify(g))
    const result = render(file)
    assert.ok(result.warnings.some(w => w.kind === 'consistency' && w.location === '/media/0/src'))
    const html = readFileSync(result.file, 'utf8')
    assert.ok(!html.includes('<img') && !html.includes('<script') && !html.includes('base64,'))
    assert.ok(html.includes('&lt;script&gt;') && html.includes('{{BODY}} $&amp;'))
  }
  unlinkSync(join(root,'assets','directory'))
  const other = join(dir, 'other')
  mkdirSync(other)
  symlinkSync(dir, join(other, 'assets'))
  g.media[0].src = 'assets/private.png'
  assert.equal(validateGame(g, {root:other}).valid, false)
})

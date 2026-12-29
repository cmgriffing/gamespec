import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { DiagnosticError, fail, readJson, replaceFile } from './io.mjs'
import { readAsset } from './media.mjs'
import { validateGame } from './validate.mjs'

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const esc = value => String(value).replace(/[&<>"']/g, c => entities[c])
const number = i => String(i + 1).padStart(2, '0')
const many = (array, fn) => array?.map(fn).join('') ?? ''
const paragraph = value => value ? `<p>${esc(value)}</p>` : ''
const note = (label, value) => value ? `<div class="label">${label}</div>${paragraph(value)}` : ''
const list = items => items?.length ? `<ul>${many(items, item => `<li>${esc(item)}</li>`)}</ul>` : ''
const column = (label, html) => html ? `<div><h3>${esc(label)}</h3>${html}</div>` : ''
const columns = html => html ? `<div class="columns">${html}</div>` : ''

function details(fields) {
  const rows = fields.filter(([, value]) => value !== undefined).map(([label, value]) =>
    `<dt>${esc(label)}</dt><dd>${esc(value)}</dd>`).join('')
  return rows ? `<dl>${rows}</dl>` : ''
}

function illustration(item, root) {
  if (!item) return ''
  const asset = readAsset(root, item.src)
  const picture = asset.bytes
    ? `<img src="data:${asset.mime};base64,${asset.bytes.toString('base64')}" alt="${esc(item.alt)}">`
    : `<div class="fallback"><strong>Image unavailable</strong>${paragraph(item.alt)}${paragraph(asset.reason)}</div>`
  return `<figure>${picture}<figcaption><strong>${esc(item.description)}</strong> · ${esc(item.intent)}
    <span class="credit">${esc(item.purpose)} · ${esc(item.influence)} · ${esc(item.origin)}</span></figcaption></figure>`
}

function rules(decisions) {
  const order = ['required', 'bounded', 'excluded', 'preferred', 'open', 'experimental']
  const rows = many(decisions?.toSorted((a, b) => order.indexOf(a.constraint) - order.indexOf(b.constraint)), d => {
    const b = d.bounds
    const value = b ? `${b.min}–${b.max} ${b.unit}` : d.value
    const hard = order.indexOf(d.constraint) < 3
    return `<div class="rule">
      <dt class="status${hard ? ' hard' : ''}">${esc(d.constraint)}</dt>
      <dd><strong>${esc(d.subject)}</strong>${value === undefined ? '' : esc(value)}</dd>
      <dd>${esc(d.rationale)}<small>Origin · ${esc(d.origin)}</small></dd>
    </div>`
  })
  return rows ? `<dl>${rows}</dl>` : ''
}

function content(game, root) {
  const { concept = {}, play = {}, experiment = {}, target = {}, presentation = {}, narrative = {} } = game
  const sections = []
  function section(id, title, html) {
    if (html) sections.push({ id, title, html })
  }
  const premise = note('Player experience', concept.experience) + note('Hypothesis', experiment.hypothesis)
  const hero = `<div class="hero"><div>
    ${concept.genres ? `<div class="eyebrow">${esc(concept.genres.join(' / '))}</div>` : ''}
    <h1>${esc(game.title ?? game.gameId)}</h1>
    ${concept.pitch ? `<p class="pitch">${esc(concept.pitch)}</p>` : ''}</div>
    ${premise ? `<div class="premise">${premise}</div>` : ''}</div>`

  const media = new Map(game.media?.map(item => [item.id, item]))
  const used = new Set()
  const steps = many(play.loop, (step, i) => {
    used.add(step.mediaId)
    const image = illustration(media.get(step.mediaId), root)
    return `<li class="${image ? 'illustrated' : 'plain'}">${image}
      <h3><span class="label">${number(i)} →</span>${esc(step.step)}</h3>${paragraph(step.feedback)}</li>`
  })
  section('loop', 'Core loop', steps ? `<ol class="steps">${steps}</ol>` : '')
  const gallery = many(game.media?.filter(m => !used.has(m.id)), m => illustration(m, root))
  section('gallery', 'Visual references', gallery ? `<div class="gallery">${gallery}</div>` : '')

  const names = play.mechanics?.filter(m => !m.effect && !m.example).map(m => m.name)
  const mechanics = many(play.mechanics, m => column(m.name, paragraph(m.effect) + paragraph(m.example)))
  const actions = details(play.actions?.map(a => [a.name, a.effect]) ?? [])
  section('mechanics', 'Mechanics', list(names) + columns(mechanics + column('Actions', actions) +
    column('Goals', list(play.goals)) + column('Progression', paragraph(play.progression))))
  section('decisions', 'Design decisions', rules(game.decisions))
  const players = target.players
  const framework = game.decisions?.find(d => d.id === target.framework)
  const targetFields = details([
    ['World', target.dimensions], ['Rendering', target.rendering], ['Camera', target.camera],
    ['Platforms', target.platforms?.join(', ')], ['Inputs', target.inputs?.join(', ')],
    ['Players', players && (players.min === players.max ? players.min : `${players.min}–${players.max}`)],
    ['Framework', framework && [framework.value, framework.constraint].filter(v => v !== undefined).join(' · ')]
  ])
  const art = details([['Art direction', presentation.art], ['Readability', presentation.readability], ['Sound', presentation.sound]])
  const intent = details([['Audience', concept.audience], ['Fantasy', concept.fantasy]])
  const inspirations = many(concept.inspirations, ref =>
    column(ref.source, note('Borrow', ref.borrow) + note('Avoid', ref.avoid)))
  section('direction', 'Direction', columns(column('Player', intent) + column('Target', targetFields) + column('Presentation', art)))
  section('inspiration', 'Inspiration', columns(inspirations))
  section('narrative', 'Story and world', columns(column('Story', paragraph(narrative.story)) +
    column('World', paragraph(narrative.world)) + column('Characters', details(narrative.characters?.map(c => [c.name, c.role]) ?? []))))

  const subjects = ids => ids?.map(id => game.decisions.find(d => d.id === id).subject)
  section('scope', 'Prototype scope', columns(column('Starting state', paragraph(experiment.setup)) +
    column('Playable slice', list(experiment.scope)) + column('Stand-ins', list(experiment.standIns)) +
    column('Required behavior', list(subjects(experiment.required))) + column('Excluded', list(subjects(experiment.exclusions)))))
  section('checks', 'Shared checks', many(experiment.checks, check =>
    `<div class="check"><h3>${esc(subjects(check.assertions.map(a => a.decisionId)).join(' · '))}</h3>${details([
      ['Setup', check.setup], ['Action', check.action], ['Expected', check.expected], ['Observe', check.method]
    ])}</div>`))
  const plan = experiment.playtest
  if (plan) section('playtest', 'Human playtest', columns(column('Task', paragraph(plan.task)) +
    column('Prompts', list(plan.prompts)) + column('Expected signals', list(plan.signals))))
  section('questions', 'For discussion', columns(column('Unresolved', list(game.unresolved?.map(u =>
    (u.blocking ? 'Blocking · ' : '') + u.question))) + column('Concerns', list(game.concerns)) + column('Future ideas', list(game.future))))
  if (game.change) section('changes', 'Revision notes', paragraph(game.change.rationale) + list(subjects(game.change.decisionIds)))

  const nav = sections.length > 1 ? `<nav aria-label="Sections">${many(sections, s => `<a href="#${s.id}">${s.title}</a>`)}</nav>` : ''
  return hero + nav + many(sections, (s, i) =>
    `<section id="${s.id}" tabindex="-1"><div class="heading"><span class="number" aria-hidden="true">${number(i)}</span><h2>${s.title}</h2></div>${s.html}</section>`)
}

export function render(file, output = join(dirname(file), 'review.html')) {
  if (!output.endsWith('.html') || (existsSync(output) && realpathSync(output) === realpathSync(file))) {
    fail('/output', 'Invalid output path.', 'Choose a separate .html file.')
  }
  const game = readJson(file)
  const root = dirname(file)
  const { errors, advice } = validateGame(game, { root })
  // Unavailable or unsafe references get a text fallback even if the brief cannot be handed off.
  const blocking = errors.filter(e => !/^\/media\/\d+\/src$/.test(e.location) || e.kind === 'schema')
  if (blocking.length) throw new DiagnosticError(blocking, advice)
  if (game.media?.some(m => resolve(root, m.src) === resolve(output))) {
    fail('/output', 'That file is referenced by the brief.', 'Choose a separate HTML destination.')
  }
  const template = readFileSync(new URL('../assets/review.html', import.meta.url), 'utf8')
  const fields = {
    TITLE: esc((game.title ?? game.gameId) + ' · ' + game.revision + ' · GameSpec'),
    META: `<span>${game.stage === 'prototype' ? 'Prototype brief' : esc(game.stage)}</span><span>Revision ${esc(game.revision)}</span>`,
    BODY: content(game, root),
    SOURCE: esc([game.gameId, game.revision, game.parent && 'From ' + game.parent, 'GameSpec ' + game.schemaVersion].filter(Boolean).join(' / '))
  }
  const html = template.replace(/\{\{(\w+)\}\}/g, (_, key) => fields[key])
  replaceFile(output, html)
  return { file: resolve(output), revision: game.revision, warnings: [...errors, ...advice] }
}

import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import axe from 'axe-core'
import { render } from '../skills/gamespec/scripts/render.mjs'
import { example, fixture } from './support.mjs'

// The runtime renderer does not require a browser. This optional audit uses real layout and print.
const keep = process.env.GAMESPEC_REVIEW_DIR
const root = keep ?? mkdtempSync(join(tmpdir(), 'gamespec-review-'))
mkdirSync(root, { recursive: true })
const browser = await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
try {
  for (const name of ['proposal', 'game']) {
    const g = fixture(name)
    const output = join(root, name + '.html')
    render(join(example, name + '.json'), output)
    const page = await browser.newPage({ offline: true })
    const external = []
    page.on('request', r => { if (/^https?:/.test(r.url())) external.push(r.url()) })
    await page.goto(pathToFileURL(output).href)
    await page.evaluate(axe.source)
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
      assert.equal(await page.locator('h1').innerText(), g.title)
      assert.equal(await page.locator('.steps li').count(), g.play.loop.length)
      assert.equal(await page.locator('img').count(), g.media?.length ?? 0)
      assert.ok(await page.locator('img').evaluateAll(imgs => imgs.every(i => i.naturalWidth && i.alt)))
      if (keep) await page.screenshot({ path: join(root, name + '-' + width + '.png') })
      const violations = await page.evaluate(async () => (await window.axe.run(document)).violations
        .map(v => ({ id: v.id, targets: v.nodes.map(n => n.target), help: v.help })))
      assert.deepEqual(violations, [])
      await page.keyboard.press('Tab')
      assert.equal(await page.evaluate(() => document.activeElement.className), 'skip')
      assert.equal(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), 'solid')
      await page.keyboard.press('Enter')
      assert.equal(await page.evaluate(() => document.activeElement.id), 'main')
      await page.keyboard.press('Tab')
      const first = name === 'game' ? '#loop' : '#top'
      assert.equal(await page.evaluate(() => document.activeElement.getAttribute('href')), first)
      await page.keyboard.press('Enter')
      assert.equal(new URL(page.url()).hash, first)
      await page.goto(pathToFileURL(output).href)
      await page.reload()
      await page.evaluate(axe.source)
      console.log(name, width, 'px · offline, keyboard, images, layout and axe passed')
    }
    await page.emulateMedia({ media: 'print' })
    const visible = await page.locator('main').innerText()
    for (const value of [g.concept.experience, ...g.play.loop.map(s => s.feedback),
      ...(g.media ?? []).map(m => m.description), ...(g.decisions ?? []).map(d => d.subject),
      g.experiment?.hypothesis, g.experiment?.playtest.task].filter(Boolean)) {
      assert.ok(visible.includes(value), 'Missing from print: ' + value)
    }
    const pdf = await page.pdf({ format: 'A4', path: keep ? join(root, name + '.pdf') : undefined })
    assert.ok(pdf.length > 10000)
    assert.deepEqual(external, [])
    console.log(name, 'A4 print passed')
    await page.close()
  }
} finally {
  await browser.close()
  if (!keep) rmSync(root, { recursive: true, force: true })
}

import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  await page.clock.install()
  await page.goto(process.argv[2] || 'http://127.0.0.1:8797')
  await page.locator('.arrival').waitFor({ state: 'detached' })
  const clock = page.locator('.isleName time')
  const read = async () => {
    const [h, m] = (await clock.innerText()).split(':').map(Number)
    return 60 * h + m
  }
  const start = await read()
  assert.ok(start >= 930 && start < 935)
  async function advance(seconds, night) {
    const before = await read()
    await page.clock.fastForward(seconds * 1000)
    await page.waitForFunction((expected) => window.__islandAudio().night === expected, night)
    const delta = (await read() - before + 1440) % 1440
    assert.ok(delta === seconds || delta === seconds + 1, String(delta))
    assert.ok(await page.getByRole('button', { name: night ? 'Daylight' : 'Nightfall' }).isVisible())
  }
  await advance(5, false)
  await advance(150, true)
  await advance(360, true)
  await advance(360, false)
  await page.getByRole('button', { name: 'Nightfall' }).tap()
  assert.ok(Math.abs(await read() - 1320) <= 1)
  await advance(125, true)
  await page.getByRole('button', { name: 'Daylight' }).tap()
  assert.ok(Math.abs(await read() - 930) <= 1)
  await advance(3, false)
  console.log('Clock speed, night audio, midnight, dawn and manual skips passed')
} finally {
  await browser.close()
}

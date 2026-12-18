import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const base = process.argv[2] || 'http://127.0.0.1:8797'
const browser = await chromium.launch({ channel: 'chrome' })
const failures = []
try {
  const shot = (p, name) => p.screenshot({ path: 'test-results/' + name + '.jpg', quality: 88 })
  const check = async (p, name) => {
    const rects = await p.evaluate(() =>
      Array.from(
        document.querySelectorAll(
          '.isleActions,.isleName,.activity,.controlsDock,.emotes,.isleStick,.islePrompt:not([inert])',
        ),
        (el) => {
          const { left, top, right, bottom, width, height } = el.getBoundingClientRect()
          return { left, top, right, bottom, width, height, id: el.className }
        },
      ).filter((r) => r.width && r.height),
    )
    const { width, height } = p.viewportSize()
    for (const [i, a] of rects.entries()) {
      assert.ok(a.left >= 0 && a.top >= 0 && a.bottom <= height && a.right <= width, JSON.stringify(a))
      for (const b of rects.slice(i + 1))
        assert.ok(
          a.left >= b.right || a.right <= b.left || a.top >= b.bottom || a.bottom <= b.top,
          JSON.stringify([a, b]),
        )
    }
    await shot(p, name)
  }
  for (const mobile of [false, true]) {
    const p = await browser.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1920, height: 1080 },
      hasTouch: mobile,
      isMobile: mobile,
      reducedMotion: mobile ? 'reduce' : 'no-preference',
    })
    p.setDefaultTimeout(30000)
    p.on('pageerror', (e) => failures.push(e.message))
    const start = p.getByRole('button', { name: 'Enter Island' })
    let release
    const hold = new Promise((r) => {
      release = r
    })
    if (!mobile)
      await p.route('**/buildings/*.glb*', async (r) => {
        await hold
        await r.continue()
      })
    const response = await p.goto(base, { waitUntil: 'domcontentloaded' })
    const html = await response.text()
    assert.ok(html.includes('arrival-winter.webp') && !html.includes('Arriving on ROGOR'))
    await p.locator('.arrivalArt').evaluate((el) => el.decode())
    if (!mobile) {
      await p.waitForSelector('.scene canvas')
      await p.waitForTimeout(1900)
      assert.equal(await start.count(), 0)
      await shot(p, 'entry-wait')
      release()
    }
    await start.waitFor()
    await p.keyboard.press('m')
    assert.equal(await p.locator('dialog').count(), 0)
    await shot(p, mobile ? 'entry-phone' : 'entry-desktop')
    if (mobile) {
      assert.equal(
        await p.locator('.arrival').evaluate((el) => getComputedStyle(el).transitionDuration),
        '0s',
      )
      await start.tap()
    } else {
      await p.setViewportSize({ width: 1366, height: 768 })
      await p.waitForTimeout(400)
      await shot(p, 'entry-laptop')
      await p.keyboard.press('Tab')
      assert.equal(await start.evaluate((b) => document.activeElement === b), true)
      await p.keyboard.press('Enter')
    }
    await p.locator('.arrival').waitFor({ state: 'detached' })
    assert.ok(await p.locator('.islandHost').evaluate((el) => document.activeElement === el))
    assert.equal(await p.locator('.scene canvas').count(), 1)
    const sizes = mobile
      ? [
          [390, 844],
          [844, 390],
          [768, 1024],
          [320, 660],
        ]
      : [
          [1366, 768],
          [960, 540],
          [1920, 1080],
        ]
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height })
      await p.waitForTimeout(460)
      await check(p, 'hud-' + width)
    }
    await p.getByRole('button', { name: 'Controls' }).click()
    await p.getByRole('dialog', { name: 'Controls' }).waitFor()
    await p.keyboard.press('Escape')
    await p.getByRole('button', { name: 'Open map' }).click()
    await p.waitForTimeout(400)
    await shot(p, mobile ? 'atlas-touch' : 'atlas-wide')
    for (let i = 0; i < 7; i++) {
      await p.keyboard.press('Tab')
      assert.ok(await p.evaluate(() => document.activeElement?.closest('dialog') !== null))
    }
    await p.keyboard.press('Escape')
    await p.waitForTimeout(100)
    assert.equal(await p.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Open map')
    await p.getByRole('button', { name: 'Open journal' }).click()
    await p.waitForTimeout(400)
    await shot(p, mobile ? 'journal-touch' : 'journal-wide')
    await p.keyboard.press('Escape')
    if (mobile) {
      await p.setViewportSize({ width: 390, height: 844 })
      await p.waitForTimeout(400)
      const session = await p.context().newCDPSession(p)
      const box = await p.locator('.isleStick').boundingBox()
      const touch = async (type, offset) =>
        session.send('Input.dispatchTouchEvent', {
          type,
          touchPoints:
            type === 'touchEnd' ? [] : [{ x: box.x + box.width / 2 + offset, y: box.y + box.height / 2 }],
        })
      await touch('touchStart', 0)
      await touch('touchMove', -42)
      await p.waitForTimeout(650)
      await touch('touchEnd', 0)
      await p.locator('.islePrompt').tap()
      await p.locator('.isleCard').waitFor()
      await p.getByRole('button', { name: 'Continue' }).tap()
      await p.reload()
      await start.waitFor()
      const timing = await p.evaluate(() =>
        performance
          .getEntriesByType('resource')
          .filter((r) => r.name.includes('arrival-winter'))
          .map((r) => r.transferSize),
      )
      console.log('Warm image transfer', timing)
      assert.equal(timing.length, 1)
      assert.ok(timing[0] < 1000)
    } else {
      await p.route('**/arrival-winter.webp', (r) => r.abort())
      await p.reload()
      await p.waitForFunction(() =>
        document.querySelector('.arrivalArt')?.src.endsWith('arrival-fallback.jpg'),
      )
      await start.waitFor()
      await shot(p, 'entry-fallback')
    }
    await p.close()
  }
  assert.deepEqual(failures, [])
  console.log('Verified model delay, image fallback, refresh, entry, controls, focus and HUD bounds')
} finally {
  await browser.close()
}

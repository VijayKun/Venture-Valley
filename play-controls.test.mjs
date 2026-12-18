import { chromium } from 'playwright'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const mobile of [false, true]) {
    const p = await browser.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1220, height: 760 },
      isMobile: mobile,
      hasTouch: mobile,
    })
    const session = await p.context().newCDPSession(p)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto(process.argv[2] || 'http://127.0.0.1:8797')
    await p.locator('.arrival').waitFor({ state: 'detached', timeout: 45000 })
    p.setDefaultTimeout(7000)
    const btn = (name) => p.getByRole('button', { name })
    const shot = async (name) => {
      await p.waitForTimeout(630)
      await sharp(await p.screenshot())
        .resize(mobile ? 240 : 480)
        .toFile('test-results/coast-' + name + (mobile ? '-mobile' : '') + '-small.jpg')
    }
    async function open(x, z, re) {
      await p.evaluate(([x, z]) => window.islandLab.go(x, z, 0), [x, z])
      const prompt = p.locator('.islePrompt').filter({ hasText: re })
      await prompt.waitFor()
      if (mobile) await prompt.tap()
      else await p.keyboard.press('e')
      await p.locator('.playPad').waitFor()
    }
    async function close() {
      if (mobile) await p.locator('.playPad .cardTop button').tap()
      else await p.keyboard.press('Escape')
      await p.locator('.activityDialog').waitFor({ state: 'hidden' })
    }
    await open(-43, -5.6, /swing/)
    for (const [key, name] of [
      ['Space', /Push/],
      ['s', /Brake/],
    ]) {
      const b = btn(name)
      if (mobile) {
        await b.tap()
        const r = await b.boundingBox()
        await session.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }],
        })
      } else await p.keyboard.down(key)
      await b.and(p.locator('[aria-pressed="true"]')).waitFor({timeout:1000})
      await shot(key === 's' ? 'brake' : 'ride')
      if (mobile) await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      else await p.keyboard.up(key)
      await b.and(p.locator('[aria-pressed="false"]')).waitFor({timeout:1000})
    }
    await close()
    await open(1.5, -76.9, /Stack/)
    for (let i = 0; i < 5; i++) await btn('Add stone').click()
    await p.getByText('Balanced!').waitFor()
    await shot('stones')
    await btn('Undo').click()
    await btn('Add stone').click()
    await btn('Start over').click()
    await close()
    await open(0, 116, /telescope/)
    await p.getByRole('slider', { name: /Pan/ }).press('End')
    await p.getByRole('slider', { name: /Zoom/ }).press('Home')
    await shot('lens')
    await close()
    await shot('return')
    assert.deepEqual(errors, [])
    console.log('Physical controls passed', mobile ? 'touch' : 'desktop')
    await p.close()
  }
} finally {
  await browser.close()
}

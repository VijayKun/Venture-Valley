import { chromium } from 'playwright'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const mobile of [false, true]) {
    const p = await browser.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1250, height: 790 },
      isMobile: mobile,
      hasTouch: mobile,
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    const wait = (ms) => p.waitForTimeout(ms)
    const shot = async (id) => {
      const f = 'test-results/coast-' + id + (mobile ? '-touch' : '')
      await wait(550)
      await sharp(await p.screenshot({ path: f + '.jpg' }))
        .resize(mobile ? 248 : 470)
        .toFile(f + '-small.jpg')
    }
    const btn = (name) => p.getByRole('button', { name })
    async function go(x, z, yaw = 0) {
      await p.evaluate((args) => window.islandLab.go(...args), [x, z, yaw])
      await wait(680)
    }
    async function enter(name) {
      const prompt = p.locator('.islePrompt').filter({ hasText: name })
      await prompt.waitFor()
      if (mobile) await prompt.tap()
      else await p.keyboard.press('e')
      await p.locator('.playPad').waitFor()
    }
    await p.goto(process.argv[2] || 'http://127.0.0.1:8797')
    await p.locator('.arrival').waitFor({ state: 'detached', timeout: 60000 })
    p.setDefaultTimeout(6500)
    try {
      await go(22, 95, Math.PI)
      await p.evaluate(() => window.islandLab.look(Math.PI, -0.12))
      await shot('wreck')
      await p.evaluate(() => window.islandLab.look(Math.PI, 0.19))
      await p.keyboard.down('w')
      await wait(3090)
      await p.keyboard.up('w')
      await shot('board')
      assert.equal(await p.locator('.swimming').count(), 0)
      await p.keyboard.down('d')
      await enter(/pirate chest/)
      await p.keyboard.up('d')
      await btn('Open chest').click()
      await shot('treasure')
      await btn('Close chest').click()
      await btn(/Exit/).click()
      await go(-24, 93)
      await shot('lighthouse')
      await enter(/Enter lighthouse/)
      await shot('stairs')
      const session = await p.context().newCDPSession(p)
      async function up() {
        if (!mobile) return p.keyboard.down('w')
        const box = await btn(/^Up/).boundingBox()
        await session.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [{ x: box.x + 20, y: box.y + 20 }],
        })
      }
      async function release() {
        if (!mobile) return p.keyboard.up('w')
        await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      }
      await up()
      await wait(2200)
      await release()
      await shot('climb')
      await up()
      await p.getByText('Lantern room').waitFor({ timeout: 30000 })
      await release()
      await shot('beacon')
      await btn(/^Left/).click()
      await btn(/^Down/).click()
      await p.getByText(/Hold to climb/).waitFor()
      await p.keyboard.press('Escape')
      await p.locator('.playPad').waitFor({ state: 'hidden' })
      await p
        .locator('.islePrompt')
        .filter({ hasText: /Enter lighthouse/ })
        .waitFor()
      assert.deepEqual(errors, [])
      console.log('Boarding, treasure, lighthouse and exit passed', mobile)
    } catch (e) {
      console.log(errors, await p.locator('body').innerText())
      await shot('problem')
      throw e
    }
    await p.close()
  }
} finally {
  await browser.close()
}

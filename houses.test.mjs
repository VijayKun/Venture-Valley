import { chromium } from 'playwright'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const mobile of [false, true]) {
    const p = await browser.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 },
      isMobile: mobile,
      hasTouch: mobile,
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 200))
    })
    const wait = (t) => p.waitForTimeout(t)
    const shot = async (id) => {
      const name = 'test-results/coast-' + id + (mobile ? '-phone' : '')
      await sharp(await p.screenshot({ path: name + '.jpg' }))
        .resize(mobile ? 240 : 520)
        .toFile(name + '-small.jpg')
    }
    await p.goto((process.argv[2] || 'http://127.0.0.1:8797') + (mobile ? '/?season=default' : '/'))
    await p.locator('.arrival').waitFor({ state: 'detached', timeout: 60000 })
    p.setDefaultTimeout(5000)
    try {
      for (const i of mobile ? [1, 5] : [0, 1, 2, 3, 4, 5, 6]) {
        const name = await p.evaluate((i) => {
          const lab = window.islandLab,
            h = lab.porches[i]
          const yaw = Math.atan2(h.camera.pos[0] - h.camera.look[0], h.camera.pos[2] - h.camera.look[2])
          lab.go(h.x + 0.6 * Math.sin(yaw), h.z + 0.6 * Math.cos(yaw), yaw)
          return h.name
        }, i)
        const prompt = p.locator('.islePrompt').filter({ hasText: name })
        await prompt.waitFor()
        await wait(400)
        if (mobile) await prompt.tap()
        else await p.keyboard.press('e')
        if (i === 0) {
          await wait(430)
          await shot('opening')
        }
        await p.locator('.houseBar').waitFor()
        await wait(700)
        await shot('room' + i)
        assert.equal(await p.locator('.houseBar strong').innerText(), name)
        if (mobile) {
          const stick = await p.locator('.houseVisit .isleStick').boundingBox()
          const session = await p.context().newCDPSession(p)
          for (const [type, dy] of [
            ['touchStart', -36],
            ['touchEnd', 0],
          ]) {
            await session.send('Input.dispatchTouchEvent', {
              type,
              touchPoints: dy ? [{ x: stick.x + stick.width / 2, y: stick.y + stick.height / 2 + dy }] : [],
            })
            await wait(800)
          }
          await shot('moved' + i)
          await p.getByRole('button', { name: /Exit/ }).tap()
        } else if (i === 0) {
          await p.keyboard.down('w')
          await wait(1500)
          await p.keyboard.up('w')
          await shot('walked')
          await p.keyboard.down('s')
          await p.locator('.houseBar').waitFor({ state: 'detached' })
          await p.keyboard.up('s')
        } else {
          await p.getByRole('button', { name: 'Note' }).click()
          await p.locator('.houseLetter').waitFor()
          await p.keyboard.press(i % 2 ? 'Escape' : 'e')
        }
        await p.locator('dialog[open]').waitFor({ state: 'hidden' })
        await prompt.waitFor()
        console.log(name, 'OK', mobile)
      }
    } catch (e) {
      console.log(errors, await p.locator('body').innerText())
      await shot('housefail')
      throw e
    }
    assert.deepEqual(errors, [])
    await p.close()
  }
} finally {
  await browser.close()
}

import { chromium } from 'playwright'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const b = await chromium.launch({ channel: 'chrome' })
try {
  for (const mobile of [false, true]) {
    const p = await b.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 780 },
      isMobile: mobile,
      hasTouch: mobile,
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    const wait = (t) => p.waitForTimeout(t)
    const shot = async (id) => {
      const path = 'test-results/coast-' + id + (mobile ? '-touch' : '')
      await sharp(await p.screenshot({ path: path + '.jpg', quality: 88 }))
        .resize(mobile ? 260 : 480)
        .toFile(path + '-small.jpg')
    }
    await p.goto('http://127.0.0.1:8797/' + (mobile ? '?season=default' : ''))
    await p.locator('.arrival').waitFor({ state: 'detached', timeout: 45000 })
    const map = async () => {
      await p.getByRole('button', { name: 'Open map' }).click()
      await wait(400)
    }
    await map()
    await shot('atlas')
    assert.equal(await p.locator('.routes button').count(), 8)
    for (const name of mobile
      ? ['Shell Cove']
      : ['Stone Arch', 'Windmill Cape', 'Northwatch', 'Shell Cove']) {
      const link = p.getByRole('button', { name: new RegExp(name) })
      if (mobile) await link.tap()
      else await link.click()
      await wait(1300)
      await shot(name.split(' ')[0])
      assert.equal(await p.locator('.swimming').count(), 0)
      await map()
      assert.ok((await p.locator('.routes [aria-current]').innerText()).includes(name))
    }
    await p.keyboard.press('Escape')
    await p.evaluate(() => window.islandLab.go(117, 111, -2.8))
    await wait(1200)
    await shot('palms')
    assert.deepEqual(errors, [])
    await p.close()
    console.log('Coastal travel OK', mobile)
  }
} finally {
  await b.close()
}

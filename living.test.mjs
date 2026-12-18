import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const b = await chromium.launch({ channel: 'chrome' })
const base = 'http://127.0.0.1:8797/'
try {
  const mobile = process.argv.includes('touch')
  const p = await b.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1200, height: 760 },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: mobile ? 'reduce' : 'no-preference',
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(12000)
  const wait = (t) => p.waitForTimeout(t)
  const ready = async () => {
    await p.locator('.arrival').waitFor({ state: 'detached', timeout: 45000 })
    await p.waitForFunction(() => !!window.islandLab)
  }
  const go = async (x, z, a = 0) => {
    await p.evaluate((args) => window.islandLab.go(...args), [x, z, a])
    await wait(900)
  }
  const shot = async (name) => {
    const path = 'test-results/living-' + name + (mobile ? '-touch' : '')
    const buf = await p.screenshot({ path: path + '.jpg', quality: 90 })
    await sharp(buf)
      .resize(350)
      .toFile(path + '-small.jpg')
  }
  const interact = async (text) => {
    const prompt = p.locator('.islePrompt:not([inert])')
    await prompt.waitFor()
    assert.match(await prompt.innerText(), text)
    if (mobile) assert.equal(await prompt.locator('kbd').isVisible(), false)
    if (mobile) await prompt.tap()
    else await p.keyboard.press('e')
    await p.locator('dialog').waitFor()
  }
  const close = async () => {
    await p.keyboard.press('Escape')
    await wait(250)
  }
  const night = async () => {
    await p.locator('.isleActions button[aria-label="Nightfall"]').click()
    await wait(1300)
  }
  if (process.argv.includes('pools'))
    await p.addInitScript(() => {
      const counts = (window.liveCounts = { buffers: 0, textures: 0, intervals: 0 })
      const gl = WebGL2RenderingContext.prototype
      for (const [method, key, add] of [
        ['createBuffer', 'buffers', 1],
        ['deleteBuffer', 'buffers', -1],
        ['createTexture', 'textures', 1],
        ['deleteTexture', 'textures', -1],
      ]) {
        const original = gl[method]
        gl[method] = function (...args) {
          counts[key] += add
          return original.apply(this, args)
        }
      }
      const start = window.setInterval,
        stop = window.clearInterval,
        ids = new Set()
      window.setInterval = (...args) => {
        const id = start(...args)
        ids.add(id)
        counts.intervals = ids.size
        return id
      }
      window.clearInterval = (id) => {
        ids.delete(id)
        counts.intervals = ids.size
        stop(id)
      }
    })
  await p.goto(base + (process.argv.includes('summer') ? '?season=default' : ''))
  await ready()
  await p.evaluate(() =>
    localStorage.setItem(
      'rogor-island-journal-v1',
      JSON.stringify({ version: 1, discovered: { 'village-sign': '2026-12-01' } }),
    ),
  )
  if (!process.argv.includes('skip')) {
    await go(8.22, 3.8, 0.78)
    await shot('market')
    await interact(/cocoa|gelato/i)
    await wait(450)
    await shot('counter')
    assert.match(await p.locator('dialog').innerText(), /Pip/)
    await close()
    await night()
    await go(-6.7, 4.3)
    await interact(/postcards/i)
    assert.match(await p.locator('dialog').innerText(), /Back at/)
    await close()
    const home = await p.evaluate(() => window.islandLab.porches[5])
    await go(home.x - 1, home.z - 1, -Math.PI * 0.75)
    await shot('porch')
    await interact(/Tide Cottage/)
    await wait(450)
    await shot('door')
    await close()
    await p.reload()
    await ready()
    await p.keyboard.press('j')
    await p.getByText('Tide Cottage', { exact: true }).waitFor()
    assert.match(await p.locator('dialog').innerText(), /2026-12-01/)
    await close()
    console.log('Stalls, porch, old and new entries passed')
  }
  if (!process.argv.includes('noanimals')) {
    if (await p.locator('button[aria-label=Daylight]').count())
      await p.locator('button[aria-label=Daylight]').click()
    for (const [i, name, label] of [
      [0, 'cat', /Miso/],
      [1, 'rabbit', /Pipkin/],
      [2, 'fox', /Rowan/],
      [3, 'bird', /sandpipers/],
    ]) {
      const pos = await p.evaluate((i) => {
        const a = window.islandLab.animals[i]
        return [a.x, a.z]
      }, i)
      await go(pos[0] - (i === 0 ? 1 : 0), pos[1] + (i === 0 ? 0 : 1.9))
      console.log(
        name,
        await p.evaluate((i) => {
          const lab = window.islandLab,
            a = lab.animals[i]
          return [a.state, a.x, a.z, lab.clear(a, a.x, a.z)]
        }, i),
      )
      await interact(label)
      await wait(480)
      await shot(name)
      await close()
    }
    await p.reload()
    await ready()
    await p.keyboard.press('j')
    await p.getByText('Miso the village cat', { exact: true }).waitFor()
    await close()
    console.log('Wildlife encounters survived reload')
  }
  if (process.argv.includes('sky')) {
    const weather = async (value) => p.evaluate((v) => (window.islandLab.climate.forceWeather = v), value)
    const event = async (value) => p.evaluate((v) => (window.islandLab.climate.forceEvent = v), value)
    const look = async (yaw, pitch) => p.evaluate((pair) => window.islandLab.look(...pair), [yaw, pitch])
    const known = async (id) =>
      p.evaluate((key) => !!JSON.parse(localStorage.getItem('rogor-island-journal-v1')).discovered[key], id)
    await event('off')
    await weather('fog')
    await wait(1000)
    const early = await p.evaluate(() => window.islandLab.climate.fog)
    assert.ok(early > 0 && early < 0.65)
    await wait(4400)
    await shot('fog')
    assert.ok(await p.evaluate(() => window.islandLab.climate.fog > 0.7))
    await weather('wind')
    await wait(2800)
    assert.ok(await p.evaluate(() => window.islandLab.climate.wind > 0.4))
    await weather('snow')
    await wait(2800)
    assert.equal(
      await p.evaluate(() => window.islandLab.climate.weather),
      process.argv.includes('summer') ? 'clear' : 'snow',
    )
    await shot('season')
    await weather('clear')
    await wait(3500)
    if (await p.locator('button[aria-label=Nightfall]').count()) await night()
    await go(0, -76)
    await look(Math.PI, -0.5)
    await wait(600)
    await event('aurora')
    await wait(2000)
    assert.equal(await known('wonder-aurora'), false)
    await look(0, -0.48)
    await wait(3000)
    await shot('aurora')
    const raw = await sharp(await p.screenshot())
      .resize(240, 150, { fit: 'fill' })
      .raw()
      .toBuffer()
    let green = 0
    for (let i = 0; i < 240 * 85 * 3; i += 3)
      if (raw[i + 1] > 115 && raw[i + 1] - raw[i] > 52 && raw[i + 2] > 115) green++
    assert.ok(green > 100, 'Aurora has visible green light: ' + green)
    assert.ok(await known('wonder-aurora'), 'Aurora')
    await event('shower')
    await wait(950)
    await shot('shower')
    assert.ok(await known('wonder-shower'), 'Shower')
    await event('star')
    await wait(1500)
    assert.ok(await known('wonder-star'), 'Star')
    await event('visitor')
    await wait(400)
    assert.equal(await known('silver-fox'), false)
    await go(-6, -68)
    await interact(/silver fox/)
    await wait(550)
    await shot('visitor')
    await close()
    await event('fireflies')
    await wait(600)
    assert.equal(await known('wonder-fireflies'), false)
    await go(-49, -8, Math.PI / 2)
    await wait(1200)
    await shot('fireflies')
    assert.ok(await known('wonder-fireflies'), 'Fireflies')
    await p.reload()
    await ready()
    assert.ok(await known('wonder-shower'))
    assert.ok(await known('silver-fox'))
    console.log('Forecast, offscreen guards, sky events, visitor, fireflies and journal reload passed')
  }
  if (process.argv.includes('pools')) {
    await night()
    await go(0, -76)
    await p.evaluate(() => (window.islandLab.climate.forceWeather = 'clear'))
    await wait(3000)
    const cycles = async () => {
      for (const mode of ['aurora', 'star', 'shower', 'visitor', 'off']) {
        await p.evaluate((mode) => (window.islandLab.climate.forceEvent = mode), mode)
        await wait(430)
      }
      return p.evaluate(() => window.liveCounts)
    }
    const first = await cycles()
    await cycles()
    const last = await cycles()
    console.log('Resource counts after one and three cycles', first, last)
    assert.deepEqual(last, first)
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}

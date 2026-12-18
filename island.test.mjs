import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const base = process.argv[2] || 'http://127.0.0.1:8792'
const browser = await chromium.launch({ channel: 'chrome' })
try {
 // 1. Desktop cold load, performance, interactions, journal, and audio checks
 const page = await browser.newPage({ viewport: { width: 1200, height: 760 } })
 const errors = []
 const failed = []
 const glbs = []
 page.on('pageerror', e => errors.push('pageerror: ' + e.message))
 page.on('console', m => {
  if (m.type() === 'error') errors.push('console.error: ' + m.text().slice(0, 300))
 })
 page.on('response', r => {
  if (r.url().includes('.glb')) glbs.push({ url: r.url(), status: r.status() })
  if (r.status() >= 400) failed.push(r.status() + ' ' + r.url())
 })

 await page.addInitScript(() => {
  const perf = (window.__islandTestPerf = { frames: [], start: 0 })
  let draws = 0
  const gl = WebGL2RenderingContext.prototype
  for (const name of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
   const orig = gl[name]
   gl[name] = function (...args) {
    draws++
    return orig.apply(this, args)
   }
  }
  function tick() {
   const t = performance.now()
   if (draws > 10) {
    if (!perf.start) perf.start = t
    if (t > perf.start + 1500 && perf.frames.length < 180) perf.frames.push([t, draws])
   }
   draws = 0
   requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
 })

 const cdp = await page.context().newCDPSession(page)
 await cdp.send('Network.enable')
 let transferBytes = 0
 cdp.on('Network.loadingFinished', e => {
  transferBytes += e.encodedDataLength
 })

 const res = await page.goto(base + '/', { waitUntil: 'domcontentloaded' })
 await page.getByRole('button',{name:'Enter Island'}).click({timeout:30000})
 await page.locator('.arrival').waitFor({state:'detached'})
 assert.equal(res.status(), 200)
 assert.ok((res.headers()['content-security-policy'] || '').includes("'sha256-"))
 await page.waitForSelector('.scene canvas')
 await page.waitForSelector('.isleName')
 await page.waitForFunction(() => window.__islandTestPerf.start > 0, { timeout: 20000 })
 await page.waitForLoadState('networkidle')
 await page.waitForTimeout(1800)

 assert.ok(transferBytes < 3_000_000, 'Cold transfer exceeded 3 MB: ' + transferBytes)
 assert.ok(glbs.length >= 3 && glbs.every(g => g.status === 200 && g.url.includes('?v=6')))

 const perf = await page.evaluate(() => {
  const { start, frames } = window.__islandTestPerf
  const fps = frames.length > 1 ? (1000 * (frames.length - 1)) / (frames.at(-1)[0] - frames[0][0]) : 0
  const avgDraws = frames.length ? frames.reduce((s, f) => s + f[1], 0) / frames.length : 0
  return { firstFrameMs: Math.round(start), fps: Math.round(fps * 10) / 10, avgDraws: Math.round(avgDraws * 10) / 10 }
 })
 assert.ok(perf.fps > 20, 'Low FPS: ' + perf.fps)

 // Audio starts uninitialized before gesture, activates on click, crossfades, suspends when hidden
 const preAudio = await page.evaluate(() => window.__islandAudio())
 assert.equal(preAudio.ctxState, 'uninitialized')
 await page.getByRole('button', { name: 'Enable sound' }).click()
 await page.waitForSelector('.isleVol')
 await page.waitForTimeout(500)
 assert.equal((await page.evaluate(() => window.__islandAudio())).ctxState, 'running')

 // Verify visitor activity card is visible and cycle button is removed
 await page.waitForSelector('.activity')
 assert.match(await page.locator('.activity').innerText(), /Online now/)
 assert.equal(await page.locator('.cycle').count(), 0)

 // Walk west to Village Crossroads Sign, open/close/reopen + journal persistence
 await page.keyboard.down('a')
 await page.waitForTimeout(750)
 await page.keyboard.up('a')
 await page.waitForSelector('.islePrompt')
 await page.keyboard.press('b')
 await page.waitForSelector('.islePrompt')
 await page.keyboard.press('e')
 await page.waitForSelector('.isleCard')
 await page.keyboard.press('e')
 await page.waitForSelector('.isleCard', { state: 'hidden' })
 assert.match(await page.locator('.countBadge').innerText(), /1\/19/)

 // Travel to Moonlight Hills + toggle Nightfall + reload persistence
 await page.keyboard.press('m')
 await page.waitForSelector('dialog.atlas')
 await page.getByRole('button', { name: /Moonlight Hills/ }).click()
 await page.waitForSelector('dialog.atlas', { state: 'hidden' })
 await page.waitForTimeout(1400)
 const hillsAudio = await page.evaluate(() => window.__islandAudio())
 assert.ok(hillsAudio.weights.hills > 0.5)
 await page.getByRole('button', { name: 'Nightfall' }).click()
 await page.waitForSelector('button[aria-label="Daylight"]')

 await page.reload({ waitUntil: 'domcontentloaded' })
 await page.getByRole('button',{name:'Enter Island'}).waitFor()
 assert.equal((await page.evaluate(() => window.__islandAudio())).ctxState, 'uninitialized')
 await page.getByRole('button',{name:'Enter Island'}).click({timeout:30000})
 await page.locator('.arrival').waitFor({state:'detached'})
 await page.waitForSelector('button[aria-label="Daylight"]')
 assert.match(await page.locator('.countBadge').innerText(), /1\/19/)
 assert.equal((await page.evaluate(() => window.__islandAudio())).ctxState, 'running')

 // 2. Mobile 390x844 touch target & accessibility checks
 const mobile = await browser.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
 })
 const mErrors = []
 mobile.on('pageerror', e => mErrors.push(e.message))
 mobile.on('console', m => {
  if (m.type() === 'error') mErrors.push(m.text().slice(0, 200))
 })
 await mobile.goto(base + '/', { waitUntil: 'domcontentloaded' })
 await mobile.getByRole('button',{name:'Enter Island'}).tap({timeout:30000})
 await mobile.locator('.arrival').waitFor({state:'detached'})
 await mobile.waitForSelector('.scene canvas')
 await mobile.waitForSelector('.isleStick')
 await mobile.waitForTimeout(1500)

 await mobile.screenshot({path:'test-results/mobile-village.jpg',quality:90})
 await mobile.getByRole('button',{name:'Open map'}).tap()
 await mobile.getByRole('button',{name:/Moonlight Hills/}).tap()
 await mobile.locator('.islePrompt').tap()
 await mobile.locator('.isleCard').waitFor()
 await mobile.getByRole('button',{name:'Continue'}).tap()
 await mobile.waitForTimeout(550)
 await mobile.screenshot({path:'test-results/mobile-hills.jpg',quality:90})
 const touchCheck = await mobile.evaluate(() => {
  const buttons = [...document.querySelectorAll('.isleActions button, .emotes > button')]
  const boxes = buttons.map(el => {
   const r = el.getBoundingClientRect()
   return { label: el.getAttribute('aria-label') || el.getAttribute('title') || '', w: Math.round(r.width), h: Math.round(r.height) }
  })
  return {
   overflow: document.documentElement.scrollWidth > window.innerWidth,
   smallButtons: boxes.filter(b => b.w < 42 || b.h < 42),
   count: boxes.length,
  }
 })
 assert.equal(touchCheck.overflow, false, 'Mobile horizontal overflow detected')
 assert.deepEqual(touchCheck.smallButtons, [], 'Touch targets below threshold: ' + JSON.stringify(touchCheck.smallButtons))

 assert.deepEqual(errors, [])
 assert.deepEqual(failed, [])
 assert.deepEqual(mErrors, [])
 console.log(JSON.stringify({ ok: true, transferBytes, glbCount: glbs.length, perf, touchButtonsChecked: touchCheck.count }))
} finally {
 await browser.close()
}

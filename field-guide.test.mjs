import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const base = process.argv[2] || 'http://127.0.0.1:8797'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const context = await browser.newContext()
  const read = async (path) => {
    const res = await context.request.get(base + path)
    assert.equal(res.status(), 200, path)
    return res.text()
  }
  assert.match(await read('/robots.txt'), /Sitemap: https:\/\/rogor.fun\/sitemap.xml/)
  const paths = Array.from(
    (await read('/sitemap.xml')).matchAll(/<loc>https:\/\/rogor\.fun([^<]+)<\/loc>/g),
    (m) => m[1],
  )
  for (const path of ['/', '/how-to-play', '/about', '/developer', '/updates', '/updates/automatic-entry'])
    assert.ok(paths.includes(path), path)
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 100))
  })
  const titles = new Set()
  for (const path of paths.filter((path) => path !== '/')) {
    const res = await page.goto(base + path)
    assert.equal(res.status(), 200)
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), 'https://rogor.fun' + path)
    assert.equal(await page.locator('h1').count(), 1)
    titles.add(await page.title())
    assert.ok(await page.locator('meta[name=description]').getAttribute('content'))
    const img = await page.locator('meta[property="og:image"]').getAttribute('content')
    assert.ok((await context.request.get(base + new URL(img).pathname)).ok())
    assert.equal(await page.locator('script:not([type="application/ld+json"]), canvas').count(), 0)
    for (const data of await page.locator('script').allTextContents()) JSON.parse(data)
    if (path.startsWith('/updates/'))
      assert.equal(await page.locator('meta[property="og:type"]').getAttribute('content'), 'article')
    assert.equal(
      await page.evaluate(() =>
        performance.getEntriesByType('resource').some((r) => /\.(js|glb|wasm)(\?|$)/.test(r.name)),
      ),
      false,
    )
    await page.locator('img').evaluateAll((els) => Promise.all(els.map((el) => el.decode())))
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 900 })
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), path + width)
      if (width > 320)
        await page.screenshot({
          path: 'test-results/guide' + path.replaceAll('/', '-') + width + '.jpg',
          fullPage: true,
          quality: 82,
        })
    }
    console.log(path, 'static OK')
  }
  assert.equal(titles.size, paths.length - 1)
  await page.close()
  for (const touch of [false, true]) {
    const p = await browser.newPage({
      hasTouch: touch,
      isMobile: touch,
      viewport: touch ? { width: 390, height: 844 } : { width: 1366, height: 768 },
    })
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto(base)
    await p.locator('.arrival').waitFor({ state: 'detached' })
    const menu = p.getByRole('button', { name: /Menu and Controls/i })
    if (touch) await menu.tap()
    else {
      await menu.focus()
      await p.keyboard.press('Enter')
    }
    await p.getByRole('button', { name: 'Resume' }).click()
    await menu.click()
    const about = p.getByRole('link', { name: 'About ROGOR' })
    if (touch) await about.tap()
    else {
      await about.focus()
      await p.keyboard.press('Enter')
    }
    await p.waitForURL(base + '/about')
    await p.locator('nav a[href="/updates"]').click()
    await p.locator('article a').first().click()
    await p.locator('.story .play').click()
    await p.locator('.arrival').waitFor({ state: 'detached' })
    await p.locator('.isleName').waitFor()
    await p.close()
  }
  assert.deepEqual(errors, [])
  console.log('Keyboard and touch round trips passed')
} finally {
  await browser.close()
}

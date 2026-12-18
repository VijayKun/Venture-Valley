import { chromium } from 'playwright'
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-precise-memory-info'] })
try {
  for (const mobile of [false, true]) {
    const p = await b.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1366, height: 768 },
      isMobile: mobile,
      hasTouch: mobile,
    })
    let requests = 0
    p.on('request', () => requests++)
    await p.addInitScript(() => {
      let draws = 0,
        triangles = 0
      const gl = WebGL2RenderingContext.prototype
      for (const k of ['drawElements', 'drawElementsInstanced', 'drawArrays', 'drawArraysInstanced']) {
        const draw = gl[k]
        gl[k] = function (...a) {
          draws++
          if (a[0] === 4)
            triangles +=
              ((k.includes('Elements') ? a[1] : a[2]) * (k.endsWith('Instanced') ? a.at(-1) : 1)) / 3
          return draw.apply(this, a)
        }
      }
      window.measure = () =>
        new Promise((resolve) => {
          let frames = 0,
            d = 0,
            t = 0
          const start = performance.now()
          function frame(now) {
            if (draws > 10 && frames > 0) {
              d += draws
              t += triangles
            }
            if (draws > 10) frames++
            draws = triangles = 0
            if (now - start < 5000) requestAnimationFrame(frame)
            else
              resolve({
                fps: Math.round((frames * 10000) / (now - start)) / 10,
                draws: Math.round(d / (frames - 1)),
                triangles: Math.round(t / (frames - 1)),
                heapMB: Math.round(performance.memory.usedJSHeapSize / 1e6),
              })
          }
          requestAnimationFrame(frame)
        })
    })
    await p.goto('http://127.0.0.1:8797')
    await p.locator('.arrival').waitFor({ state: 'detached' })
    await p.waitForTimeout(2000)
    const cdp = await p.context().newCDPSession(p)
    await cdp.send('HeapProfiler.collectGarbage')
    console.log({ mobile, ...(await p.evaluate(() => window.measure())), requests })
    await p.close()
  }
} finally {
  await b.close()
}

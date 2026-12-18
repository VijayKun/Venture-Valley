import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const base = process.argv[2] || 'http://127.0.0.1:8796'
const b = await chromium.launch({ channel: 'chrome' })
try {
  const p = await b.newPage({ viewport: { width: 1152, height: 768 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.error(m.text().slice(0, 220))
    }
  })
  p.setDefaultTimeout(6500)
  const wait = (t) => p.waitForTimeout(t)
  const shot = async (name) => {
    await wait(860)
    await p.screenshot({ path: 'test-results/' + name + '.jpg', quality: 90 })
  }
  const press = (k) => p.keyboard.press(k)
  const click = (name) => p.getByRole('button', { name }).click()
  const trip = async (name) => {
    await press('m')
    await click(name)
    await wait(850)
  }
  const walk = async (keys, until) => {
    for (const k of keys) await p.keyboard.down(k)
    try {
      if (typeof until === 'number') await wait(until)
      else await p.locator('.islePrompt').filter({ hasText: until }).waitFor({ timeout: 3300 })
    } finally {
      for (const k of keys) await p.keyboard.up(k)
    }
    await wait(245)
  }
  const close = async () => {
    await press('Escape')
    await wait(550)
  }
  await p.goto(base)
  await p.getByRole('button',{name:'Enter Island'}).click({timeout:30000})
  await p.locator('.arrival').waitFor({state:'detached'})
  await p.waitForSelector('.scene canvas')
  await wait(3800)
  try {
    await walk('dw', /snowman/)
    await press('e')
    for (const title of [
      /Roll the base/,
      /Stack the middle/,
      /Add the head/,
      /Hat ·/,
      /Face ·/,
      /Scarf ·/,
      /Save snowman/,
    ])
      await click(title)
    await shot('snowman')
    await close()
    await trip(/Village/)
    await walk('s', 1130)
    await walk('d', /mailbox/)
    await p.locator('.islePrompt').click()
    await p.getByLabel('Your letter').fill('A private letter')
    await p.locator('input[type=date]').fill('2099-12-18')
    await click('Save letter')
    await shot('mail')
    await close()
    await press('e')
    await p.getByText('Sealed until 2099-12-18').waitFor()
    await click('Delete letter')
    await click('Continue')
    await trip(/Forest/)
    await walk('s', /swing/)
    await press('e')
    await walk(['Space'], 1100)
    await shot('swing')
    await close()
    await trip(/Hills/)
    await shot('hills')
    await walk('wd', /Rest by the fire/)
    await press('e')
    await click(/Roast marshmallows/)
    await walk(['Space'], 4480)
    await p.getByText('Golden', { exact: true }).waitFor()
    await shot('roast')
    await close()
    await trip(/Hills/)
    await walk('wa', /Look out/)
    await click('Nightfall')
    await press('e')
    await click('Stargaze')
    await click('Trace stars')
    await shot('stargaze')
    await close()
    await press('j')
    await p.getByRole('tab', { name: /Moonlight Hills/ }).click()
    await p.getByText(/Cassiopeia/).waitFor()
    await press('Escape')
    await trip(/Beach/)
    await walk('a', 1220)
    await p.keyboard.down('Shift')
    await walk('w', 2450)
    await p.keyboard.up('Shift')
    await p.locator('.swimming').waitFor()
    await shot('swim')
    assert.deepEqual(errors, [])
    console.log('Snowman, mailbox, swing, roasting, telescope, journal and swimming passed')
  } catch (e) {
    await shot('failure')
    console.log(await p.locator('body').innerText())
    throw e
  }
} finally {
  await b.close()
}

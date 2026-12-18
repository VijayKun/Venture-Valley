import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const base = process.argv[2] || 'http://127.0.0.1:8796'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const p = await browser.newPage({ viewport: { width: 1152, height: 768 } })
  p.setDefaultTimeout(12000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') {
      console.log(m.text().slice(0, 440))
      errors.push(m.text())
    }
  })
  const shot = async (name) => {
    await p.waitForTimeout(1900)
    await p.screenshot({ path: 'test-results/' + name + '.jpg', quality: 91 })
  }
  const click = async (name) => p.getByRole('button', { name }).click()
  await p.goto(base)
  await p.getByRole('button',{name:'Enter Island'}).click({timeout:30000})
  await p.locator('.arrival').waitFor({state:'detached'})
  await p.waitForSelector('.scene canvas')
  await p.waitForTimeout(3200)
  await shot('arrival')
  await p.mouse.move(521, 380)
  for (let i = 0; i < 5; i++) await p.mouse.wheel(0, 260)
  await p.mouse.down()
  await p.mouse.move(486, 314, { steps: 8 })
  await p.mouse.up()
  await shot('christmas-plaza')
  await click('Nightfall')
  await shot('christmas-tree')
  await click('Daylight')
  await p.keyboard.press('m')
  await click(/Whispering Forest/)
  await shot('snowy-forest')
  await p.keyboard.press('m')
  await click(/Welcome Village/)
  await p.waitForTimeout(900)
  await p.keyboard.down('a')
  await p.keyboard.down('w')
  try {
    await p.getByText('Make a Christmas wish').waitFor({ timeout: 4500 })
  } finally {
    await p.keyboard.up('a')
    await p.keyboard.up('w')
  }
  await p.keyboard.press('e')
  await p.getByLabel('Christmas wish', { exact: true }).fill('A quiet snowy day')
  await p.getByRole('checkbox').check()
  await click('Release lantern')
  await shot('lantern')
  await click('Close')
  await p.locator('.islePrompt').click()
  assert.equal(await p.locator('textarea').inputValue(), 'A quiet snowy day')
  await click('Continue')
  await p.reload()
  await p.getByRole('button',{name:'Enter Island'}).click({timeout:30000})
  await p.locator('.arrival').waitFor({state:'detached'})
  await p.getByText('1/19', { exact: true }).waitFor()
  await p.goto(base + '/?season=default')
  await p.getByRole('button',{name:'Enter Island'}).click({timeout:30000})
  await p.locator('.arrival').waitFor({state:'detached'})
  await p.getByText('0/17', { exact: true }).waitFor()
  await shot('unseasoned')
  assert.deepEqual(errors, [])
  console.log('Season, wish, journal, day and night checks passed')
} finally {
  await browser.close()
}

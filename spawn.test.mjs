import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
const base=process.argv[2]||'http://127.0.0.1:8795'
try {
 const a=await browser.newPage(), b=await browser.newPage()
 const plaza=async page=>{
  await page.getByRole('heading',{name:'Welcome Plaza',exact:true}).waitFor({timeout:15000})
  await page.waitForTimeout(2800)
  assert.equal(await page.locator('header h1').innerText(),'Welcome Plaza')
  assert.equal(await page.evaluate(()=>localStorage.getItem('valley-lake-view')),null)
 }
 await a.addInitScript(()=>localStorage.setItem('valley-lake-view',JSON.stringify({x:32,z:-32,angle:2,pitch:1,zoom:80})))
 await Promise.all([a.goto(base),b.goto(base+'/?utm_source=x')])
 await Promise.all([plaza(a),plaza(b)])
 await a.bringToFront()
 await a.keyboard.press('m')
 await a.getByRole('button',{name:'Unicorn District',exact:true}).click()
 await a.getByRole('heading',{name:'Unicorn District',exact:true}).waitFor({timeout:12000})
 await b.bringToFront()
 await plaza(b)
 await a.bringToFront()
 assert.equal(await a.locator('header h1').innerText(),'Unicorn District')
 await a.reload()
 await plaza(a)
 console.log('Independent visitors, stale camera, campaign URL, refocus and reload passed.')
} finally {await browser.close()}

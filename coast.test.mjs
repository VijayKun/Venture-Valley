import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:1200,height:760},timezoneId:'UTC'})
 const errors=[]
 p.on('console',m=>{if(m.type()==='error'&&/shader|webgl|texture/i.test(m.text()))errors.push(m.text().slice(0,650))})
 p.on('pageerror',e=>errors.push(e.message))
 await p.clock.setFixedTime(new Date('2026-12-14T12:00:00Z'))
 await p.route('**/api/world',route=>{
  const req=route.request()
  if(req.method()==='POST'&&req.postDataJSON()?.action==='activity')return route.fulfill({json:{active:1,visitors:1}})
  return route.continue()
 })
 await p.goto(process.argv[2])
 await p.waitForSelector('.activity')
 await p.waitForTimeout(4800)

 await p.mouse.move(470,380)
 for(let i=0;i<14;i++)await p.mouse.wheel(0,1800)
 await p.waitForTimeout(1100)
 await p.screenshot({path:'test-results/zoom-limit.jpg'})
 await p.keyboard.press('m')
 await p.locator('.mapPanel button.row').filter({hasText:"Founder's Village"}).click()
 await p.waitForTimeout(1200)
 await p.mouse.move(300,340)
 await p.mouse.down()
 await p.mouse.move(824,365,{steps:9})
 await p.mouse.up()
 await p.keyboard.down('w')
 await p.waitForTimeout(5400)
 await p.keyboard.up('w')
 await p.waitForTimeout(700)
 await p.screenshot({path:'test-results/coast.jpg'})
 assert.deepEqual(errors,[])
}finally{await browser.close()}

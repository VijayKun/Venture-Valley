import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:process.argv.includes('--touch')?{width:390,height:844}:{width:1200,height:760},hasTouch:process.argv.includes('--touch'),timezoneId:'UTC'})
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


 async function capture(name){await p.screenshot({path:'test-results/'+name+(process.argv.includes('--touch')?'-phone':'')+'.jpg'})}
 await capture('north')

 let night=false
 async function visit(name){
  await p.keyboard.press('m')
  await p.locator('.mapPanel').getByRole('button',{name,exact:true}).click({timeout:7500})
  await p.waitForSelector('.mapPanel',{state:'hidden'})
  await p.waitForTimeout(1300)
  await capture(name.toLowerCase()+(night?'-night':''))
 }
 await p.keyboard.press('m')
 await p.locator('.mapPanel button.row').filter({hasText:'Unicorn District'}).click()
 await p.waitForSelector('.mapPanel',{state:'hidden'})
 await p.waitForTimeout(1300)
 await p.mouse.move(300,340)
 await p.mouse.down()
 await p.mouse.move(300,291,{steps:5})
 await p.mouse.up()
 await p.waitForTimeout(700)
 await capture('unicorn')
 await visit('Waterfall')
 await visit('Seaside')
 await visit('Skyline')
 await p.clock.setFixedTime(new Date('2026-12-14T22:00:00Z'))
 await p.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await p.waitForTimeout(3000)
 night=true
 await capture('east-night')

 await visit('Waterfall')
 await capture('waterfall-night')
 assert.deepEqual(errors,[])
}finally{await browser.close()}

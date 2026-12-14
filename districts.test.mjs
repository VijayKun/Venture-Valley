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

 await capture('plaza-rings')
 const open=async()=>{
  await p.getByTitle('World map (M)').click()
  await p.waitForSelector('.mapPanel')
 }
 await open()
 await capture('atlas')
 assert.ok(await p.locator('.mapPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 for(const name of ['Unicorn District','SaaS City','Startup Town','Indie Outskirts',"Founder's Village"]){
  await p.locator('.districtLink').filter({hasText:name}).click()
  await p.locator('h1').filter({hasText:name}).waitFor({timeout:5500})
  await p.waitForTimeout(640)
  if(name==='Unicorn District'||name==="Founder's Village")await capture(name.split(' ')[0].replace("'",""))
  await open()
 }
 await p.locator('.mapPanel .atlasPin').filter({hasText:'Excalidraw'}).first().click({timeout:5000})
 await p.locator('aside').filter({hasText:'Excalidraw'}).waitFor({timeout:6000})
 await p.waitForTimeout(1000)
 await capture('ring-listing')
 assert.deepEqual(errors,[])
 console.log("All districts and Excalidraw marker passed")
}finally{await browser.close()}

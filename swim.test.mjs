import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 const touch=process.argv.includes('--touch')
 const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1024,height:680},hasTouch:touch,timezoneId:'UTC'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error'&&/shader|webgl/i.test(e.text()))errors.push(e.text().slice(0,400))})
 await p.clock.setFixedTime(new Date('2026-12-15T12:00:00Z'))
 await p.route('**/api/world',r=>r.request().method()==='POST'&&r.request().postDataJSON()?.action==='activity'?r.fulfill({json:{active:1,visitors:1}}):r.continue())
 await p.goto(process.argv[2])
 await p.waitForSelector('.activity')
 await p.waitForTimeout(4000)
 const shot=name=>p.screenshot({path:'test-results/'+name+(touch?'-phone':'')+'.jpg'})
 async function visit(name){
  await p.getByTitle('World map (M)').click()
  await p.locator('.mapPanel').getByRole('button',{name,exact:true}).click()
  await p.waitForSelector('.mapPanel',{state:'hidden'})
  await p.waitForTimeout(950)
 }
 async function move(key,axis,to,sign){
  await p.keyboard.down(key)
  try{
   await p.waitForFunction(([axis,to,sign])=>sign*(Number(document.querySelector('.mini svg').getAttribute('viewBox').split(' ')[axis])+21-to)>=0,[axis,to,sign],{timeout:9000})
  }finally{await p.keyboard.up(key)}
  await p.waitForTimeout(260)
 }
 const wet=async()=>assert.equal(await p.locator('.swimming').count(),1)
 await visit('Waterfall')
 await shot('water-join')
 await move('d',1,.6,-1)
 await wet()
 await move('w',0,-110,-1)
 await wet()
 await shot('pool')
 await move('s',0,-97,1)
 await wet()
 await shot('river')
 await move('a',1,4,1)
 assert.equal(await p.locator('.swimming').count(),0)
 await visit('Seaside')
 await p.locator('.cycle').click()
 await move('w',1,107,1)
 await wet()
 await p.waitForTimeout(900)
 await shot('treading')
 for(const [key,name] of [['w','away'],['a','side'],['s','front']]){
  await p.keyboard.down(key)
  await p.waitForTimeout(660)
  await shot('stroke-'+name)
  await p.waitForTimeout(220)
  await shot('pull-'+name)
  await p.keyboard.up(key)
  await wet()
 }
 await shot('ocean')
 await move('s',1,100,-1)
 assert.equal(await p.locator('.cycle').getAttribute('aria-pressed'),'false')
 assert.deepEqual(errors,[])
 console.log('Canal to falls and back, river exit, bike to sea and shore passed')
}finally{await browser.close()}

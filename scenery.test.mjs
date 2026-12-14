import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 const touch=process.argv.includes('--touch')
 const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1200,height:760},hasTouch:touch,isMobile:touch,deviceScaleFactor:touch?3:1,timezoneId:'UTC'})
 const errors=[]
 p.on('console',m=>{if(m.type()==='error'&&/shader|webgl|texture/i.test(m.text()))errors.push(m.text().slice(0,650))})
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  const proto=WebGL2RenderingContext.prototype
  let calls=0
  for(const k of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
   const draw=proto[k]
   proto[k]=function(...args){calls++;return draw.apply(this,args)}
  }
  window.framesDrawn=[]
  function sample(){if(calls)window.framesDrawn.push(calls);calls=0;requestAnimationFrame(sample)}
  requestAnimationFrame(sample)
 })
 await p.clock.setFixedTime(new Date('2026-12-14T12:00:00Z'))
 await p.route('**/api/world',route=>{
  const req=route.request()
  if(req.method()==='POST'&&req.postDataJSON()?.action==='activity')return route.fulfill({json:{active:1,visitors:1}})
  return route.continue()
 })
 await p.goto(process.argv[2])
 await p.waitForSelector('.activity')
 await p.waitForTimeout(4800)
 for(const phase of ['day','night']){
  if(phase==='night'){
   await p.clock.setFixedTime(new Date('2026-12-14T22:00:00Z'))
   await p.evaluate(()=>window.dispatchEvent(new Event('focus')))
   await p.waitForTimeout(2400)
  }
  await p.evaluate(()=>window.framesDrawn=[])
  await p.waitForTimeout(1800)
  const calls=await p.evaluate(()=>window.framesDrawn)
  console.log(phase,'median WebGL calls',calls.sort((a,b)=>a-b)[Math.floor(calls.length/2)])
  assert.ok(calls.length)
  await p.screenshot({path:'test-results/scenery-'+process.argv[3]+'-'+phase+'.jpg',quality:93})
 }
 await p.getByTitle('Search',{exact:true}).click()
 await p.locator('.searchPanel .row').filter({hasText:'Excalidraw'}).click()
 await p.waitForSelector('aside')
 await p.clock.setFixedTime(new Date('2026-12-15T12:00:00Z'))
 await p.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await p.waitForTimeout(2300)
 await p.screenshot({path:'test-results/scenery-'+process.argv[3]+'-building.jpg'})
 const width=await p.locator('.scene canvas').evaluate(el=>el.width)
 console.log('Canvas width',width)
 if(touch)assert.ok(width<=390)
 const map=p.locator('.mini svg').first()
 const initial=await map.getAttribute('viewBox')
 await p.keyboard.down('w')
 await p.waitForTimeout(660)
 await p.keyboard.up('w')
 await p.waitForTimeout(380)
 assert.notEqual(await map.getAttribute('viewBox'),initial)
 assert.deepEqual(errors,[])
}finally{await browser.close()}

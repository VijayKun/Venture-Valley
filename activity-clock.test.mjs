import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage()
 const ids=[]
 await p.route('**/api/world',async route=>{
  const req=route.request()
  if(req.method()!=='POST'||req.postDataJSON()?.action!=='activity')return route.continue()
  ids.push(req.postDataJSON().browser)
  return route.fulfill({json:{active:ids.length,visitors:100+ids.length}})
 })
 await p.clock.install({time:new Date('2026-12-14T09:00:00Z')})
 await p.goto(process.argv[2])
 const verify=async n=>{
  await p.locator('.activity').filter({hasText:String(100+n)}).waitFor({state:'attached',timeout:15000})
  assert.equal(ids.length,n)
 }
 const visibility=hidden=>p.evaluate(hidden=>{
  Object.defineProperty(document,'hidden',{configurable:true,value:hidden})
  document.dispatchEvent(new Event('visibilitychange'))
 },hidden)
 await verify(1)
 await p.clock.fastForward(40000)
 await verify(1)
 await p.clock.fastForward(20000)
 await verify(2)
 await visibility(true)
 await p.clock.fastForward(120000)
 await verify(2)
 await visibility(false)
 await verify(3)
 await visibility(true)
 await visibility(false)
 await p.clock.fastForward(60000)
 await verify(4)
 assert.equal(new Set(ids).size,1)
 console.log('60-second refresh, hidden tab pause, resume, stable visitor ID passed')
}finally{await b.close()}

import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage()
 await p.goto(process.argv[2])
 await p.waitForSelector('.activity')
 await p.waitForTimeout(2500)
 await p.keyboard.press('m')
 await p.waitForSelector('.mapPanel')
 await p.screenshot({path:'test-results/map-stable.jpg',quality:92})
 const result=await p.evaluate(async()=>{
  const canvas=document.querySelector('.scene canvas')
  const changes=[]
  const observer=new MutationObserver(records=>changes.push(...records.map(r=>r.attributeName)))
  observer.observe(canvas,{attributes:true,attributeFilter:['width','height']})
  for(let i=0;i<6;i++){
   const end=performance.now()+68
   while(performance.now()<end){ /* intentional busy wait for stall test */ }
   await new Promise(resolve=>setTimeout(resolve,510))
  }
  observer.disconnect()
  return {changes:changes.length,same:canvas===document.querySelector('.scene canvas'),blur:getComputedStyle(document.querySelector('.shade')).backdropFilter}
 })
 console.log(result)
 assert.ok(result.same)
 assert.equal(result.changes,0)
 assert.equal(result.blur,'none')
 assert.equal(await p.locator('.mapPanel select,.lighting').count(),0)
 await p.keyboard.press('Escape')
 await p.keyboard.press('m')
 await p.getByRole('button',{name:/Spawn Point/}).click()
 await p.waitForSelector('.mapPanel',{state:'hidden'})
}finally{await b.close()}

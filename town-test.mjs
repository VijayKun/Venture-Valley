import {chromium} from 'playwright'
import os from 'node:os'
import fs from 'node:fs'
const [tag='after',url='http://127.0.0.1:8787',duration='0']=process.argv.slice(2)
const dir='test-results/'+tag
fs.mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--enable-precise-memory-info']})
const page=await browser.newPage({viewport:{width:1056,height:660}})
const log=(...a)=>{console.log(...a);fs.appendFileSync(dir+'/profile.txt',a.map(v=>JSON.stringify(v)).join(' ')+'\n')}
try{
page.on('pageerror',e=>log('error',e.message))
page.on('response',r=>{if(r.status()>=400)log('http',r.status(),r.url())})
page.on('console',m=>{if(m.type()==='error')log('console',m.text().slice(0,140))})
await page.addInitScript(()=>{
 let calls=0,tris=0,last=0
 const proto=WebGL2RenderingContext.prototype
 for(const k of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
 const fn=proto[k]
 proto[k]=function(...args){calls++;tris+=(k.includes('Arrays')?args[2]:args[1])*(k.endsWith('Instanced')?args.at(-1):1)/3;return fn.apply(this,args)}
 }
 window.samples=[]
 function frame(t){if(last&&calls)window.samples.push([t-last,calls,tris]);last=t;calls=tris=0;requestAnimationFrame(frame)}
 requestAnimationFrame(frame)
})
const start=Date.now()
await page.goto(url)
await page.waitForSelector('.activity')
const wait=t=>page.waitForTimeout(t)
await wait(4200)
log(os.cpus()[0].model,os.cpus().length,os.totalmem(),browser.version(),Date.now()-start,await page.evaluate(()=>{
const gl=document.querySelector('.scene canvas').getContext('webgl2')
return [gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),performance.getEntriesByType('navigation')[0].loadEventEnd,performance.getEntriesByType('resource').reduce((n,r)=>n+r.transferSize,0)]
}))
async function sample(label,ms=3400,shot=true){
 await page.evaluate(()=>window.samples=[])
 await wait(ms)
 log(label,await page.evaluate(()=>{
 const s=window.samples.sort((a,b)=>b[0]-a[0]),avg=(i,a=s)=>a.reduce((n,r)=>n+r[i],0)/a.length
 return [s.length,1000/avg(0),1000/avg(0,s.slice(0,Math.ceil(s.length*.01))),s[0]?.[0],avg(1),avg(2),performance.memory.usedJSHeapSize/1e6].map(Math.round)
 }))
 if(shot)await page.screenshot({path:dir+'/'+label+'.jpg',quality:90})
}
const key=k=>page.keyboard.press(k)
async function travel(i){await key('m');await page.locator('section button').nth(i+1).click();await wait(1700)}
let dark=false
async function night(){dark=!dark;await page.clock.setFixedTime(await page.evaluate(d=>new Date().setHours(d?22:12,0,0,0),dark));await page.evaluate(()=>window.dispatchEvent(new Event('focus')));await wait(2400)}
if(+duration){
const end=Date.now()+duration*1000
let n=0
while(Date.now()<end){
await travel(n%5);if(n%10===0)await page.screenshot({path:dir+'/walk'+n+'.jpg'})
if(n%5===0)await night()
await page.keyboard.down(n%2?'a':'d')
await sample('walk'+n,3000,false)
await page.keyboard.up(n%2?'a':'d')
await page.mouse.move(510,370);await page.mouse.down();await page.mouse.move(900,300,{steps:8});await page.mouse.up()
await page.keyboard.down('w');await wait(2300);await page.keyboard.up('w')
n++
}
log('complete',n,Date.now()-start)
}else{
await sample('spawn')
for(const i of [0,1,2,3,4]){await travel(i);await sample('district'+i,1750)}
await night();await sample('night',1750)
await page.setViewportSize({width:390,height:844});await sample('resize');await sample('mobile',5000)
}
}finally{await browser.close()}

import {chromium} from 'playwright'
import fs from 'node:fs'
const [tag,url]=process.argv.slice(2),dir='test-results/'+tag
fs.mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try{
const p=await browser.newPage({viewport:{width:1100,height:680}})
p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,120))})
p.on('pageerror',e=>console.error(e.message))
await p.addInitScript(()=>{
 const proto=WebGL2RenderingContext.prototype,send=proto.bufferData
 window.ground=[]
 proto.bufferData=function(t,a,...rest){
 if(a instanceof Float32Array&&a.length%16===0){
 for(let i=0;i<a.length;i+=16)if(a[i]>60&&a[i+10]>60&&a[i+5]<1&&a[i+5]>0&&a[i+15]===1)window.ground.push([a[i+12],a[i+14],a[i],a[i+10],Math.round((a[i+13]+a[i+5]/2)*1000)])
 }
 return send.call(this,t,a,...rest)}
})
await p.goto(url)
await p.waitForFunction(()=>document.body.innerText.includes('discovered'))
const wait=n=>p.waitForTimeout(n),m=()=>p.keyboard.press('m'),shot=label=>p.screenshot({path:dir+'/'+label+'.jpg'})
await wait(3500)
for(const i of [0,5,1,2,3,4]){
 await m()
 await p.locator('section button').nth(i).click()
 await wait(1400)
 await p.mouse.move(500,400);await p.mouse.down();await p.mouse.move(630,260,{steps:12});await p.mouse.up()
 await p.mouse.wheel(0,730);await wait(700)
 await shot('wide'+i)
 await p.keyboard.down('Shift');await p.keyboard.down('w');await wait(600);await p.keyboard.up('Shift');await wait(530);await p.keyboard.up('w')
 await m();await p.getByText(/Daylight|Nightfall/).click();await p.locator('section select').first().selectOption(i%2?'Low':'High');await m()
 await wait(520);await shot('transition'+i)
 await p.setViewportSize({width:410,height:830});await wait(510);await shot('phone'+i);await p.setViewportSize({width:1100,height:680})
}
console.log('terrain rectangles x z width depth top(mm)',await p.evaluate(()=>[...new Set(window.ground.map(JSON.stringify))]))
}finally{await browser.close()}
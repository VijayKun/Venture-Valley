import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const b=await chromium.launch({channel:'chrome'})
const base='http://127.0.0.1:8797/'
try{
const mobile=process.argv.includes('touch')
const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1200,height:760},isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?'reduce':'no-preference'})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.setDefaultTimeout(12000)
const wait=t=>p.waitForTimeout(t)
const ready=async()=>{await p.locator('.arrival').waitFor({state:'detached',timeout:45000});await p.waitForFunction(()=>!!window.islandLab)}
const go=async(x,z,a=0)=>{await p.evaluate(args=>window.islandLab.go(...args),[x,z,a]);await wait(900)}
const shot=async name=>{
const path='test-results/living-'+name+(mobile?'-touch':'')
const buf=await p.screenshot({path:path+'.jpg',quality:90})
await sharp(buf).resize(350).toFile(path+'-small.jpg')
}
const interact=async text=>{
const prompt=p.locator('.islePrompt:not([inert])')
await prompt.waitFor()
assert.match(await prompt.innerText(),text)
if(mobile)await prompt.tap()
else await p.keyboard.press('e')
await p.locator('dialog').waitFor()
}
const close=async()=>{await p.keyboard.press('Escape');await wait(250)}
const night=async()=>{await p.locator('.isleActions button[aria-label="Nightfall"]').click();await wait(1300)}
await p.goto(base+(process.argv.includes('summer')?'?season=default':''))
await ready()
await p.evaluate(()=>localStorage.setItem('rogor-island-journal-v1',JSON.stringify({version:1,discovered:{'village-sign':'2026-12-01'}})))
if(!process.argv.includes('skip')){
await go(8.22,3.8,.78)
await shot('market')
await interact(/cocoa|gelato/i)
await wait(450);await shot('counter')
assert.match(await p.locator('dialog').innerText(),/Pip/)
await close()
await night()
await go(-6.7,4.3)
await interact(/postcards/i)
assert.match(await p.locator('dialog').innerText(),/Back at/)
await close()
const home=await p.evaluate(()=>window.islandLab.porches[5])
await go(home.x-1,home.z-1,-Math.PI*.75)
await shot('porch')
await interact(/Tide Cottage/)
await wait(450);await shot("door")
await close()
await p.reload()
await ready()
await p.keyboard.press('j')
await p.getByText('Tide Cottage',{exact:true}).waitFor()
assert.match(await p.locator('dialog').innerText(),/2026-12-01/)
await close()
console.log('Stalls, porch, old and new entries passed')
}
if(!process.argv.includes('noanimals')){
if(await p.locator('button[aria-label=Daylight]').count())await p.locator('button[aria-label=Daylight]').click()
for(const [i,name,label] of [[0,'cat',/Miso/],[1,'rabbit',/Pipkin/],[2,'fox',/Rowan/],[3,'bird',/sandpipers/]]){
 const pos=await p.evaluate(i=>{
 const a=window.islandLab.animals[i]
 return [a.x,a.z]
 },i)
 await go(pos[0]-(i===0?1:0),pos[1]+(i===0?0:1.9))
 console.log(name,await p.evaluate(i=>{const lab=window.islandLab,a=lab.animals[i];return [a.state,a.x,a.z,lab.clear(a,a.x,a.z)]},i))
 await interact(label)
 await wait(480)
 await shot(name)
 await close()
}
await p.reload()
await ready()
await p.keyboard.press('j')
await p.getByText('Miso the village cat',{exact:true}).waitFor()
await close()
console.log('Wildlife encounters survived reload')
}
assert.deepEqual(errors,[])
}finally{await b.close()}

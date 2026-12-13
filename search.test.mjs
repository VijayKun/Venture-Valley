import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try {
 const touch=process.argv.includes('--touch')
 const p=await browser.newPage(touch?{hasTouch:true,isMobile:true,viewport:{width:390,height:844}}:{})
 const click=el=>touch?el.tap():el.click()
 if(touch)await p.route('**/api/world?chunk=*',async route=>{await new Promise(resolve=>setTimeout(resolve,850));await route.continue()})
 p.setDefaultTimeout(9500)
 p.on('pageerror',err=>console.error(err.message))
 p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())})
 await p.goto(process.argv.find(arg=>arg.startsWith('http'))||'http://127.0.0.1:8795')
 await p.waitForSelector('.activity')
 for(const name of ['Excalidraw','Photopea','Squoosh']){
  await click(p.getByTitle('Search',{exact:true}))
  await click(p.locator('.searchPanel .row .grow').filter({hasText:name}))
  await p.locator('aside').filter({hasText:name}).waitFor()
  await p.waitForTimeout(2100)
  assert.match(await p.locator('aside').innerText(),new RegExp(name))
  console.log(name,p.url(),await p.locator('header h1').innerText())
  assert.equal(new URL(p.url()).search,'')
  await click(p.getByTitle('World map (M)'))
  const spawn=p.getByRole('button',{name:/Spawn Point.*Welcome Plaza/})
  await spawn.waitFor()
  const box=await spawn.boundingBox()
  assert.ok(box.y>=0 && box.y+box.height<=p.viewportSize().height)
  if(name==='Excalidraw')await p.screenshot({path:'test-results/spawn-point-'+(touch?'mobile':'desktop')+'.jpg'})
  await click(spawn)
  await p.getByRole('heading',{name:'Welcome Plaza',exact:true}).waitFor()
 }
 for(const place of ['Unicorn District','Welcome Plaza']){
  await click(p.getByTitle('Search',{exact:true}))
  await p.getByLabel('Search products').fill(place)
  await click(p.locator('.searchPanel button.row').filter({hasText:place}).first())
  await p.getByRole('heading',{name:place,exact:true}).waitFor()
  console.log('Reached',place)
 }
}finally{await browser.close()}

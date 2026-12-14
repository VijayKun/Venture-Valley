import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:1190,height:900}})
 p.setDefaultTimeout(18000)
 // Exclude this smoke test from public visitor counts.
 await p.route('**/api/world',route=>{
  const req=route.request()
  if(req.method()==='POST'&&req.postDataJSON()?.action==='activity')return route.abort()
  return route.continue()
 })
 await p.goto(process.argv[2]||'http://127.0.0.1:8802')
 await p.getByTitle('List your building').click()
 const input=name=>p.locator('[name='+name+']')
 const load=async url=>{
  await input('url').fill(url)
  await p.getByRole('button',{name:'Auto-fill details'}).click()
  await p.locator('.importHint').filter({hasText:/Suggestions added|couldn’t read|kept|wait a minute|site restricts|No public product/i}).waitFor()
  console.log(await p.locator('.importHint').innerText())
 }
 await load('outbid.lol')
 assert.match(await input('name').inputValue(),/outbid/i)
 if((await p.locator('.importHint').innerText()).includes('restricts')){
  assert.equal(await input('description').inputValue(),'')
  assert.equal(await input('name').inputValue(),'Outbid')
 }
 await p.screenshot({path:'test-results/outbid.jpg'})
 await load('excalidraw.com')
 console.log('Imported',await input('name').inputValue(),await input('description').inputValue(),await input('favicon').inputValue())
 assert.match(await input('name').inputValue(),/excalidraw/i)
 assert.ok((await input('description').inputValue()).length)
 await p.screenshot({path:'test-results/auto-fill.jpg'})
 await input('name').fill('My custom name')
 await p.setViewportSize({width:390,height:844})
 await load('www.photopea.com')
 console.log('Imported',await input('description').inputValue(),await input('favicon').inputValue())
 assert.match(await input('favicon').inputValue(),/photopea/i)
 assert.equal(await input('name').inputValue(),'My custom name')
 assert.ok((await input('description').inputValue()).length)
 assert.equal(await p.locator('.listingPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true)
 await p.screenshot({path:'test-results/auto-fill-mobile.jpg'})
 await p.route('**/api/world',route=>{
  const r=route.request()
  if(r.method()==='POST'&&r.postDataJSON()?.action==='metadata')return route.fulfill({status:422,json:{error:'No public details'}})
  return route.fallback()
 })
 await load('example.org')
 assert.equal(await input('name').inputValue(),'My custom name')
 assert.equal(await input('description').inputValue(),'')
 await input('description').fill('Manually written product description.')
 await p.getByRole('button',{name:'Continue',exact:true}).click()
 await input('users').waitFor()
 assert.equal(await input('users').inputValue(),'')
 console.log('Desktop and phone auto-fill, preserved edits and metrics passed')
}finally{await browser.close()}

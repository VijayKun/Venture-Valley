import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const url=process.argv[2]||'http://127.0.0.1:8795'
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage()
 await p.clock.setFixedTime(new Date('2026-12-14T12:00:00Z'))
 await p.route('**/api/world',route=>{
  const req=route.request()
  if(req.method()==='POST'&&req.postDataJSON()?.action==='activity')return route.fulfill({json:{active:1,visitors:1}})
  return route.continue()
 })
 p.setDefaultTimeout(14000)
 p.on('pageerror',e=>console.log(e.message))
 for(const [slug,site] of [['excalidraw','https://excalidraw.com/'],['squoosh','https://squoosh.app/'],['photopea','https://www.photopea.com/']]){
  const id='pick-'+slug
  const item=await (await p.request.get(url+'/api/world?id='+id)).json()
  assert.equal(item.url,site)
  assert.equal(item.status,'Editorial pick')
  assert.equal(item.mrr,undefined)
  assert.equal(item.users,undefined)
  await p.goto(url+'/?product='+id)
  await p.waitForSelector('aside')
  await p.waitForSelector('.founderName')
  await p.waitForFunction(()=>document.querySelector('aside img.badge')?.naturalWidth>0)
  assert.equal(await p.locator('.founderName').innerText(),item.founder)
  await p.waitForTimeout(900)
  assert.ok((await p.locator('aside').innerText()).includes(item.name))
  await p.mouse.move(615,350)
  for(let n=0;n<5;n++)await p.mouse.wheel(0,175)
  await p.mouse.down()
  await p.mouse.move(650,slug==='photopea'?254:300,{steps:6})
  await p.mouse.up()
  await p.waitForTimeout(1100)
  await p.screenshot({path:'test-results/'+slug+'.jpg'})
  await p.keyboard.press('e')
  await p.getByText('Valley guide · Editorial pick',{exact:true}).waitFor()
  await p.context().route(site,route=>route.fulfill({body:'Destination checked'}))
  const [popup]=await Promise.all([p.waitForEvent('popup'),p.getByText('Visit '+item.name,{exact:true}).click()])
  await popup.waitForURL(site)
  await popup.close()
  console.log('Verified travel, guide and destination',slug)
 }
}finally{await browser.close()}

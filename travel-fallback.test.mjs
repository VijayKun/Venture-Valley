import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:1250,height:760}})
 p.setDefaultTimeout(11000)
 await p.route('**/api/world?chunk=*',route=>route.fulfill({status:503,json:{error:'Neighborhood unavailable'}}))
 if(process.argv.includes('--search-only')){
  // Simulate a non-featured listing available only from the search API.
  await p.route('**/api/world',async route=>{
   if(route.request().method()!=='GET')return route.continue()
   const response=await route.fetch()
   return route.fulfill({response,json:{...await response.json(),featured:[]}})
  })
 }
 await p.goto(process.argv[2]||'http://127.0.0.1:8796')
 await p.waitForSelector('.activity')
 await p.keyboard.press('m')
 await p.getByRole('button',{name:'Unicorn District',exact:true}).click()
 await p.getByRole('heading',{name:'Unicorn District',exact:true}).waitFor()
 for(const name of ['Excalidraw','Photopea','Squoosh']){
  await p.getByTitle('Search',{exact:true}).click()
  await p.getByLabel('Search products').fill(name)
  await p.locator('.searchPanel .row').filter({hasText:name}).first().click()
  await p.locator('aside,.notice').filter({hasText:name}).first().waitFor()
  assert.equal(await p.locator('.notice').count(),0,await p.locator('.notice').allTextContents().then(a=>a.join()))
  await p.waitForSelector('.founderName')
  await p.waitForFunction(()=>document.querySelector('aside img.badge')?.naturalWidth>0)
  await p.waitForTimeout(1600)
  assert.ok((await p.locator('aside').innerText()).includes(name))
  await p.screenshot({path:'test-results/fallback-'+name+'.jpg'})
  console.log(name,await p.locator('.founderName').innerText())
 }
}finally{await browser.close()}

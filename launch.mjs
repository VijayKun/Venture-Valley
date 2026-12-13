import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const url=process.argv[2]||'http://127.0.0.1:8791'
const browser=await chromium.launch({channel:'chrome'})
try{
const page=await browser.newPage({viewport:{width:1190,height:755}})
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
for(const [path,title] of [['/refunds','Refund Policy'],['/terms','Terms of Use'],['/privacy','Privacy Policy']]){
 const doc=await page.goto(url+path)
 assert.equal(doc.status(),200)
 assert.equal(await page.locator('h1').innerText(),title)
 assert.equal(await page.locator('a[href="mailto:vjykun@gmail.com"]').count(),1)
}
const res=await page.goto(url)
await page.waitForSelector('.scene canvas')
assert(res.headers()['content-security-policy']?.includes('sha256'))
const get=async q=>page.request.get(url+'/api/world'+q)
const world=await (await get('')).json()
console.log('Products',world.total,'Checkout',world.checkoutMode)
assert(world.pendingMode)
assert.equal((await get('?id=demo-0')).status(),404)
for(let d=0;d<5;d++){
const b=await (await get('?chunk='+d+'-0')).json()
assert(b.products.every(p=>p.status!=='Demo'&&!p.id.startsWith('demo-')))
}
await page.waitForSelector('.activity')
await page.waitForTimeout(3600)
const shot=id=>page.screenshot({path:'test-results/launch-'+id+'.jpg',quality:94})
await shot('plaza')
assert.equal(await page.locator('footer,button[title="Founder dashboard"]').count(),0)
assert.match(await page.locator('.activity').innerText(),/Total visitors/)
assert.match(await page.locator('.activity').innerText(),/Online now/)
assert.equal(await page.locator('.activity b').count(),2)
console.log(await page.locator('.activity').innerText(),await page.evaluate(()=>[performance.getEntriesByType('navigation')[0].loadEventEnd,performance.getEntriesByType('resource').length+1,performance.getEntriesByType('resource').reduce((a,b)=>a+b.transferSize,0)]))
await page.getByTitle('Search').click()
assert(!/Bloomly/.test(await page.locator('article').innerText()))
await page.keyboard.press('Escape')
await page.keyboard.press('m')
await page.locator('section select').first().selectOption('Medium')
await page.getByText('Nightfall').click()
await page.getByRole('button',{name:'Startup Town',exact:true}).click()
await page.waitForTimeout(2500)
await shot('town')
await page.reload()
await page.waitForSelector('.activity',{timeout:15000}).catch(async e=>{console.log(errors, (await page.locator('body').innerText()).slice(0,150));throw e})
await page.waitForSelector('.activity')
await page.keyboard.press('m')
assert.equal(await page.locator('section select').first().inputValue(),'Medium')
await page.getByRole('button',{name:/Spawn Point/}).click()
await page.setViewportSize({width:390,height:844})
await page.waitForTimeout(1200)
await shot('phone')
assert.equal(await page.locator('footer,button[title="Founder dashboard"]').count(),0)
await page.getByTitle('List your building').click()
await page.waitForSelector('form.listing')
await shot('form')
assert.deepEqual(await page.locator('.listingLinks a').evaluateAll(links=>links.map(a=>[a.getAttribute('href'),a.target])),['/privacy','/terms','/refunds','https://x.com/V1jayy'].map(url=>[url,'_blank']))
for(const width of [390,320,1024]){
 await page.setViewportSize({width,height:width===320?620:844})
 await page.waitForTimeout(250)
 const fits=await page.evaluate(()=>{
 const panel=document.querySelector('.listingPanel')
 const box=selector=>panel.querySelector(selector).getBoundingClientRect()
 const links=[...panel.querySelectorAll('.listingLinks a')]
 return links.length===4&&links.every(a=>a.getBoundingClientRect().bottom<=panel.getBoundingClientRect().bottom+1&&a.getBoundingClientRect().top>=box('.checkout button').bottom)&&panel.scrollWidth<=panel.clientWidth+1&&box('.postcard').top>=box('.stepTitle').bottom&&box('.checkout').bottom<=window.innerHeight
 })
 assert.ok(fits,'Listing layout at '+width)
}
console.log('errors',errors)
assert.equal(errors.length,0)
}finally{await browser.close()}

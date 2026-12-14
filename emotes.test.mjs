import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const touch of [false,true]){
  const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1024,height:700},hasTouch:touch})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.clock.setFixedTime(new Date('2026-12-14T12:00:00Z'))
  await p.route('**/api/world',r=>r.request().method()==='POST'&&r.request().postDataJSON()?.action==='activity'?r.fulfill({json:{active:1,visitors:1}}):r.continue())
  await p.goto(process.argv[2])
  await p.waitForSelector('.activity')
  await p.waitForTimeout(4600)
  if(touch)await p.getByTitle('Emotes (G)').tap()
  else await p.keyboard.press('g')
  const buttons=p.locator('.gestures button')
  await buttons.first().waitFor({timeout:5000})
  assert.equal(await buttons.count(),5)
  const rect=await p.locator('.gestures').boundingBox()
  assert.ok(rect.x>=0&&rect.y>=0)
  const shot=name=>p.screenshot({path:'test-results/emote-'+name+'.jpg'})
  await shot(touch?'mobile':'desktop')
  for(let i=0;i<5;i++){
   if(touch){
    if(i)await p.getByTitle('Emotes (G)').tap()
    await buttons.nth(i).tap()
   }else await p.keyboard.press(String(i+1))
   await p.waitForTimeout(760)
   assert.equal(await buttons.count(),0)
   if(!touch||!i)await shot((touch?'phone':'key')+i)
  }
  await p.keyboard.down('w')
  await p.waitForTimeout(400)
  await p.keyboard.up('w')
  await shot('walk')
  await p.keyboard.press('m')
  await p.waitForSelector('.mapPanel')
  assert.equal(await p.locator('.emotes').count(),0)
  assert.deepEqual(errors,[])
  console.log(touch?'Touch passed':'Keyboard passed')
  await p.close()
 }
}finally{await browser.close()}

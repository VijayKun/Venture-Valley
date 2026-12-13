import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
const base=process.argv[2]||'http://127.0.0.1:8801'
try {
 for(const [timezoneId,time,icon,sky] of [
  ['Asia/Kolkata','2:00 PM','sun','101, 198, 249'],
  ['America/Los_Angeles','12:30 AM','moon','20, 36, 73']
 ]){
  const p=await browser.newPage({timezoneId,viewport:{width:1024,height:760}})
  p.setDefaultTimeout(15000)
  await p.clock.setFixedTime(new Date('2026-12-14T08:30:00Z'))
  await p.goto(base)
  const check=async (time,icon,sky)=>{
   await p.locator('header .meta').filter({hasText:time}).waitFor()
   await p.locator('header .lucide-'+icon).waitFor()
   if(sky)await p.waitForFunction(rgb=>document.querySelector('canvas')?.style.background.includes(rgb),sky)
  }
  await check(time,icon,sky)
  console.log(timezoneId,time,icon,'sky OK')
  await p.keyboard.press('m')
  await p.waitForSelector('.mapPanel')
  assert.equal(await p.locator('.mapPanel select,.lighting').count(),0)
  await p.keyboard.press('Escape')
  if(icon==='sun'){
   await p.clock.setFixedTime(new Date('2026-12-14T15:00:00Z'))
   await p.evaluate(()=>window.dispatchEvent(new Event('focus')))
   await check('8:30 PM','moon')
  }
  console.log('Automatic lighting and map passed')
  await p.close()
 }
}finally{await browser.close()}

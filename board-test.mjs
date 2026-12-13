import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:1120,height:750}})
 const url=process.argv[2]||'http://127.0.0.1:8793'
 let requests=0
 p.on('request',r=>{if(r.url().includes('view=leaderboard'))requests++})
 await p.goto(url)
 await p.waitForSelector('.activity')
 await p.waitForTimeout(4200)
 assert.equal(requests,0)
 await p.keyboard.down('a')
 await p.keyboard.down('w')
 await p.waitForSelector('.place',{timeout:5000})
 await p.keyboard.up('a')
 await p.keyboard.up('w')
 assert.match(await p.locator('.place').innerText(),/Leaderboard/)
 await p.keyboard.press('e')
 await p.waitForSelector('.emptyRank,.revenueBoard li',{timeout:8000})
 await p.screenshot({path:'test-results/leaderboard.jpg'})
 assert.equal(requests,1)
 await p.locator('.revenueBoard button').click()
 await p.waitForSelector('.listingLinks')
 console.log('Walk to board, open, single on-demand read and listing shortcut passed')
}finally{await browser.close()}

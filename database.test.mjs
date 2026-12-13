import {Webhook} from 'standardwebhooks'
import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import worker,{publish} from './worker.mjs'
import {randomUUID} from 'node:crypto'
fs.mkdirSync('test-results',{recursive:true})
const folder=fs.mkdtempSync('test-results/database-'),file=folder+'/isolated.db'
let sqlite=new DatabaseSync(file)
const migrate=name=>sqlite.exec(fs.readFileSync('migrations/'+name,'utf8'))
for(const f of fs.readdirSync('migrations').sort())migrate(f)
for(let i=0;i<2;i++)sqlite.exec(fs.readFileSync('test-demos.sql','utf8'))
const db={
 prepare(sql){
 const st=sqlite.prepare(sql)
 let args=[]
 return {bind(...v){args=v;return this},first(){return st.get(...args)},all(){return {results:st.all(...args)}},run(){return st.run(...args)}}
 },
 async batch(list){
 sqlite.exec('BEGIN')
 try{const res=list.map(s=>s.all());sqlite.exec('COMMIT');return res}
 catch(e){sqlite.exec('ROLLBACK');throw e}
 }
}
const origin='http://localhost',endpoint=origin+'/api/world'
let cookie=''
async function post(action,args={},cookieOverride=cookie){
 const res=await worker.fetch(new Request(endpoint,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','Content-Length':'1024',cookie:cookieOverride},body:JSON.stringify({action,...args})}),{DB:db})
 if(res.headers.has('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0]
 return [res.status,await res.json()]
}
const sample=(id=randomUUID())=>({id,name:'Test '+id.slice(0,5),description:'Test',url:'https://example.org/'+id,category:'Design',date:'2026-02-02',founder:'Fern',mrr:13000,visitors:9000000})
const p=sample(),id=p.id
const forged={...p,status:'Verified',assigned:8,users:1e12,mrr:1e12,metrics:{users:{status:'Verified',value:1e12}}}
assert.equal((await post('preview',{product:forged}))[1].eligible,1)
assert.equal((await post('preview',{product:{...forged,mrr:0}}))[1].eligible,0)
assert.equal((await post('preview',{product:{...forged,mrr:100}}))[1].eligible,1)
const save=await post('submit',{product:forged,paid:true})
assert.equal(save[0],202,json(save))
function json(x){return JSON.stringify(x)}
assert.equal(save[1].eligible,1)
sqlite.close();sqlite=new DatabaseSync(file)
assert.equal((await post('retrieve',{id}))[1].product.name,p.name)
assert.equal((await post('retrieve',{id},''))[0],403)
assert.equal((await post('update',{product:p},''))[0],403)
assert.equal((await post('submit',{product:{...p,id:randomUUID()}}))[0],409)
assert.equal((await post('approve',{id}))[0],403)
await assert.rejects(publish(db,id),/Verified payment/)
assert.equal(db.prepare('SELECT total FROM world_state').first().total,30)
function paid(id){
 db.prepare("INSERT INTO payment_webhook_events(provider_event_id,event_type,processing_status) VALUES(?,'payment.succeeded','verified')").bind(id).run()
 db.prepare("INSERT INTO payments(id,product_id,user_id,provider_payment_id,amount_minor_units,currency,payment_status,event_id,paid_at) SELECT id,id,owner,id,1900,'USD','paid',id,CURRENT_TIMESTAMP FROM listing WHERE id=?").bind(id).run()
}
paid(id)
assert.throws(()=>paid(id),/UNIQUE/)
const a=await publish(db,id)
assert.equal(a.assigned,1)
await assert.rejects(publish(db,id))
assert.equal((await post('update',{product:{...p,founder:'Edited',mrr:1050000,pitch:'Edited pitch'}}))[0],202)
const b=await publish(db,id,true)
assert.equal(b.assigned,1)
assert.equal(b.affected.length,1)
assert.equal(db.prepare("SELECT founder FROM visible WHERE id=?").bind(id).first().founder,'Edited')
assert.match(db.prepare('SELECT dialogue_json FROM founder_npcs WHERE id=?').bind(id).first().dialogue_json,/Edited pitch/)
const ranking=async()=> (await worker.fetch(new Request(endpoint+'?view=leaderboard'),{DB:db})).json()
assert.deepEqual(await ranking(),[])
sqlite.prepare("UPDATE product_metrics SET verification_status='Verified' WHERE product_id=?").run(id)
assert.deepEqual(await ranking(),[])
sqlite.prepare("UPDATE product_metrics SET verification_source='stripe' WHERE product_id=?").run(id)
assert.deepEqual(await ranking(),[{id,name:p.name,mrr:1050000}])
sqlite.prepare("UPDATE product_metrics SET verification_status='Self-reported',verification_source='manual' WHERE product_id=?").run(id)
assert.equal((await post('backup',{},''))[0],403)
const oldCookie=cookie
const oldBackup=(await post('backup'))[1].code
const backup=(await post('backup'))[1].code
assert.equal((await post('restore',{code:oldBackup},''))[0],403)
assert.equal((await post('restore',{code:backup},''))[0],200)
assert.equal((await post('restore',{code:backup},''))[0],403)
assert.equal((await post('retrieve',{id},oldCookie))[0],403)
assert.equal((await post('retrieve',{id}))[0],200)
const expired=(await post('backup'))[1].code
sqlite.exec('UPDATE users SET recovery_until=1')
assert.equal((await post('restore',{code:expired},''))[0],403)
console.log('Dashboard isolation, recovery replacement, replay, expiration and old session revocation passed')
const adminKey=randomUUID()
async function admin(action,args={},key=adminKey){
 const r=await worker.fetch(new Request(endpoint,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','Content-Length':'1024',Authorization:'Bearer '+key},body:JSON.stringify({action,...args})}),{DB:db,VV_ADMIN_KEY:adminKey})
 return [r.status,await r.json()]
}
for(const action of ['adminList','adminPayments','review','hide','unhide','upgrade','decline'])assert.equal((await admin(action,{id},'bad'))[0],403)
const browser=randomUUID()
assert.equal((await post('activity',{browser}))[1].visitors,1)
assert.equal((await post('activity',{browser}))[1].visitors,1)
const overview=(await admin('adminList'))[1]
assert.equal(overview.stats.active,1)
assert.equal(overview.traffic[0].sessions,1)
assert.equal(overview.stats.gross,1900)
assert.equal(overview.stats.visitors,1)
sqlite.exec('DELETE FROM browser_activity')
assert.equal((await post('activity',{browser}))[1].visitors,1)
assert.equal((await post('activity',{browser:randomUUID()}))[1].visitors,2)
assert.equal(overview.items[0].id,id)
assert.equal((await admin('adminPayments',{query:id}))[1].items[0].payment,'paid')
assert.equal((await admin('hide',{id}))[0],200)
assert.equal((await admin('unhide',{id}))[0],200)
assert.equal((await post('update',{product:{...p,description:'Proposal'}}))[0],202)
const info=(await admin('review',{id}))[1]
assert.equal((await admin('decline',{id,version:'wrong'}))[0],409)
assert.equal((await admin('decline',{id,version:info.version}))[0],200)
console.log('Admin authorization, session deduplication, payment lookup, hide, restore and versioned changes passed')
const add=async()=>{
 const p={...sample(),mrr:1}
 sqlite.exec('DELETE FROM submission_limits')
 assert.equal((await post('submit',{product:p}))[0],202)
 paid(p.id);return p.id
}
const pair=[await add(),await add()]
const allocated=await Promise.all(pair.map(id=>publish(db,id)))
assert.notEqual(allocated[0].plot,allocated[1].plot)
for(let i=0;i<12;i++)await publish(db,await add())
assert.equal(db.prepare("SELECT count(*) n FROM visible WHERE chunk='0-1'").first().n,1)
assert.equal((await (await worker.fetch(new Request(endpoint+'?chunk=0-1'),{DB:db})).json()).products.length,1)
assert.equal(sqlite.prepare('PRAGMA foreign_key_check').all().length,0)
const order=sample()
assert.equal((await post('submit',{product:order}))[0],202)
assert.equal((await post('checkout',{id:order.id}))[0],503)
const env={DB:db,DODO_MODE:'test',DODO_WEBHOOK_SECRET:'whsec_'+Buffer.from(randomUUID()).toString('base64'),DODO_API_KEY:'isolated',DODO_PRODUCT_ID:'pdt_qa'}
const originalFetch=globalThis.fetch
let metadata,amount=1800,refunds=[]
try{
globalThis.fetch=async(url,init)=>{
 assert.ok(url.startsWith('https://test.dodopayments.com/'))
 if(url.endsWith('/checkouts')){
 const body=JSON.parse(init.body)
 metadata=body.metadata
 assert.equal(body.product_cart[0].product_id,env.DODO_PRODUCT_ID)
 return Response.json({checkout_url:'https://test.checkout.dodopayments.com/test',session_id:'cks_test'})
 }
 return Response.json({payment_id:'pay_test',checkout_session_id:'cks_test',metadata,status:'succeeded',currency:'USD',total_amount:amount,product_cart:[{product_id:env.DODO_PRODUCT_ID,quantity:1}],refunds})
}
const create=()=>worker.fetch(new Request(endpoint,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','Content-Length':'120',cookie},body:JSON.stringify({action:'checkout',id:order.id})}),env)
assert.equal((await create()).status,200)
assert.equal((await create()).status,200)
assert.equal((await post('update',{product:order}))[0],409)
const event=async(type,id,bad=false)=>{
 const payload=JSON.stringify({type,data:{payment_id:'pay_test'}}),now=new Date()
 const signature=new Webhook(env.DODO_WEBHOOK_SECRET).sign(id,now,payload)
 return worker.fetch(new Request(origin+'/api/dodo/webhook',{method:'POST',headers:{'content-length':String(payload.length),'webhook-id':id,'webhook-timestamp':String(Math.floor(now.getTime()/1000)),'webhook-signature':bad?'invalid':signature},body:payload}),env)
}
assert.equal((await event('payment.succeeded','evt_paid',true)).status,401)
assert.equal((await event('payment.succeeded','evt_paid')).status,409)
amount=1900
assert.equal((await event('payment.succeeded','evt_paid')).status,200)
assert.equal((await event('payment.succeeded','evt_paid')).status,200)
assert.equal(db.prepare("SELECT count(*) n FROM visible WHERE id=?").bind(order.id).first().n,1)
assert.equal(db.prepare("SELECT count(*) n FROM founder_npcs WHERE product_id=?").bind(order.id).first().n,1)
refunds=[{status:'succeeded'}]
assert.equal((await event('refund.succeeded','evt_refund')).status,200)
assert.equal(db.prepare("SELECT count(*) n FROM visible WHERE id=?").bind(order.id).first().n,0)
console.log('Mock hosted checkout, signature validation, amount, duplicate event, auto publication and refund passed')
}finally{globalThis.fetch=originalFetch}
console.log('Persistence, authorization, payment guards, updates, concurrent plots and expansion passed')
for(const n of [100,1000,10000]){
 sqlite.exec('BEGIN')
 const initial=sqlite.prepare('SELECT count(*) n FROM products').get().n
 const addProduct=sqlite.prepare("INSERT INTO products(id,founder_id,name,slug,canonical,website_url,status,configuration_json) VALUES(?,'demo-0',?,?,?,?,'demo','{}')")
 const addMetric=sqlite.prepare("INSERT INTO product_metrics(product_id) VALUES(?)")
 const addTerm=sqlite.prepare("INSERT INTO search_terms VALUES(?,?)")
 const addChunk=sqlite.prepare("INSERT OR IGNORE INTO world_chunks(id,district_id,seq) VALUES(?,1,?)")
 const addPlot=sqlite.prepare("INSERT INTO world_plots(id,district_id,chunk_id,slot,position_x,position_z,plot_width,plot_depth,supported_tier) VALUES(?,1,?,?,?,999,7.6,7.6,3)")
 const addBuilding=sqlite.prepare("INSERT INTO product_buildings(id,product_id,plot_id,building_template_id,building_tier_id) VALUES(?,?,?,'property-3-1',2)")
 for(let i=initial;i<n;i++){
 const key='test'+i,name='Company'+i,seq=1+Math.floor(i/20)
 addProduct.run(key,name,key,key,'https://example.com/'+i)
 addMetric.run(key);addTerm.run(name,key);addChunk.run('1-'+seq,seq)
 addPlot.run(key,'1-'+seq,i%20,i*10);addBuilding.run(key,key,key)
 }
 sqlite.exec('COMMIT')
 for(const [label,sql] of Object.entries({lookup:"SELECT * FROM visible WHERE id='test80'",chunk:"SELECT * FROM listing WHERE +state IN ('demo','published') AND id IN (SELECT b.product_id FROM world_plots w CROSS JOIN product_buildings b ON b.plot_id=w.id WHERE w.chunk_id='1-5') ORDER BY slot",search:"SELECT * FROM listing WHERE +state IN ('demo','published') AND id IN (SELECT DISTINCT product_id FROM search_terms WHERE term LIKE 'Company8%') ORDER BY name COLLATE NOCASE,id LIMIT 25"})){
 const query=sqlite.prepare(sql),times=[]
 for(let k=0;k<75;k++){const start=performance.now();assert.ok(query.all().length);times.push(performance.now()-start)}
 times.sort((a,b)=>a-b)
 console.log(n,label,times[37].toFixed(3),times[71].toFixed(3))
 }
}
sqlite.close()

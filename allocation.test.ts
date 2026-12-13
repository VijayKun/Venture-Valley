import {demo} from './fixtures'
import {randomUUID} from 'node:crypto'
import {strict as assert} from 'node:assert'
import {Pool} from 'pg'
import {transaction,publish,makeChunk} from './app/api/world/store'
import {limits,tier,center,site,plot} from './app/data'
import {library,classify,metricsFor} from './app/registry'
import {neighbors} from './app/stream'
import fs from 'node:fs'
async function run(){
for(const [mrr,users,expected] of [[50,40,0],[800,300,2],[0,25000,0],[120000,8000,7],[1000000,0,8]])assert.equal(tier({mrr,users}),expected)
const metrics=metricsFor({visitors:10000000,registered:2000000})
assert.equal(classify(metrics).neutral,true)
metrics.users={...metrics.users,value:10000000,status:'Estimated'}
assert.equal(classify(metrics).eligible,0)
for(const m of library)assert.ok(fs.existsSync('public'+m.asset))
const mixed=metricsFor({mrr:500,users:1e12})
assert.equal(classify(mixed).eligible,1)
mixed.mrr.status='Verified'
assert.equal(classify(mixed).eligible,2)
mixed.users.status='Verified'
assert.equal(classify(mixed).eligible,2)
mixed.mrr.value=1000000
assert.equal(classify(mixed).eligible,8)
assert.equal(classify(metricsFor({mrr:99,users:99})).eligible,0)
const seen=new Set<string>()
for(let d=0;d<5;d++)for(let n=0;n<1000;n++){
 const [x,z]=center(d,n),keys=neighbors(x,z,[999,999,999,999,999])
 assert(keys.length<=9&&keys.includes(d+'-'+n))
 for(let i=0;i<20;i++){const a=site(d,i,n),key=a.x+','+a.z;assert(!seen.has(key));seen.add(key)}
}
console.log('Tier and layout tests passed for',seen.size,'plot coordinates')
if(!process.env.VALLEY_LOCAL_URL)return
const url=process.env.VALLEY_LOCAL_URL
assert.equal(new URL(url).hostname,'127.0.0.1')
const name='test_'+randomUUID().replaceAll('-','')
const admin=new Pool({connectionString:url}),db=new Pool({connectionString:url,options:'-c search_path='+name,max:8})
await admin.query('create schema '+name)
try{
await db.query(fs.readFileSync('schema.sql','utf8'))
for(const table of ['districts','building_tiers','building_models'])await db.query('insert into '+table+' select * from public.'+table)
const owners=Array.from({length:22},()=>randomUUID())
const items=owners.map(id=>({...demo[0],id,url:'https://example.org/'+id,users:0,mrr:0}))
const results=await Promise.all(items.map((p,i)=>transaction(tx=>publish(tx,p,owners[i]),db)))
assert.equal(new Set(results.map(r=>r.product.plotId)).size,22)
assert.equal((await db.query('select * from chunks')).rowCount,2)
await assert.rejects(transaction(tx=>publish(tx,items[0],owners[1]),db))
await assert.rejects(transaction(tx=>publish(tx,{...items[0],id:randomUUID()},owners[0]),db))
const changed=await transaction(tx=>publish(tx,{...items[0],users:1500000},owners[0]),db)
assert.equal(changed.product.assigned,results[0].product.assigned)
assert.equal(changed.affected.length,1)
assert.equal((await db.query('select count(*)::int n from product_buildings')).rows[0].n,22)
console.log('Concurrent allocation, expansion, ownership, duplicate protection and user-count isolation passed')
}finally{await db.end();await admin.query('drop schema '+name+' cascade');await admin.end()}
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
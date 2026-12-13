import {demo} from './fixtures'
import fs from 'node:fs'
import {Pool} from 'pg'
import {transaction,makeChunk,publish,rebuild} from './app/api/world/store'
import {library} from './app/registry'
import {districts,limits,userLimits,styles,center,chunkKey} from './app/data'
const client=new Pool({connectionString:process.env.VALLEY_LOCAL_URL||process.env.DATABASE_URL_UNPOOLED,connectionTimeoutMillis:9000})
transaction(async db=>{
 await db.query(fs.readFileSync("schema.sql","utf8"))
 for(const [d,name] of districts.entries()){
 await db.query('insert into districts values($1,$2,$3) on conflict do nothing',[d,name,{origin:center(d,0),size:68,capacity:20}])
 await makeChunkLater(d)
 }
 async function makeChunkLater(d:number){for(let t=d*2;t<Math.min(9,d*2+2);t++)await db.query("insert into building_tiers values($1,$2,$3,$4,$5) on conflict do nothing",[t,styles[t],d,limits[t],userLimits[t]])}
 for(const m of library)await db.query('insert into building_models values($1,$2,$3,$4) on conflict(id) do update set config=excluded.config',[m.id,m.t,m.asset,m])
 for(let i=0;i<5;i++)await makeChunk(db,i,0)
 if(!(await db.query("select 1 from products limit 1")).rowCount){
 for(const p of demo)await publish(db,p,'demo',true)
 await rebuild(db,districts.map((_,i)=>chunkKey(i,0)),demo.length)
 }
 console.log((await db.query('select district,seq,jsonb_array_length(manifest) as listings from chunks')).rows)
},client).catch(e=>{console.error(e.code,e.message);process.exitCode=1}).finally(()=>client.end())
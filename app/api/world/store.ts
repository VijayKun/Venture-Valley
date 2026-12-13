import {Pool,PoolClient} from 'pg'
import {Product,variant,site,chunkKey,modelKey,districts,styles,limits,userLimits,center,region} from '../../data'
import {classify,metricsFor,library,metricKeys} from '../../registry'
import {createHash} from 'node:crypto'
export type DB=Pick<PoolClient,'query'>
export const hash=(v:string)=>createHash('sha256').update(v).digest('hex')
export class Problem extends Error{constructor(message:string,public code=400){super(message)}}
const globalDB=globalThis as typeof globalThis &{valleyPool?:Pool}
export function pool(){
 return globalDB.valleyPool??=new Pool({connectionString:process.env.VALLEY_LOCAL_URL||process.env.DATABASE_URL,max:5,connectionTimeoutMillis:8000})
}
export async function transaction<T>(task:(db:DB)=>Promise<T>,source=pool()){
 const db=await source.connect()
 try{await db.query('begin');const result=await task(db);await db.query('commit');return result}
 catch(e){await db.query('rollback');throw e}
 finally{db.release()}
}
export async function makeChunk(db:DB,d:number,n:number){
 const id=chunkKey(d,n)
 await db.query('insert into chunks(id,district,seq) values ($1,$2,$3) on conflict do nothing',[id,d,n])
 const rows=Array.from({length:20},(_,slot)=>({slot,coords:site(d,slot,n)}))
 await db.query("insert into world_plots select $1||':'||slot,$1,slot,coords,7.6,7.6,$2,true from jsonb_to_recordset($3) as q(slot int,coords jsonb) on conflict(id) do nothing",[id,Math.min(8,d*2+1),JSON.stringify(rows)])
}
export async function thresholds(db:DB){
 const {rows}=await db.query('select usd,mau from building_tiers order by id')
 return {usd:rows.map(v=>Number(v.usd)),mau:rows.map(v=>Number(v.mau))}
}
export async function rebuild(db:DB,keys:string[],delta=0){
 const {revision}= (await db.query('update world_state set revision=revision+1,total=total+$1 where id=1 returning revision',[delta])).rows[0]
 for(const key of new Set(keys.filter(Boolean))){
 await db.query("update chunks set version=$2,manifest=coalesce((select jsonb_agg(p.listing order by w.slot) from world_plots w join product_buildings b on w.id=b.plot join products p on p.id=b.product_id where w.chunk=$1 and p.status='published'),'[]'::jsonb) where id=$1",[key,revision])
 await db.query('insert into chunk_events values ($1,$2)',[revision,key])
 }
 return revision
}
export async function publish(db:DB,input:Product,owner:string,seed=false){
 const id=input.id!
 await db.query("select pg_advisory_xact_lock(hashtext($1))",[id])
 const previous=(await db.query('select p.listing,p.status,f.owner_hash,b.pending from products p join founders f on f.id=p.founder_id join product_buildings b on b.product_id=p.id where p.id=$1 for update of p',[id])).rows[0]
 if(previous&&(previous.owner_hash!==owner||previous.status!=='published'))throw new Problem('Only the owner can edit this listing.',403)
 const old:Product|undefined=previous?.listing
 const {usd,mau}=await thresholds(db),metrics=metricsFor(input)
 const result=classify(metrics,usd,mau),desired=result.eligible
 let t=desired,pending=null
 if(old&&desired!==old.assigned){
 const delay=desired>old.assigned!?Number(process.env.UPGRADE_HOURS||0):Number(process.env.DOWNGRADE_HOURS||168)
 const since=previous.pending?.tier===desired?previous.pending.since:Date.now()
 if(Date.now()-since<delay*3600000){pending={tier:desired,since};t=old.assigned!}
 if(Math.abs(desired-old.assigned!)>=4)await db.query("insert into moderation(product_id,reason) values ($1,$2)",[id,"Large tier change "+old.assigned+" to "+desired])
 }
 const d=Math.floor(t/2)
 let v=input.variant??old?.variant??variant(input),model=library[t*6+v]
 await db.query('select pg_advisory_xact_lock(82391,$1)',[d])
 let plot
 if(old&&region(old)===d)plot=(await db.query('select * from world_plots where id=$1',[old.plotId])).rows[0]
 else{
 const free=async()=> (await db.query("select w.* from chunks c join world_plots w on w.chunk=c.id where c.district=$1 and w.max_tier>=$2 and w.width>=$3 and w.depth>=$3 and w.road and not exists(select 1 from product_buildings b where b.plot=w.id) order by c.seq,w.slot limit 1 for update of w skip locked",[d,t,model.width])).rows[0]
 plot=await free()
 if(!plot){
 const n=(await db.query('select coalesce(max(seq),-1)+1 as n from chunks where district=$1',[d])).rows[0].n
 await makeChunk(db,d,n);plot=await free()
 }
 }
 if(!plot)throw new Problem("No compatible plot available.",409)
 if(!old&&!seed&&input.variant==null){
 const nearby=await db.query("select b.customization->>'variant' as style from world_plots w join product_buildings b on b.plot=w.id where w.chunk=$1 order by (power((w.coords->>'x')::numeric-$2,2)+power((w.coords->>'z')::numeric-$3,2)) limit 4",[plot.chunk,plot.coords.x,plot.coords.z])
 const taken=new Set(nearby.rows.map(row=>Number(row.style)))
 while(taken.has(v))v=(v+1)%6
 model=library[t*6+v]
 }
 const p:Product={...input,variant:v,assigned:t,modelId:model.id,slot:plot.slot,plotId:plot.id,chunk:plot.chunk,location:plot.coords,visits:0,metrics,status:seed?'Demo':result.neutral?'Undisclosed':'Self-reported'}
 const url=new URL(p.url),canonical=seed?id:url.hostname.toLowerCase().replace(/^www[.]/,'')+url.pathname.replace(/[/]+$/,'')
 const {founder,face,skin,hair,cut,accessory,shirt,outfit,social,intro}=p
 await db.query('insert into founders values ($1,$2,$3) on conflict(id) do update set profile=excluded.profile',[id,owner,{founder,face,skin,hair,cut,accessory,shirt,outfit,social,intro}])
 await db.query("insert into products(id,founder_id,canonical,listing,status) values ($1,$1,$2,$3,'published') on conflict(id) do update set listing=excluded.listing,canonical=excluded.canonical,updated=now()",[id,canonical,p])
 await db.query('insert into product_metrics select $1,key,value from jsonb_each($2) on conflict(product_id,metric) do update set record=excluded.record',[id,metrics])
 await db.query('insert into product_buildings values($1,$2,$3,$4,$5,$6) on conflict(product_id) do update set plot=excluded.plot,model=excluded.model,tier=excluded.tier,customization=excluded.customization,pending=excluded.pending',[id,plot.id,model.id,t,{primary:p.primary,secondary:p.secondary,variant:v},pending])
 if(!old||t!==old.assigned)await db.query("insert into building_upgrade_history(product_id,previous_tier,new_tier,previous_plot,new_plot,reason) values($1,$2,$3,$4,$5,$6)",[id,old?.assigned,t,old?.plotId,plot.id,old?'Metric reclassification':'Initial listing'])
 const affected=[...new Set([old?.chunk,p.chunk].filter(Boolean))] as string[]
 if(!seed)await rebuild(db,affected,old?0:1)
 if(old?.face&&old.face!==p.face)await db.query("delete from assets where id=$1 and not exists(select 1 from founders where profile->>'face'=$2)",[old.face.split('=').pop(),old.face])
 return {product:p,affected,pending,previous:old?.assigned}
}

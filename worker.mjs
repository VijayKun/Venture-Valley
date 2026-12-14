import {websiteMetadata,publicPage} from './website.mjs'
import {mode,checkout,webhook} from './payments.mjs'
import {form} from './app/listing.ts'
import {center,site,variant,limits,modelKey} from './app/data.ts'
import {classify,metricsFor} from './app/registry.ts'

class Fault extends Error{constructor(status,message){super(message);this.status=status}}
function check(value,status,message){if(!value)throw new Fault(status,message)}
const statement=(db,sql,...args)=>db.prepare(sql).bind(...args)
const one=(db,sql,...args)=>statement(db,sql,...args).first()
const rows=async(db,sql,...args)=>(await statement(db,sql,...args).all()).results
const json=JSON.stringify
const privateResponse=(value,status=200,headers={})=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store',...headers}})
const select=(p,keys)=>Object.fromEntries(keys.filter(k=>p[k]!=null).map(k=>[k,p[k]]))
const appearance=['cut','skin','hair','shirt','outfit','accessory']
const dialogue=['intro','pitch','explanation','audience','faq']
function product(row){
 const p={...select(row,['id','name','url','description','details','category','date','founder','intro','social','status','mrr','users','visitors','growth','registered','modelId','assigned','slot','plotId','chunk']),...JSON.parse(row.config),visits:0}
 // Persist ownership by plot ID and project every manifest onto the current streets.
 if(row.chunk)p.location=site(Number(row.chunk.split('-')[0]),row.slot,Number(row.chunk.split('-')[1]))
 p.metrics=metricsFor(p,p.date+'T00:00:00Z')
 return p
}
const validID=id=>typeof id==='string'&&/^(?:demo-\d{1,2}|[a-f0-9-]{36})$/.test(id)
function validated(raw){
 const parsed=form.safeParse(raw)
 check(parsed.success,400,'Please check your listing details.')
 const p=parsed.data
 for(const field of ['url','social','favicon','previewImage']){
 if(!p[field])continue
 let u
 try{u=new URL(p[field])}catch{throw new Fault(400,'Invalid website')}
 check(['http:','https:'].includes(u.protocol)&&!u.username&&!u.password&&!u.port&&/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(u.hostname)&&!/(^|\.)(localhost|internal|local|lan)$/i.test(u.hostname),400,'Use a public website URL.')
 p[field]=u.href
 }
 check(!p.face&&!p.logo,422,'Image storage is unavailable. Save a device draft or remove images before submitting.')
 delete p.face;delete p.logo
 return p
}
function changes(db,p,owner,previous){
 const q=(sql,...args)=>statement(db,sql,...args)
 const {id,name,url,description,category,date,founder}=p,u=new URL(url)
 const canonical=u.hostname.replace(/^www\./,'')+u.pathname.replace(/\/+$/,'')
 const config=json(select(p,[...appearance,...dialogue,'variant','primary','secondary','previewImage','favicon']))
 const fields=[name,url,canonical,description,p.details||'',category,date,config]
 const result=previous?[
 q("INSERT INTO publication_guard VALUES(EXISTS(SELECT 1 FROM listing WHERE id=? AND owner=? AND revision=? AND state=?))",id,owner,previous.revision,previous.state),
 q("UPDATE founders SET founder_name=?,biography=?,social_links=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",founder,p.intro||'',p.social||'',id),
 q("UPDATE products SET name=?,website_url=?,canonical=?,short_description=?,full_description=?,category=?,launch_date=?,configuration_json=?,revision=revision+1,updated_at=CURRENT_TIMESTAMP WHERE id=?",...fields,id)
 ]:[
 q("INSERT INTO users(id) VALUES(?) ON CONFLICT(id) DO NOTHING",owner),
 q("INSERT INTO founders(id,user_id,founder_name,biography,social_links) VALUES(?,?,?,?,?)",id,owner,founder,p.intro||'',p.social||''),
 q("INSERT INTO products(id,founder_id,slug,name,website_url,canonical,short_description,full_description,category,launch_date,configuration_json,status) VALUES(?,?,?,?,?,?,?,?,?,?,?,'pending')",id,id,id,...fields)
 ]
 result.push(q("INSERT INTO product_metrics(product_id,monthly_recurring_revenue,monthly_active_users,monthly_visitors,registered,growth,verification_status,verification_source) VALUES(?,?,?,?,?,?,?,'manual') ON CONFLICT(product_id) DO UPDATE SET monthly_recurring_revenue=excluded.monthly_recurring_revenue,monthly_active_users=excluded.monthly_active_users,monthly_visitors=excluded.monthly_visitors,registered=excluded.registered,growth=excluded.growth,verification_status=excluded.verification_status,verification_source=excluded.verification_source,recorded_at=CURRENT_TIMESTAMP",id,p.mrr??null,p.users??null,p.visitors??null,p.registered??null,p.growth??null,p.mrr==null&&p.users==null?'Undisclosed':'Self-reported'))
 return result
}
const freeSQL="SELECT w.* FROM world_plots w WHERE w.district_id=? AND w.status='available' AND w.supported_tier>=? AND NOT EXISTS(SELECT 1 FROM product_buildings b WHERE b.plot_id=w.id) ORDER BY CAST(substr(w.chunk_id,3) AS INTEGER),w.slot LIMIT 1"
function expansion(db,d,n){
 const chunk=d+'-'+n,[x,z]=center(d,n)
 const plots=Array.from({length:20},(_,i)=>{const a=site(d,i,n);return [i,a.x,a.z,a.yaw]})
 return [
 statement(db,"INSERT INTO world_chunks(id,district_id,seq,chunk_x,chunk_z,manifest_key) VALUES(?,?,?,?,?,?)",chunk,d,n,x,z,chunk+'.json'),
 statement(db,"INSERT INTO world_plots(id,district_id,chunk_id,slot,position_x,position_z,rotation,plot_width,plot_depth,supported_tier) SELECT ?||':'||key,?,?,key,json_extract(value,'$[1]'),json_extract(value,'$[2]'),json_extract(value,'$[3]'),7.6,7.6,? FROM json_each(?)",chunk,d,chunk,Math.min(8,d*2+1),json(plots))]
}
const invalidate=(db,key)=>statement(db,"UPDATE world_chunks SET manifest_version=manifest_version+1,updated_at=CURRENT_TIMESTAMP WHERE id=?",key)
// A verified webhook invokes allocation. The SQL payment trigger also applies to administrative retries.
export async function publish(db,id,upgrade=false,attempt=0,expectedVersion=null){
 const old=await one(db,'SELECT * FROM listing WHERE id=?',id)
 check(old&&old.state===(upgrade?'published':'pending'),409,'Listing is not eligible')
 const proposal=upgrade?await one(db,'SELECT details FROM proposals WHERE product_id=?',id):null
 check(!upgrade||proposal,409,'No pending change')
 if(expectedVersion)check(proposal&&await hash(proposal.details)===expectedVersion,409,'Refresh and review the latest changes')
 const p=proposal?validated(JSON.parse(proposal.details)):product(old)
 const t=classify(metricsFor({...p,status:'Self-reported'})).eligible,d=Math.floor(t/2)
 const q=(sql,...a)=>statement(db,sql,...a)
 const batch=[q("INSERT INTO publication_guard VALUES(EXISTS(SELECT 1 FROM products WHERE id=? AND revision=? AND status=?))",id,old.revision,old.state)]
 if(proposal){
 batch.push(q('INSERT INTO publication_guard VALUES(EXISTS(SELECT 1 FROM proposals WHERE product_id=? AND details=?))',id,proposal.details),...changes(db,p,old.owner,old),q('DELETE FROM proposals WHERE product_id=?',id))
 }
 batch.push(q("UPDATE products SET status='published',published_at=coalesce(published_at,CURRENT_TIMESTAMP),updated_at=CURRENT_TIMESTAMP,revision=revision+1 WHERE id=?",id))
 let plot=old.chunk&&Math.floor(old.assigned/2)===d?await one(db,'SELECT * FROM world_plots WHERE id=?',old.plotId):await one(db,freeSQL,d,t)
 if(!plot){
 const {n}=await one(db,'SELECT max(seq)+1 n FROM world_chunks WHERE district_id=?',d)
 const chunk=d+'-'+n,loc=site(d,0,n)
 batch.push(...expansion(db,d,n))
 plot={id:chunk+':0',chunk_id:chunk,position_x:loc.x,position_z:loc.z}
 }
 let v=variant(p)
 if(p.variant==null){
 const neighbors=await rows(db,"SELECT json_extract(b.customization_json,'$.variant') v FROM world_plots w JOIN product_buildings b ON b.plot_id=w.id WHERE w.chunk_id=? ORDER BY abs(w.position_x-?)+abs(w.position_z-?) LIMIT 4",plot.chunk_id,plot.position_x,plot.position_z)
 while(neighbors.some(x=>x.v===v))v=(v+1)%6
 }
 if(upgrade)batch.push(q('DELETE FROM founder_npcs WHERE product_id=?',id),q('DELETE FROM product_buildings WHERE product_id=?',id),q('DELETE FROM search_terms WHERE product_id=?',id))
 batch.push(q("UPDATE products SET configuration_json=json_set(configuration_json,'$.variant',?) WHERE id=?",v,id),
 q('INSERT INTO product_buildings(id,product_id,plot_id,building_template_id,building_tier_id,appearance_seed,customization_json) VALUES(?,?,?,?,?,?,?)',id,id,plot.id,modelKey(t,v),t,id,json({variant:v,primary:p.primary,secondary:p.secondary})),
 q("INSERT INTO founder_npcs(id,founder_id,product_id,building_id,character_template,dialogue_json,appearance_json) VALUES(?,?,?,?,'scout',?,?)",id,id,id,id,json(select(p,dialogue)),json(select(p,appearance))),
 q("INSERT INTO building_upgrade_history(product_id,previous_tier,new_tier,previous_plot_id,new_plot_id,upgrade_reason) VALUES(?,?,?,?,?,?)",id,old.assigned,t,old.plotId,plot.id,upgrade?'Approved change':'Initial publication'),
 q('UPDATE world_state SET revision=revision+1,total=total+? WHERE id=1',upgrade?0:1))
 for(const term of [p.name,p.founder,p.category])batch.push(q('INSERT OR IGNORE INTO search_terms VALUES(?,?)',term,id))
 const affected=[...new Set([old.chunk,plot.chunk_id].filter(Boolean))]
 for(const key of affected)batch.push(invalidate(db,key))
 try{await db.batch(batch)}catch(e){
 if(/review required/.test(e.message))throw new Fault(409,'Review required')
 if(/unpaid/.test(e.message))throw new Fault(402,'Verified payment required')
 if(attempt<3&&/UNIQUE constraint failed: (product_buildings.plot_id|world_chunks)/.test(e.message))return publish(db,id,upgrade,attempt+1,expectedVersion)
 throw e
 }
 return {id,affected,plot:plot.id,assigned:t}
}

const publicHeaders={'Cache-Control':'public,max-age=20,must-revalidate','X-Content-Type-Options':'nosniff'}
// Editorial placements yield to real buildings without claiming a plot or creating a sales record.
const picks=[
 ['excalidraw','Excalidraw','https://excalidraw.com/',0,4,1,'#7463bd','Mira','Sketch ideas and diagrams on a shared whiteboard.','Choose a shape or pen, draw on the canvas and invite a collaborator or export an image.'],
 ['squoosh','Squoosh','https://squoosh.app/',1,2,3,'#d7526c','Robin','Compress images and compare the results in your browser.','Drop in an image, choose a format and adjust quality. Compare both sides before downloading.'],
 ['photopea','Photopea','https://www.photopea.com/',2,4,0,'#167e72','Sage','Edit photos and layered designs in your browser.','Open an image, use the layers and selection tools, then export your work.']
].map(([slug,name,url,d,slot,variant,primary,founder,description,explanation])=>({
 id:'pick-'+slug,logo:'/brands/'+slug+'.png',name,url,chunk:d+'-0',slot,variant,primary,founder,description,explanation,
 category:'Design',date:'2026-12-14',status:'Editorial pick',visits:0,assigned:2*d,shirt:primary,
 modelId:modelKey(2*d,variant)
}))
async function editorial(db){
 const blocked=await rows(db,`SELECT plot_id key FROM product_buildings WHERE plot_id IN (?,?,?)
 UNION ALL SELECT canonical key FROM products WHERE canonical IN (?,?,?) AND status='published'`,
 ...picks.map(p=>p.chunk+':'+p.slot),...picks.map(p=>new URL(p.url).hostname.replace(/^www\./,'')))
 const used=new Set(blocked.map(r=>r.key))
 return picks.filter(p=>!used.has(p.chunk+':'+p.slot)&&!used.has(new URL(p.url).hostname.replace(/^www\./,'')))
}
async function read(db,params){
 const id=params.get('id'),chunk=params.get('chunk'),q=params.get('q'),kind=params.get('view')
 if(chunk){
 check(/^[0-4]-\d{1,6}$/.test(chunk),400,'Invalid chunk')
 const [meta,list]=await db.batch([statement(db,"SELECT manifest_version version FROM world_chunks WHERE id=? AND status='active'",chunk),statement(db,"SELECT * FROM listing WHERE +state IN ('demo','published') AND id IN (SELECT b.product_id FROM world_plots w CROSS JOIN product_buildings b ON b.plot_id=w.id WHERE w.chunk_id=?) ORDER BY slot",chunk)])
 check(meta.results.length,404,'Unknown neighborhood')
 const extras=picks.some(p=>p.chunk===chunk)?(await editorial(db)).filter(p=>p.chunk===chunk):[]
 return {chunk,version:meta.results[0].version,products:[...list.results.map(product),...extras]}
 }
 if(id?.startsWith('pick-')){
 const pick=(await editorial(db)).find(p=>p.id===id)
 check(pick,404,'Unknown listing')
 return pick
 }
 if(id){
 check(validID(id),400,'Invalid product')
 const row=await one(db,'SELECT * FROM visible WHERE id=?',id)
 check(row,404,'Unknown listing')
 const p=product(row)
 if(kind==='founder')return select(p,['id','founder','social',...appearance,...dialogue])
 if(kind==='building')return select(p,['id','modelId','plotId','assigned','location','chunk','variant','primary','secondary'])
 return p
 }
 if(kind==='leaderboard')return rows(db,`SELECT p.id,p.name,m.monthly_recurring_revenue AS mrr
 FROM product_metrics m JOIN products p ON p.id=m.product_id
 WHERE m.verification_status='Verified' AND m.verification_source IN ('stripe','paddle','lemonSqueezy')
 AND m.currency='USD' AND m.monthly_recurring_revenue>0 AND p.status='published'
 AND EXISTS(SELECT 1 FROM product_buildings b WHERE b.product_id=p.id)
 ORDER BY m.monthly_recurring_revenue DESC,m.product_id LIMIT 10`)
 if(kind==='districts')return rows(db,'SELECT * FROM districts ORDER BY id')
 if(q!==null||kind==='products'){
 const term=(q||'').trim()
 const offset=Number(params.get('offset')||0)
 check(term.length<=64&&Number.isInteger(offset)&&offset>=0&&offset<=100000,400,'Invalid search')
 const extras=(await editorial(db)).filter(p=>[p.name,p.category,p.founder].some(x=>x.toLowerCase().startsWith(term.toLowerCase())))
 const result=term?await rows(db,"SELECT * FROM listing WHERE +state IN ('demo','published') AND id IN (SELECT DISTINCT product_id FROM search_terms WHERE term LIKE ? ESCAPE '\\') ORDER BY name COLLATE NOCASE,id LIMIT 25 OFFSET ?",term.replace(/[\\_%]/g,'\\$&')+'%',Math.max(0,offset-extras.length)):await rows(db,'SELECT * FROM visible ORDER BY name COLLATE NOCASE,id LIMIT 25 OFFSET ?',Math.max(0,offset-extras.length))
 return [...extras.slice(offset),...result.map(product)].slice(0,25)
 }
 const [state,extent]=await db.batch([db.prepare('SELECT revision,total FROM world_state WHERE id=1'),db.prepare("SELECT district_id,max(seq) n FROM world_chunks WHERE status='active' GROUP BY district_id ORDER BY district_id")])
 const featured=await editorial(db)
 return {...state.results[0],total:state.results[0].total+featured.length,featured,extent:extent.results.map(r=>r.n),owned:[],pendingMode:true,staticMode:false,readOnly:false}
}
async function hash(value){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),b=>b.toString(16).padStart(2,'0')).join('')
}
async function write(request,env){
 const db=env.DB
 check(request.headers.get('Origin')===new URL(request.url).origin&&request.headers.get('content-type')?.split(';')[0]==='application/json',403,'Same-origin JSON required')
 check(Number(request.headers.get('content-length')||Infinity)<=32000,413,'Request too large')
 const data=await request.json().catch(()=>null)
 check(data?.action,400,'Invalid request')
 const {action,id}=data
 if(action==='metadata'){
  try{publicPage(data.url)}catch{return privateResponse({error:'Enter a public HTTPS website.'},400)}
  if(env.METADATA_LIMIT)check((await env.METADATA_LIMIT.limit({key:request.headers.get('cf-connecting-ip')||'local'})).success,429,'Please wait a minute before importing again.')
  try{return privateResponse(await websiteMetadata(data.url))}
  catch(e){
   const errors={timeout:'The site took too long to respond. Try again or enter the details manually.',missing:'Page not found. Try the homepage URL.',restricted:'This site restricts automatic access. Enter the product details manually.'}
   return privateResponse({error:errors[e.code]||'We couldn’t reach this site. Check the public HTTPS address or enter details manually.'},422)
  }
 }
 if(action==='activity'){
 check(typeof data.browser==='string'&&/^[a-f0-9-]{36}$/.test(data.browser),400,'Invalid browser token')
 const now=Math.floor(Date.now()/1000)
 const [, ,count]=await db.batch([
 statement(db,'DELETE FROM browser_activity WHERE token IN (SELECT token FROM browser_activity WHERE expires<=? LIMIT 20)',now),
 statement(db,'INSERT INTO browser_activity VALUES(?,?) ON CONFLICT(token) DO UPDATE SET expires=excluded.expires WHERE expires<=?',await hash(data.browser),now+300,now+245),
 statement(db,'SELECT count(*) active,(SELECT total FROM visitor_totals WHERE id=1) visitors FROM browser_activity WHERE expires>?',now)])
 return privateResponse(count.results[0])
 }
 const cookieName=request.url.startsWith('https:')?'__Host-vv_session':'vv_session'
 let token=request.headers.get('cookie')?.match(new RegExp('(?:^|; *)'+cookieName+'=([a-f0-9]{64})(?:;|$)'))?.[1]||crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','')
 const sessionHeaders=()=> ({'Set-Cookie':(request.url.startsWith('https:')?'__Host-vv_session=':'vv_session=')+token+'; HttpOnly; SameSite=Strict; Max-Age=31536000; Path=/'+(request.url.startsWith('https:')?'; Secure':'')})
 const randomToken=()=>crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','')
 const digest=await hash(token)
 const account=await one(db,'SELECT id,session_hash,recovery_until FROM users WHERE session_hash=? OR id=?',digest,digest)
 const stale=account?.session_hash&&account.session_hash!==digest
 if(stale)token=randomToken()
 const owner=stale?await hash(token):account?.id||digest
 const nowSeconds=Math.floor(Date.now()/1000)
 if(action==='restore'){
  check(!account||stale,409,'Use a browser without existing founder listings.')
  check(typeof data.code==='string'&&/^[a-f0-9]{64}$/.test(data.code),400,'Enter the complete 64-character recovery code.')
  token=randomToken()
  const restored=await one(db,"UPDATE users SET session_hash=?,recovery_hash=NULL,recovery_until=NULL WHERE recovery_hash=? AND recovery_until>? AND role='founder' RETURNING id",await hash(token),await hash('backup:'+data.code),nowSeconds)
  check(restored,403,'This code is invalid, expired or already used.')
  return privateResponse({restored:true},200,sessionHeaders())
 }
 if(action==='backup'){
  const code=randomToken(),expires=nowSeconds+90*86400
  const changed=await one(db,"UPDATE users SET recovery_hash=?,recovery_until=? WHERE id=? AND coalesce(session_hash,id)=? AND role='founder' RETURNING id",await hash('backup:'+code),expires,owner,digest)
  check(changed,403,'Save a listing before creating a recovery code.')
  return privateResponse({code,expires})
 }
 if(['adminPayments','adminList','approve','upgrade','hide','review','unhide','decline'].includes(action)){
 const adminKey=env.VV_ADMIN_KEY
 check(adminKey?.length>=32&&await hash(request.headers.get('Authorization')||'')===await hash('Bearer '+adminKey),403,'Admin access required')
 if(action==='adminPayments'){
  const {offset=0,filter='all',query=''}=data
  check(Number.isSafeInteger(offset)&&offset>=0&&offset<=100000&&typeof query==='string'&&query.length<=80&&['all','paid','pending','failed','refunded'].includes(filter),400,'Invalid search')
  const list=await rows(db,`SELECT pay.id,p.name,p.id listing,p.status,pay.amount_minor_units amount,pay.currency,pay.payment_status payment,pay.provider_payment_id reference,pay.created_at created,pay.paid_at paid,pay.refunded_at refunded
   FROM payments pay JOIN products p ON p.id=pay.product_id WHERE p.status!='demo' AND (?='all' OR pay.payment_status=?)
   AND (?='' OR instr(lower(p.name),lower(?))>0 OR pay.id=? OR pay.provider_payment_id=? OR p.id=?)
   ORDER BY pay.created_at DESC,pay.id LIMIT 16 OFFSET ?`,filter,filter,query,query,query,query,query,offset)
  return privateResponse({items:list.slice(0,15),more:list.length>15})
 }
 if(action==='adminList'){
  const {offset=0,filter='all',query=''}=data
  check(Number.isSafeInteger(offset)&&offset>=0&&offset<=100000&&typeof query==='string'&&query.length<=80,400,'Invalid search')
  check(['all','pending','published','hidden','changes','paid','refunded'].includes(filter),400,'Invalid filter')
  const where=["p.status!='demo'"],args=[]
  if(filter==='changes')where.push('r.product_id IS NOT NULL')
  else if(filter==='paid'||filter==='refunded'){where.push('pay.payment_status=?');args.push(filter)}
  else if(filter!=='all'){where.push('p.status=?');args.push(filter)}
  if(query.trim()){
   where.push("(instr(lower(p.name || ' ' || f.founder_name || ' ' || p.website_url),lower(?))>0 OR p.id=? OR pay.provider_payment_id=?)")
   args.push(query.trim(),query.trim(),query.trim())
  }
  const [traffic,counts,list]=await db.batch([
   db.prepare("SELECT day,sessions,(SELECT min(day) FROM daily_sessions) started FROM daily_sessions ORDER BY day DESC LIMIT 7"),
   db.prepare(`SELECT count(*) total,count(*) FILTER(WHERE status='pending') pending,count(*) FILTER(WHERE status='published') published,
   (SELECT count(*) FROM browser_activity WHERE expires>unixepoch()) active,(SELECT total FROM visitor_totals WHERE id=1) visitors,
   (SELECT coalesce(sum(amount_minor_units),0) FROM payments WHERE payment_status='paid' AND currency='USD') gross,
   (SELECT count(*) FROM payments WHERE payment_status='failed') failed,
   (SELECT count(*) FROM proposals) changes_count,(SELECT count(*) FROM payments WHERE payment_status='paid') paid,
   (SELECT count(*) FROM payments WHERE payment_status='refunded') refunded FROM products WHERE status!='demo'`),
   statement(db,`SELECT p.id,p.name,p.status,p.category,p.updated_at updated,f.founder_name founder,
   pay.payment_status payment,r.product_id IS NOT NULL proposed FROM products p JOIN founders f ON f.id=p.founder_id
   LEFT JOIN proposals r ON r.product_id=p.id
   LEFT JOIN payments pay ON pay.id=(SELECT id FROM payments WHERE product_id=p.id ORDER BY created_at DESC,rowid DESC LIMIT 1)
   WHERE ${where.join(' AND ')} ORDER BY p.updated_at DESC,p.id LIMIT 16 OFFSET ?`,...args,offset)
  ])
  return privateResponse({traffic:traffic.results,stats:counts.results[0],items:list.results.slice(0,15),more:list.results.length>15,checkout:mode(env,new URL(request.url).hostname)})
 }
 check(validID(id),400,'Invalid id')
 if(action==='review'){
 const row=await one(db,'SELECT * FROM listing WHERE id=?',id)
 check(row,404,'Not found')
 const proposal=await one(db,'SELECT details FROM proposals WHERE product_id=?',id)
 const payments=await rows(db,'SELECT payment_status status,provider_payment_id reference,amount_minor_units amount,currency,created_at created FROM payments WHERE product_id=? ORDER BY created_at DESC LIMIT 10',id)
 return privateResponse({product:product(row),state:row.state,payments,proposal:proposal?JSON.parse(proposal.details):null,version:proposal?await hash(proposal.details):null})
 }
 if(action==='decline'||action==='upgrade'){
  const proposal=await one(db,'SELECT details FROM proposals WHERE product_id=?',id)
  check(proposal&&await hash(proposal.details)===data.version,409,'Changes have been updated. Refresh and review again.')
  if(action==='decline'){
   const removed=await one(db,'DELETE FROM proposals WHERE product_id=? AND details=? RETURNING product_id',id,proposal.details)
   check(removed,409,'Change request no longer available')
   return privateResponse({declined:true})
  }
  return privateResponse(await publish(db,id,true,0,data.version))
 }
 if(action==='unhide'){
  const row=await one(db,"SELECT chunk,revision FROM listing WHERE id=? AND state='hidden' AND plotId IS NOT NULL",id)
  check(row,409,'No restorable building')
  await db.batch([statement(db,"INSERT INTO publication_guard VALUES(EXISTS(SELECT 1 FROM products WHERE id=? AND revision=? AND status='hidden'))",id,row.revision),statement(db,"UPDATE products SET status='published',revision=revision+1 WHERE id=?",id),invalidate(db,row.chunk),db.prepare('UPDATE world_state SET revision=revision+1,total=total+1 WHERE id=1')])
  return privateResponse({restored:true})
 }
 if(action==='hide'){
 const row=await one(db,"SELECT chunk,revision FROM visible WHERE id=? AND state='published'",id)
 check(row,404,'Not found')
 await db.batch([statement(db,"INSERT INTO publication_guard VALUES(EXISTS(SELECT 1 FROM products WHERE id=? AND revision=? AND status='published'))",id,row.revision),statement(db,"UPDATE products SET status='hidden',revision=revision+1 WHERE id=?",id),invalidate(db,row.chunk),db.prepare('UPDATE world_state SET revision=revision+1,total=total-1 WHERE id=1')])
 return privateResponse({hidden:true})
 }
 return privateResponse(await publish(db,id,action==='upgrade'))
 }
 if(action==='checkout'){
 check(validID(id),400,'Invalid listing')
 return checkout(env,new URL(request.url),id,owner)
 }
 if(action==='mine')return privateResponse(await rows(db,"SELECT p.id,p.name,p.status FROM founders f JOIN products p ON p.founder_id=f.id WHERE f.user_id=? ORDER BY p.updated_at DESC LIMIT 25",owner))
 if(action==='retrieve'||action==='payment'){
 check(validID(id),400,'Invalid id')
 const row=await one(db,'SELECT * FROM listing WHERE id=? AND owner=?',id,owner)
 check(row,403,'Owner access required')
 if(action==='payment')return privateResponse(await one(db,'SELECT payment_status FROM payments WHERE product_id=? ORDER BY created_at DESC LIMIT 1',id)||{payment_status:'not_started'})
 const proposal=await one(db,'SELECT details FROM proposals WHERE product_id=?',id)
 return privateResponse({product:proposal?JSON.parse(proposal.details):product(row),state:row.state})
 }
 check(['preview','submit','update'].includes(action),403,'Direct publication is disabled')
 const p=validated(data.product)
 const t=classify(metricsFor({...p,status:'Self-reported'})).eligible
 if(action==='preview')return privateResponse({eligible:t,usd:limits,modelId:modelKey(t,variant(p))})
 const ip=await hash(request.headers.get('cf-connecting-ip')||'local')
 const now=Math.floor(Date.now()/1000)
 const rate=await one(db,"INSERT INTO submission_limits VALUES(?,?,1) ON CONFLICT(id) DO UPDATE SET hits=CASE WHEN until_time<=? THEN 1 ELSE hits+1 END,until_time=CASE WHEN until_time<=? THEN excluded.until_time ELSE until_time END RETURNING hits",ip,now+600,now,now)
 check(rate.hits<=12,429,'Please wait before submitting again.')
 if(rate.hits===1)await statement(db,"DELETE FROM submission_limits WHERE id IN (SELECT id FROM submission_limits WHERE until_time<? LIMIT 32)",now).run()
 const old=await one(db,'SELECT * FROM listing WHERE id=?',p.id)
 if(old)check(old.owner===owner&&['pending','published'].includes(old.state),403,'Owner access required')
 if(action==='update')check(old,404,'Listing not found')
 if(old?.state==='published'){
 await statement(db,'INSERT INTO proposals(product_id,details) VALUES(?,?) ON CONFLICT(product_id) DO UPDATE SET details=excluded.details,created_at=CURRENT_TIMESTAMP',p.id,json(p)).run()
 }else await db.batch(changes(db,p,owner,old))
 return privateResponse({id:p.id,state:'pending',eligible:t},202,sessionHeaders())
}
export default {
 async fetch(request,env,ctx){
 const url=new URL(request.url)
 if(url.pathname==='/api/dodo/webhook'){
 try{return await webhook(request,env,publish)}catch{return privateResponse({error:'Unable to settle event'},503)}
 }
 if(url.pathname!=='/api/world')return new Response('Not found',{status:404})
 try{
 const limiter=request.method==='POST'?env.WRITE_LIMIT:env.READ_LIMIT
 if(limiter)check((await limiter.limit({key:request.headers.get('cf-connecting-ip')||'local'})).success,429,'Too many requests. Try again shortly.')
 if(request.method==='POST')return await write(request,env)
 check(request.method==='GET',405,'Invalid method')
 check(url.search.length<=256&&[...url.searchParams.keys()].every(k=>['q','id','view','chunk','offset','v'].includes(k)),400,'Invalid query')
 const cacheUrl=new URL(url);cacheUrl.searchParams.set('_build','featured3')
 const key=new Request(cacheUrl.toString()),cache=globalThis.caches?.default
 const hit=await cache?.match(key)
 if(hit)return hit
 const value=await read(env.DB,url.searchParams)
 if(value?.pendingMode)value.checkoutMode=mode(env,url.hostname)
 const response=Response.json(value,{headers:publicHeaders})
 if(cache)ctx.waitUntil(cache.put(key,response.clone()))
 return response
 }catch(e){
 if(e instanceof Fault)return privateResponse({error:e.message},e.status)
 if(/checkout locked/.test(e.message))return privateResponse({error:'This listing already has a checkout. Open Your listings to continue.'},409)
 if(/constraint failed/i.test(e.message))return privateResponse({error:'Duplicate website or conflicting change.'},409)
 console.error('World API operation failed',e.name)
 return privateResponse({error:'World service unavailable.'},503)
 }
 }
}

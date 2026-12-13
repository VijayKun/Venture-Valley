import {randomUUID, randomBytes} from 'node:crypto'
import {z} from 'zod'
import sharp from 'sharp'
import {pool,transaction,publish,thresholds,hash,rebuild,Problem,DB} from './store'
import {Product,categories,variant,modelKey} from '../../data'
import {metadata,safeURL} from './metadata'
import {classify,metricsFor} from '../../registry'
export const dynamic='force-dynamic'
const color=z.string().regex(/^#[a-f0-9]{6}$/i).optional(),short=z.string().trim().max(360).optional()
const count=z.number().int().nonnegative().max(1e12).optional()
const form=z.object({
 id:z.string().uuid(),name:z.string().trim().min(1).max(40),url:z.string().max(1500),founder:z.string().trim().min(1).max(50),category:z.enum(categories as [string,...string[]]),description:z.string().trim().min(1).max(140),details:z.string().max(1500).optional(),date:z.iso.date(),primary:color,secondary:color,shirt:color,skin:color,hair:color,cut:z.enum(['Crop','Bob','Curls','Bun']).optional(),outfit:z.enum(['Shirt','Jacket','Hoodie','Suit']).optional(),accessory:z.enum(['Glasses','Scarf','Cap','Backpack','None']).optional(),pitch:short,intro:short,explanation:short,audience:short,social:short,previewImage:z.string().max(1500).optional(),favicon:z.string().max(1500).optional(),faq:z.array(z.object({q:z.string().max(70),a:z.string().max(260)})).max(3).optional(),logo:z.string().max(340000).optional(),face:z.string().max(200000).optional(),photoConsent:z.boolean().optional(),variant:z.number().int().min(0).max(2).optional(),mrr:z.number().nonnegative().max(1e12).optional(),users:count,registered:count,visitors:count,growth:z.number().min(-100).max(1e6).optional()})
const sessions=new Map<string,number[]>()
const chunks=new Map<string,{at:number,body:string,version:string}>()
function owner(req:Request){return req.headers.get('cookie')?.match(/(?:^|; *)vv_owner=([0-9a-f]{64})(?:;|$)/)?.[1]}
function fail(e:any){
 const conflict=e.code==='23505'
 return Response.json({error:conflict?'This website is already listed.':e instanceof Problem?e.message:'Service unavailable. Please try again.'},{status:conflict?409:e instanceof Problem?e.code:503})
}
export async function GET(req:Request){
 try{
 const params=new URL(req.url).searchParams,db=pool(),chunk=params.get('chunk'),asset=params.get('asset'),id=params.get('id'),q=params.get('q')
 if(asset){
 if(!/^[a-f0-9]{64}$/.test(asset))throw new Problem('Invalid image')
 const row=(await db.query('select content,mime from assets where id=$1',[asset])).rows[0]
 return row?new Response(new Uint8Array(row.content),{headers:{'Content-Type':row.mime,'Cache-Control':'public,max-age=86400','X-Content-Type-Options':'nosniff'}}):new Response(null,{status:404})
 }
 if(chunk){
 if(!/^[0-4]-[0-9]{1,6}$/.test(chunk))throw new Problem('Unknown chunk')
 let cached=chunks.get(chunk)
 if(!cached||Date.now()-cached.at>60000){
 const row=(await db.query('select version,manifest from chunks where id=$1',[chunk])).rows[0]
 if(!row)return new Response(null,{status:404})
 cached={version:row.version,body:JSON.stringify({chunk,version:row.version,products:row.manifest}),at:Date.now()}
 if(chunks.size>100)chunks.delete(chunks.keys().next().value!)
 chunks.set(chunk,cached)
 }
 return new Response(cached.body,{headers:{'Content-Type':'application/json','Cache-Control':'public,max-age=0,s-maxage=30,must-revalidate','ETag':'"'+cached.version+'"'}})
 }
 if(id){const p=(await db.query("select listing from products where id=$1 and status='published'",[id.slice(0,64)])).rows[0]
 return p?Response.json(p.listing):new Response(null,{status:404})}
 if(q!==null){
 const list=await db.query("select listing from products where status='published' and concat_ws(' ',listing->>'name',listing->>'founder',listing->>'category') ilike $1 order by created desc limit 35",['%'+q.slice(0,64)+'%'])
 return Response.json(list.rows.map(v=>v.listing))}
 const token=owner(req)||randomBytes(32).toString('hex')
 const [state,extent,owned,rules]=await Promise.all([db.query("select * from world_state"),db.query("select district,max(seq) as n from chunks group by district order by district"),db.query("select id from founders where owner_hash=$1",[hash(token)]),thresholds(db)])
 return Response.json({...state.rows[0],extent:extent.rows.map(v=>v.n),owned:owned.rows.map(v=>v.id),rules},{headers:{'Cache-Control':'private,no-store','Set-Cookie':'vv_owner='+token+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=31536000'+(new URL(req.url).protocol==='https:'?'; Secure':'')}})
 }catch(e){return fail(e)}
}
async function picture(db:DB,p:Product,key:'face'|'logo'){
 const data=p[key]
 if(!data)return
 if(key==='face'&&!p.photoConsent)throw new Problem('Photo permission is required.')
 if(/^\/api\/world[?]asset=[0-9a-f]{64}$/.test(data)){
 const existing=(await db.query('select listing from products where id=$1',[p.id])).rows[0]
 if(existing?.listing[key]!==data)throw new Problem('Please upload your own image.')
 return
 }
 const match=data.match(/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/)
 if(!match)throw new Problem('Invalid image format.')
 let binary:Buffer
 try{
 const raw=sharp(Buffer.from(match[2],'base64'),{limitInputPixels:9000000})
 if(!['png','webp','jpeg'].includes((await raw.metadata()).format||''))throw Error()
 binary=await raw.resize(256,256,{fit:'inside',withoutEnlargement:true}).webp({quality:85}).toBuffer()
 }catch{throw new Problem('Could not read the image. Choose a smaller PNG, JPEG or WebP.')}
 const id=hash(binary.toString('base64'))
 await db.query("insert into assets values($1,'image/webp',$2) on conflict do nothing",[id,binary])
 p[key]='/api/world?asset='+id
}
export async function POST(req:Request){
 try{
 const token=owner(req)
 if(req.headers.get('origin')&&new URL(req.headers.get('origin')!).host!==req.headers.get('host'))throw new Problem('Invalid request origin.',403)
 if(!req.headers.get('content-type')?.startsWith('application/json')||Number(req.headers.get('content-length'))>600000)throw new Problem('Invalid request size.',413)
 const admin=!!process.env.ADMIN_TOKEN&&req.headers.get('authorization')==='Bearer '+process.env.ADMIN_TOKEN
 if(!token&&!admin)throw new Problem('Reload to start a founder session.',401)
 const key=hash(token||'operator'),now=Date.now(),recent=(sessions.get(key)||[]).filter(t=>now-t<60000)
 if(recent.length>=32)throw new Problem('Too many requests. Retry in a minute.',429)
 if(sessions.size>5000)sessions.delete(sessions.keys().next().value!)
 sessions.set(key,[...recent,now])
 const reader=req.body?.getReader();let size=0,parts:Uint8Array[]=[]
 if(!reader)throw new Problem('Missing body')
 while(true){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>600000){await reader.cancel();throw new Problem('Too large',413)}parts.push(value)}
 const body=JSON.parse(Buffer.concat(parts).toString()),action=body.action
 if(action==='metadata')return Response.json(await metadata(z.string().max(1500).parse(body.url)))
 if(action==='moderate'&&admin){
 const status=body.visible?'published':'hidden'
 const affected=await transaction(async db=>{
 const old=(await db.query('select listing,status from products where id=$1 for update',[body.id])).rows[0]
 if(!old)throw new Problem('Unknown listing')
 await db.query('update products set status=$1 where id=$2',[status,body.id])
 await rebuild(db,[old.listing.chunk],old.status===status?0:body.visible?1:-1)
 return old.listing.chunk})
 chunks.delete(affected);return Response.json({status})
 }
 if(action==='history'){
 const result=await pool().query('select h.* from building_upgrade_history h join founders f on f.id=h.product_id where h.product_id=$1 and f.owner_hash=$2 order by h.id desc limit 100',[body.id,key])
 return Response.json(result.rows)}
 if(!['publish','preview'].includes(action))throw new Problem('Unsupported action.')
 const parsed=form.safeParse(body.product)
 if(!parsed.success)throw new Problem('Check '+parsed.error.issues.map(i=>i.path.join('.')).join(', ')+'.')
 const p={...parsed.data,status:'Self-reported',visits:0,slot:0} as Product
 p.url=safeURL(p.url).href
 for(const extra of [p.social,p.previewImage,parsed.data.favicon])if(extra)safeURL(extra)
 if(action==='preview'){const {usd,mau}=await thresholds(pool()),r=classify(metricsFor(p),usd,mau);return Response.json({...r,modelId:modelKey(r.eligible,variant(p)),usd,mau})}
 const result=await transaction(async db=>{
 await picture(db,p,'face');await picture(db,p,'logo')
 return publish(db,p,key)
 })
 for(const id of result.affected)chunks.delete(id)
 return Response.json(result)
 }catch(e){return fail(e)}
}

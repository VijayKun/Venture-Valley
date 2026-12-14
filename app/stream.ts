import {spawn,visits as savedVisits,edge,center,chunkKey,control as c,Product,plot,locate,set,useWorld} from './data'
export async function api(action:string,body:object){
 const r=await fetch('/api/world',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action,...body})})
 const data=await r.json()
 if(!r.ok)throw Error(data.error||'Request failed')
 return data
}
const cache=new Map<string,Product[]>()
let version='',last='',sequence=0,initialized=false,retryAt=0
export function neighbors(x:number,z:number,extent:number[],retained:string[]=[]){
 const keys:string[]=[]
 const nearTown=Math.max(Math.abs(x),Math.abs(z))<edge+(retained.includes('0-0')?52:43)
 for(let d=0;d<5;d++){
  if(nearTown)keys.push(chunkKey(d,0))
  const index=Math.floor(((d===4?-z:Math.abs(x))-edge)/68)+1
  for(const n of [index-1,index,index+1]){
   if(n<1||n>extent[d])continue
   const [X,Z]=center(d,n)
   if(Math.max(Math.abs(x-X),Math.abs(z-Z))<(retained.includes(chunkKey(d,n))?88:79))keys.push(chunkKey(d,n))
  }
 }
 return keys.sort()
}
async function load(x:number,z:number,force=false){
 const stateNow=useWorld.getState()
 const keys=neighbors(x,z,stateNow.extent,stateNow.loaded)
 if(!force&&keys.join()===last&&retryAt&&Date.now()>=retryAt)last=''
 if(!keys.length||(keys.join()===last&&(!force||stateNow.loaded.join()===last)))return
 const current=++sequence
 last=keys.join()
 try{
 const lists=await Promise.allSettled(keys.map(async key=>{
 // The bootstrap already has every building in a featured-only world.
 if(initialized&&stateNow.featured.length&&stateNow.total===stateNow.featured.length)
  return stateNow.featured.filter(p=>p.chunk===key)
 if(cache.has(key))return cache.get(key)!
 const url=useWorld.getState().staticMode?'/world/'+key+'.json':'/api/world?chunk='+key+'&v='+version
 const r=await fetch(url,{signal:AbortSignal.timeout(8000)})
 if(!r.ok)throw Error('Could not load neighborhood '+key)
 const doc=await r.json()
 if(!Array.isArray(doc.products))throw Error('Invalid neighborhood')
 if(current===sequence)cache.set(key,doc.products)
 return doc.products as Product[]
 }))
 if(current!==sequence)return
 for(const key of cache.keys())if(!keys.includes(key))cache.delete(key)
 const state=useWorld.getState(),visits=savedVisits()
 const products=lists.flatMap((result,i)=>{
  if(result.status==='fulfilled')return result.value
  // Keep known listings on screen if this chunk is temporarily unreachable.
  const known=[...state.featured,...state.products].filter(p=>p.chunk===keys[i])
  return Array.from(new Map(known.map(p=>[p.id,p])).values())
 }).map(p=>({...p,visits:visits[p.id!]||0}))
 const remap=(i:number)=>products.findIndex(p=>p.id===state.products[i]?.id)
 set({loaded:keys,products,near:remap(state.near),target:remap(state.target)})
 retryAt=lists.some(r=>r.status==="rejected")?Date.now()+15000:0
 }catch(e){if(current===sequence)last='';throw e}
}
export async function refresh(affected?:string[]){
 const r=await fetch('/api/world',{cache:'no-store'})
 if(!r.ok)throw Error('Cannot reach the world server')
 const info=await r.json()
 if(version!==String(info.revision)){
 if(affected)for(const key of affected)cache.delete(key)
 else cache.clear()
 last=''
 }
 version=String(info.revision)
 set({featured:info.featured||[],checkoutMode:info.checkoutMode||'off',pendingMode:!!info.pendingMode,owned:info.owned,extent:info.extent,total:info.total,staticMode:!!info.staticMode,readOnly:!!info.readOnly})
 initialized=true
}
// Keep background streaming from replacing a destination while it loads.
async function navigate(label:string,resolve:()=>Promise<void>){
 if(useWorld.getState().travelling)return
 ++sequence
 last=''
 set({travelling:label,notice:''})
 try{
  await resolve()
  if(location.search)try{history.replaceState(null,'','/')}catch{/* Travel works in embedded browsers too. */}
 }catch{
  set({notice:'Could not reach '+label+'. Please try again.'})
 }finally{set({travelling:''})}
}
export function travel(x:number,z:number,yaw=0){
 return navigate('destination',async()=>{
  await load(x,z,true)
  c.keys.clear();c.joy=[0,0];c.intro=0;c.warp=[x,z,yaw]
  set({panel:'',target:-1})
 })
}
export function goTo(p:Product){
 return navigate(p.name,async()=>{
  const state=useWorld.getState()
  const index=state.products.findIndex(q=>q.id===p.id)
  if(index>=0){locate(index);return}
  // Public search rows carry the full plot, branding and NPC. Place the door
  // immediately, then let the stream fill in neighboring buildings after warp.
  if(!p.id||!p.chunk||!Number.isInteger(p.slot))throw Error('Missing plot')
  const {x,z}=plot(p)
  const loaded=neighbors(x,z,state.extent)
  if(!loaded.includes(p.chunk))loaded.push(p.chunk)
  const known=[...state.featured,...state.products].filter(q=>q.chunk&&loaded.includes(q.chunk))
  const rows=new Map(known.map(q=>[q.id,q]))
  rows.set(p.id,{...p,visits:savedVisits()[p.id]||0})
  const products=Array.from(rows.values())
  set({products,loaded,near:-1,target:-1})
  locate(products.findIndex(q=>q.id===p.id))
 })
}
export function startStream(){
 let alive=true,busy=false,next=0
 const sync=async (boot=false)=>{
 if(busy||!alive||c.warp||useWorld.getState().travelling||useWorld.getState().panel)return
 busy=true
 try{
 await refresh()
 if(!alive||c.warp||useWorld.getState().travelling)return
 const id=boot?new URLSearchParams(location.search).get('product'):null
 if(id){const r=await fetch('/api/world?id='+encodeURIComponent(id));if(r.ok){await goTo(await r.json());return}}
 if(boot&&!neighbors(c.x,c.z,useWorld.getState().extent).some(key=>{const [d,n]=key.split('-').map(Number),[x,z]=center(d,n);return Math.max(Math.abs(c.x-x),Math.abs(c.z-z))<=(n?34:edge)})){
  c.x=spawn[0];c.z=spawn[1];c.warp=spawn.slice()
 }
 await load(c.x,c.z,true)
 }catch(e){set({notice:String(e)});next=Date.now()+8000}finally{busy=false}
 }
 const focus=()=>sync()
 void sync(true)
 window.addEventListener('focus',focus)
 const timer=setInterval(()=>{
 if(!alive||busy||useWorld.getState().travelling||c.warp||Date.now()<next||useWorld.getState().panel)return
 if(!initialized){void sync();return}
 load(c.x,c.z).catch(()=>{next=Date.now()+5000})
 },350)
 return ()=>{alive=false;clearInterval(timer);window.removeEventListener('focus',focus)}
}

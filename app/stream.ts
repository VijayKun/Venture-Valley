import {visits as savedVisits,center,chunkKey,control as c,Product,plot,locate,set,useWorld} from './data'
export async function api(action:string,body:object){
 const r=await fetch('/api/world',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action,...body})})
 const data=await r.json()
 if(!r.ok)throw Error(data.error||'Request failed')
 return data
}
const cache=new Map<string,Product[]>()
let version='',last='',sequence=0,initialized=false
export function neighbors(x:number,z:number,extent:number[],retained:string[]=[]){
 const keys:string[]=[]
 for(let d=0;d<5;d++){
 const index=Math.floor((d===4?-z-68:Math.abs(x))/68)
 for(const n of new Set([0,index-1,index,index+1])){
 if(n<0||n>extent[d])continue
 const [X,Z]=center(d,n)
 if(Math.max(Math.abs(x-X),Math.abs(z-Z))<(retained.includes(chunkKey(d,n))?88:79))keys.push(chunkKey(d,n))
 }}
 return keys.sort()
}
async function load(x:number,z:number,force=false){
 const stateNow=useWorld.getState()
 const keys=neighbors(x,z,stateNow.extent,stateNow.loaded)
 if(!keys.length||(keys.join()===last&&(!force||stateNow.loaded.join()===last)))return
 const current=++sequence
 last=keys.join()
 try{
 const lists=await Promise.all(keys.map(async key=>{
 if(cache.has(key))return cache.get(key)!
 const url=useWorld.getState().staticMode?'/world/'+key+'.json':'/api/world?chunk='+key+'&v='+version
 const r=await fetch(url)
 if(!r.ok)throw Error('Could not load neighborhood '+key)
 const doc=await r.json()
 if(current===sequence)cache.set(key,doc.products)
 return doc.products as Product[]
 }))
 if(current!==sequence)return
 for(const key of cache.keys())if(!keys.includes(key))cache.delete(key)
 const state=useWorld.getState(),visits=savedVisits()
 const products=lists.flat().map(p=>({...p,visits:visits[p.id!]||0}))
 const remap=(i:number)=>products.findIndex(p=>p.id===state.products[i]?.id)
 set({loaded:keys,products,near:remap(state.near),target:remap(state.target)})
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
 set({checkoutMode:info.checkoutMode||'off',pendingMode:!!info.pendingMode,owned:info.owned,extent:info.extent,total:info.total,staticMode:!!info.staticMode,readOnly:!!info.readOnly})
 initialized=true
}
export async function travel(x:number,z:number,yaw=0){
 await load(x,z,true)
 history.replaceState(null,'','/');c.warp=[x,z,yaw];set({panel:'',target:-1})
}
export async function goTo(p:Product){
 const {x,z}=plot(p)
 await load(x,z,true)
 const i=useWorld.getState().products.findIndex(q=>q.id===p.id)
 if(i>=0){locate(i);history.replaceState(null,'','/?product='+encodeURIComponent(p.id!))}
}
export function startStream(){
 let alive=true,busy=false,next=0
 const sync=async (boot=false)=>{
 if(busy||!alive||useWorld.getState().panel)return
 busy=true
 try{
 await refresh()
 if(!alive)return
 const id=boot?new URLSearchParams(location.search).get('product'):null
 if(id){const r=await fetch('/api/world?id='+encodeURIComponent(id));if(r.ok){await goTo(await r.json());return}}
 if(boot&&!neighbors(c.x,c.z,useWorld.getState().extent).some(key=>{const [d,n]=key.split('-').map(Number),[x,z]=center(d,n);return Math.max(Math.abs(c.x-x),Math.abs(c.z-z))<=34})){
  c.x=0;c.z=10.4;c.warp=[0,10.4,0]
 }
 await load(c.x,c.z,true)
 }catch(e){set({notice:String(e)});next=Date.now()+8000}finally{busy=false}
 }
 const focus=()=>sync()
 void sync(true)
 window.addEventListener('focus',focus)
 const timer=setInterval(()=>{
 if(!alive||busy||c.warp||Date.now()<next||useWorld.getState().panel)return
 if(!initialized){void sync();return}
 load(c.x,c.z).catch(()=>{next=Date.now()+5000})
 },350)
 return ()=>{alive=false;clearInterval(timer);window.removeEventListener('focus',focus)}
}

import {finishSurface} from './Surfaces'
import {useGLTF,Detailed} from '@react-three/drei'
import {useMemo,Suspense} from 'react'
import * as T from 'three'
import {Product,variant,useWorld} from './data'
import {assetFor,assetVersion} from './registry'
import {windows} from './Lighting'
const materials=new Map<string,T.Material>()
export function shared(color:string,slot:string){
 const h={h:0,s:0,l:0}
 new T.Color(color).getHSL(h)
 const tint=color==='#ffffff'?color:'#'+new T.Color().setHSL(Math.round(h.h*24)/24,Math.min(.62,Math.round(h.s*4)/4),Math.max(.22,Math.min(.74,Math.round(h.l*6)/6))).getHexString()
 const kind=slot==='roof'||slot==='wall'?slot:'details'
 const key=kind+tint
 if(!materials.has(key))materials.set(key,finishSurface(new T.MeshStandardMaterial({color:tint,flatShading:true,vertexColors:true}),kind))
 return materials.get(key)!
}
function Asset({p}:{p:Product}){
 const info=assetFor(p),{scene}=useGLTF(info.asset+assetVersion)
 const quality=useWorld(s=>s.quality)
 const objects=useMemo(()=>{
 const v=variant(p)
 const accent=p.status==='Undisclosed'?'#648886':p.primary||['#3f6771','#a44930','#526963','#894b41','#338584','#996035'][v]
 const wall=p.status==='Undisclosed'?'#dad5c0':p.secondary||'#ffffff'
 return info.lod.map(k=>{
 const g=scene.getObjectByName(k)!.clone()
 g.traverse(o=>{if(o instanceof T.Mesh){
 const slot=o.material.name
 o.material=slot==='glass'?windows:shared(slot==='roof'?accent:slot==='wall'?wall:'#ffffff',slot)
 o.castShadow=k==='near'&&slot!=='glass'
 o.receiveShadow=true
 }})
 return g})
 },[scene,p.primary,p.secondary,p.status,p.variant,p.id])
 return <Detailed distances={[0,quality==='Low'?25:quality==='High'?58:40]} hysteresis={.09}>{objects.map((g,i)=><primitive object={g} key={i} dispose={null}/>)}</Detailed>
}
export function Property({p}:{p:Product}){return <Suspense fallback={null}><Asset p={p}/></Suspense>}

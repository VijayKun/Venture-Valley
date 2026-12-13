import {useGLTF,Detailed} from '@react-three/drei'
import {useMemo,useEffect,Suspense} from 'react'
import * as T from 'three'
import {Product,colors,variant} from './data'
import {assetFor} from './registry'
const materials=new Map<string,T.Material>()
function shared(key:string,color:string){
 const id=key+color
 if(!materials.has(id))materials.set(id,key==='lit'?new T.MeshBasicMaterial({color,vertexColors:true,toneMapped:false}):new T.MeshStandardMaterial({color,flatShading:true,vertexColors:true}))
 return materials.get(id)!
}
function Asset({p,night}:{p:Product;night:boolean}){
 const info=assetFor(p),{scene}=useGLTF(info.asset+'?v=2')
 const objects=useMemo(()=>{
 const v=variant(p),hue=(hex:string)=>{const h={h:0,s:0,l:0};new T.Color(hex).getHSL(h);return '#'+new T.Color().setHSL(Math.round(h.h*18)/18,Math.min(.68,Math.round(h.s*4)/4),Math.max(.19,Math.min(.66,Math.round(h.l*5)/5))).getHexString()}
 const palette:Record<string,string>={details:'#ffffff',roof:hue(p.primary||colors[p.slot%6]),wall:hue(p.secondary||['#e5a364','#f9ca86','#ffdbaa'][v]),trim:info.t>=4?hue(p.primary||'#abdbed'):'#ffebc6',glass:night?'#ffca65':['#57899d','#476983','#378284'][v]}
 if(p.status==='Undisclosed'){palette.wall='#dad5c0';palette.roof='#648886'}
 return info.lod.map(k=>{
 const g=scene.getObjectByName(k)!.clone()
 g.traverse(o=>{if(o instanceof T.Mesh){const slot=o.material.name;o.material=shared(slot==='glass'&&night?'lit':'normal',palette[slot]||'#ffffff');o.castShadow=k==='near';o.receiveShadow=true}})
 return g})
 },[scene,p.primary,p.secondary,p.status,p.slot,night])
 return <Detailed distances={[0,37]}>{objects.map((g,i)=><primitive object={g} key={i} dispose={null}/>)}</Detailed>
}
export function Property({p,night=false}:{p:Product;night?:boolean}){return <Suspense fallback={null}><Asset p={p} night={night}/></Suspense>}

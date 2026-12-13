import * as T from 'three'
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {building,cream,glass} from './app/models'
import {library} from './app/registry'
import {demo} from './app/data'
import fs from 'node:fs'
;(globalThis as any).FileReader=class{result:any;onloadend:any;async readAsArrayBuffer(b:Blob){this.result=await b.arrayBuffer();this.onloadend()}}
async function run(){
fs.mkdirSync('public/buildings',{recursive:true})
for(const info of library){
 const {t,v}=info,scene=new T.Group()
 for(const far of [false,true]){
 const group=new T.Group();group.name=far?'far':'near';scene.add(group)
 const parts=new Map<string,T.BufferGeometry[]>()
 for(const m of building({...demo[0],slot:v,variant:v,assigned:t},false,far).children as T.InstancedMesh[]){
 for(let i=0;i<m.count;i++){
 const matrix=new T.Matrix4(),color=new T.Color()
 m.getMatrixAt(i,matrix);m.getColorAt(i,color)
 const hex='#'+color.getHexString()
 const name=hex===['#ce502d','#247d79','#db802c'][v]?'roof':[cream,'#a8cfd3'].includes(hex)?'trim':[glass,'#508ca0','#627cb0','#2f7894'].includes(hex)?'glass':['#db9152','#ffe3ad','#f0b879','#be7252','#b97240','#cc8649'].includes(hex)?'wall':hex
 const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
 g.applyMatrix4(matrix);g.deleteAttribute('uv')
 const k=['roof','trim','glass','wall'].includes(name)?name:'details'
 const rgb=new Float32Array(g.attributes.position.count*3)
 for(let j=0;j<rgb.length;j+=3)(k==='details'?color:new T.Color(1,1,1)).toArray(rgb,j)
 g.setAttribute('color',new T.BufferAttribute(rgb,3))
 if(!parts.has(k))parts.set(k,[])
 parts.get(k)!.push(g)
 }}
 for(const [k,list] of parts){const material=new T.MeshStandardMaterial({vertexColors:true});material.name=k;group.add(new T.Mesh(mergeGeometries(list),material))}
 }
 const data=await new GLTFExporter().parseAsync(scene,{binary:true}) as ArrayBuffer
 fs.writeFileSync('public'+info.asset,Buffer.from(data))
}
console.log(library.length,'buildings')
}
run()
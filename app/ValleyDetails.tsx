import {useEffect,useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'
import {control as c} from './data'
import {dusk} from './Lighting'

// A single radial falloff for lamplight, reflections and fireflies.
function radial(){
 const pixels=new Uint8Array(64*64*4)
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){
  const i=(y*64+x)*4,r=Math.hypot(x-31.5,y-31.5)/32
  pixels[i]=pixels[i+1]=pixels[i+2]=255
  pixels[i+3]=Math.round(255*Math.max(0,1-r)**2)
 }
 const texture=new T.DataTexture(pixels,64,64)
 texture.magFilter=texture.minFilter=T.LinearFilter
 texture.needsUpdate=true
 return texture
}
export function ValleyDetails(){
 const waves=useRef<T.InstancedMesh>(null!),birds=useRef<T.InstancedMesh>(null!)
 const drops=useRef<T.InstancedMesh>(null!),lights=useRef<T.InstancedMesh>(null!)
 const sky=useRef<T.Points<T.BufferGeometry,T.PointsMaterial>>(null!)
 const obj=useMemo(()=>new T.Object3D(),[])
 const glow=useMemo(radial,[])
 useEffect(()=>()=>glow.dispose(),[glow])
 const stars=useMemo(()=>{
  const points=new Float32Array(660*3)
  for(let i=0;i<660;i++){
   const y=.055+.945*(i+.5)/660,r=Math.sqrt(1-y*y),a=i*2.399963
   points.set([r*Math.cos(a)*210,y*210,r*Math.sin(a)*210],i*3)
  }
  return points
 },[])
 useFrame(({clock,camera,viewport})=>{
  const t=clock.elapsedTime,n=dusk.value,near=Math.abs(c.x)<55&&Math.abs(c.z)<52
  sky.current.visible=n>.2
  if(sky.current.visible){
   sky.current.position.copy(camera.position)
   sky.current.material.opacity=.84*T.MathUtils.smoothstep(n,.2,.95)
  }
  waves.current.visible=near
  birds.current.visible=near&&n<.74
  lights.current.visible=near&&n>.04
  drops.current.visible=Math.hypot(c.x+28,c.z+28)<42
  if(drops.current.visible){
   for(let i=0;i<16;i++){
    const u=(i/16+t*.68)%1
    obj.position.set(-28+Math.sin(i)*u,1+5.6*u*(1-u),-28+Math.cos(i)*u)
    obj.rotation.set(0,0,0);obj.scale.setScalar(.18)
    obj.updateMatrix();drops.current.setMatrixAt(i,obj.matrix)
   }
   drops.current.instanceMatrix.needsUpdate=true
  }
  if(!near)return
  // Two narrow bands of moving highlights stay inside the riverbanks.
  obj.rotation.set(0,0,0)
  for(let i=0;i<32;i++){
   const x=(i%2?1:-1)*(12.4+(i%8)*1.59+.56*Math.sin(t*.48+i))
   const z=2.7*Math.sin(i*12.1)+.11*Math.sin(t+i)
   obj.position.set(x,.085,z)
   obj.scale.set(.24+.66*(.5+.5*Math.sin(i*7+t*1.3)),.012,.045)
   obj.updateMatrix();waves.current.setMatrixAt(i,obj.matrix)
  }
  waves.current.instanceMatrix.needsUpdate=true
  if(birds.current.visible){
   obj.scale.set(.5,.043,.13)
   for(let i=0;i<8;i++){
    const j=Math.floor(i/2),side=i%2?1:-1,flight=t*.13+j*.09
    const angle=.25+.65*Math.sin(6*t+j)*(.5+.5*Math.sin(1.2*t+j))
    obj.rotation.set(0,0,side*angle)
    obj.position.set(Math.sin(flight)*19+side*.24*Math.cos(angle),8+j*.38+.55*Math.sin(flight*3)+.24*Math.sin(angle),-11-2*j+4*Math.cos(flight))
    obj.updateMatrix();birds.current.setMatrixAt(i,obj.matrix)
   }
   birds.current.instanceMatrix.needsUpdate=true
  }
  if(!lights.current.visible)return
  const mesh=lights.current
  let count=0
  function halo(x:number,y:number,z:number,w:number,h:number,floor=false){
   if(floor)obj.rotation.set(-Math.PI/2,0,0)
   else obj.quaternion.copy(camera.quaternion)
   obj.position.set(x,y,z);obj.scale.set(w,h,1)
   obj.updateMatrix();mesh.setMatrixAt(count++,obj.matrix)
  }
  for(let j=0;j<4;j++){
   const a=Math.PI*(.25+.5*j),x=9.7*Math.sin(a),z=9.7*Math.cos(a)
   halo(x,4.25,z,3,3)
   halo(x,.14,z,5,5,true)
  }
  for(const side of [-1,1]){
   halo(side*6.7,.15,3.4,5,4,true)
   halo(side*6.7,2.74,3.02,4,.74)
  }
  halo(0,2.95,.34,1.9,1.9)
  // Keep the center walkway clear. Fireflies drift away from footsteps.
  const limit=viewport.dpr<1?12:32
  for(let i=0;i<limit;i++){
   const a=i*2.4+t*.034,r=7.4+2*Math.sin(i+t*.22)
   let x=Math.sin(a)*r,z=Math.cos(a)*r
   const dx=x-c.x,dz=z-c.z,away=Math.max(0,1-Math.hypot(dx,dz)/2.7)
   x+=dx*away;z+=dz*away
   const y=1.28+.59*Math.sin(i*14+t*.73)+away
   const size=.095+.24*(.5+.5*Math.sin(i*4+t*1.75))
   halo(x,y,z,size,size)
   halo(x,y,z,size*.45,size*.45)
  }
  mesh.count=count
  ;(mesh.material as T.MeshBasicMaterial).opacity=n*.85
  mesh.instanceMatrix.needsUpdate=true
 })
 return <>
  <points ref={sky} frustumCulled={false}>
   <bufferGeometry><bufferAttribute attach="attributes-position" args={[stars,3]}/></bufferGeometry>
   <pointsMaterial color="#ffefd2" transparent depthWrite={false} fog={false} size={1.65} sizeAttenuation={false}/>
  </points>
  <instancedMesh ref={lights} args={[undefined,undefined,80]} frustumCulled={false}>
   <planeGeometry/><meshBasicMaterial map={glow} color="#ffbf54" blending={T.AdditiveBlending} transparent depthWrite={false}/>
  </instancedMesh>
  <instancedMesh ref={waves} args={[undefined,undefined,32]} frustumCulled={false}>
   <boxGeometry/><meshBasicMaterial color="#aeebee" transparent opacity={.64} depthWrite={false}/>
  </instancedMesh>
  <instancedMesh ref={birds} args={[undefined,undefined,8]} frustumCulled={false}>
   <boxGeometry/><meshBasicMaterial color="#364254"/>
  </instancedMesh>
  <instancedMesh ref={drops} args={[undefined,undefined,16]} frustumCulled={false}>
   <icosahedronGeometry args={[.55,0]}/><meshBasicMaterial color="#6addee"/>
  </instancedMesh>
 </>
}

import * as T from 'three'
import {useMemo,useEffect,Suspense} from 'react'
import {useFrame} from '@react-three/fiber'
import {Detailed,useGLTF} from '@react-three/drei'
import {Physics,RigidBody,CuboidCollider} from '@react-three/rapier'
import {tree} from '../Grove'
import {batch,wood,cream,trim} from '../models'
import {Atmosphere,windows,dusk} from '../Lighting'
import {shared} from '../Property'
import {assetVersion} from '../registry'
import {Plaza,plazaGround} from '../Plaza'
import {Player} from '../Scene'
import {shore,pond,ground,elevation,homes,outline,pathDistance} from './land'
import {stops,Stop} from './stops'
import {IslandProps} from './Props'

function terrain(){
 const geo=new T.PlaneGeometry(302,302,240,240).rotateX(-Math.PI/2)
 const p=geo.attributes.position,colors=[]
 const color=new T.Color(),sand=new T.Color('#f6d696'),trail=new T.Color('#eac18b')
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),y=ground(x,z)
  p.setY(i,y)
  color.set(x< -33?'#77ae65':y>10?'#a8bc70':'#98c96b')
  color.lerp(sand,1-T.MathUtils.smoothstep(Math.min(shore(x,z),83-z,pond(x,z)+9),7,14))
  color.lerp(trail,1-T.MathUtils.smoothstep(pathDistance(x,z),1.45,2.7))
  color.multiplyScalar(.97+.045*Math.sin(2*x+z)+.06*Math.sin(x*.53)*Math.cos(z*.42))
  colors.push(color.r,color.g,color.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 return geo
}

function Sea(){
 const uniforms=useMemo(()=>({time:{value:0},dusk}),[])
 useFrame(({clock})=>{uniforms.time.value=clock.elapsedTime})
 return <mesh rotation-x={-Math.PI/2} position-y={-.24}>
  <planeGeometry args={[950,950]}/>
  <shaderMaterial uniforms={uniforms} vertexShader={`
    varying vec2 p;
    void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `} fragmentShader={`
    varying vec2 p;
    uniform float time,dusk;
    void main(){
      float t=time*.7;
      float wave=sin(p.y*2.9+sin(p.x*.85+t)+t)+sin(p.y*4.8-p.x*.58-t);
      vec3 sea=mix(vec3(.04,.6,.62),vec3(.024,.29,.53),smoothstep(103.,166.,length(p)+wave));
      sea+=smoothstep(1.78,2.,wave)*.32+wave*.021;
      sea=mix(sea,vec3(.58,.86,.98),smoothstep(155.,262.,length(p)));
      gl_FragColor=vec4(sea*mix(vec3(1.),vec3(.065,.12,.26),dusk),1.);
      #include <colorspace_fragment>
    }
  `}/>
 </mesh>
}

function Cottage({home}:{home:typeof homes[number]}){
 const {scene}=useGLTF('/buildings/'+home.asset+'.glb'+assetVersion)
 const models=useMemo(()=>['near','far'].map(k=>{
  const model=scene.getObjectByName(k)!.clone()
  model.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   const slot=o.material.name
   o.material=slot==='glass'?windows:shared(slot==='roof'?home.color:'#ffffff',slot)
   o.castShadow=k==='near'&&slot!=='glass'
   o.receiveShadow=true
  })
  return model
 }),[scene,home])
 return <group position={[home.x,elevation(home.x,home.z),home.z]} rotation-y={home.yaw}>
  <Detailed distances={[0,42]} hysteresis={.1}>{models.map(m=><primitive key={m.uuid} object={m} dispose={null}/>)}</Detailed>
 </group>
}

function scenery(){
 const {b,at,solid,finish}=batch()
 for(const {x,z,yaw} of homes){
  at(x,z,yaw)
  const y=elevation(x,z)
  b(0,y+1.25,2.57,1.62,2.5,.47,wood)
  b(0,y+1.79,2.82,1,.72,.06,'#ffcd66')
  b(.52,y+1,2.86,.13,.13,.13,cream,1)
  b(0,y+.1,2.88,2,.2,.85,trim)
  solid(x,z,5.6,5.6,7,yaw)
 }
 at()
 // Build both decks to the same width as their dry walking surfaces.
 for(const lake of [false,true]){
  const n=lake?24:27,w=lake?3.3:3.6
  if(lake)at(-72,-8,Math.PI/2)
  else at(0,92)
  for(let i=0;i<n;i++){
   b(0,.04,i+.5,w,.24,.98,i%2?wood:'#be8254')
   if(i%3===0||i===n-1)for(const side of [-1,1]){
    b(side*w*.5,-.58,i+.5,.24,3,.24,wood,2)
    b(side*w*.5,.91,i+.5,.27,.12,.27,cream,2)
   }
  }
 }
 at(-24,88)
 for(let i=0;i<5;i++)b(0,1.65+3.3*i,0,6-i*.46,3.3,6-i*.46,i%2?'#cc4934':cream,2)
 b(0,16.6,0,5,.4,5,trim,2)
 b(0,18,0,3,2.6,3,'#ffc43c',2)
 b(0,20.1,0,5,2.3,5,'#b43930',3)
 b(0,1.55,2.87,1.6,3,.34,wood)
 solid(-24,88,5.8,5.8,21)
 at()
 for(const x of [-37,-15,-10,12,19,32,46]){
  const z=86+4*Math.sin(x)
  b(x,3,z,.5,6,.5,wood,2)
  solid(x,z,.55,.55,6)
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4
   b(x+1.47*Math.sin(a),6,z+1.47*Math.cos(a),1.65,.58,4,j%2?'#479a53':'#72b843',1,0,a,.32)
  }
 }
 at(-6,-78)
 b(0,22.6,0,4.6,3.3,4.2,'#ed9841',0,Math.PI/4)
 b(0,22.2,2.13,1.6,2.5,.1,trim)
 solid(-6,-78,4,4,3)
 at()
 for(let j=0;j<11;j++)b(-3+Math.sin(j*6.28/11),21.22,-73+Math.cos(j*6.28/11),.61,.54,.61,'#867874',1)
 b(-3,21.72,-73,1.24,1.8,1.24,'#ffc43c',3)
 solid(-3,-73,1.5,1.5,1)
 b(6,22,-71,.18,2,.18,trim,2)
 b(6,23,-71,.52,2,.52,wood,2,1.24)
 b(5,23.34,-71,.7,.24,.7,trim,2,1.24)
 solid(6,-71,.55,.55,2)
 // Deterministic groves leave the paths and summit clear.
 let seed=8841
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<660;i++){
  const x=rand()*230-115,z=rand()*180-105
 if(Math.hypot(x,z)<18||shore(x,z)<12||pond(x,z)<3||pathDistance(x,z)<3.8||
     homes.some(h=>Math.hypot(x-h.x,z-h.z)<7)||stops.some(s=>Math.hypot(x-s.x,z-s.z)<3.2)||Math.hypot(x,z+76)<19)continue
  const y=elevation(x,z)
  if(x> -34&&rand()<.72){
   const baseY=Math.min(y,elevation(x-.75,z),elevation(x+.75,z),elevation(x,z-.75),elevation(x,z+.75))
   const bushY=baseY+.08
   b(x,bushY,z,2,.96,1.7,'#68a348',1)
   for(let k=0;k<4;k++){
    const fx=x+rand()-.5,fz=z+rand()-.5
    b(fx,Math.min(bushY+.38,elevation(fx,fz)+.45),fz,.26,.28,.24,k%2?cream:'#f7a144',1)
   }
  }else{
   const h=5+rand()*4
   const treeY=Math.min(y,elevation(x-.35,z),elevation(x+.35,z),elevation(x,z-.35),elevation(x,z+.35))
   tree((...args:Parameters<typeof b>)=>{args[1]+=treeY;b(...args)},x,z,h,h*.48,Math.hypot(x,z)<31?'blossom':i%2?'#45865e':'#72a449',i)
   solid(x,z,.8,.8,h)
  }
 }
 for(const s of stops){
  if(s.kind==='sign')solid(s.x,s.z,.8,.45,1.7,s.yaw??0)
  else if(s.kind==='guide')solid(s.x,s.z,.6,.6,1.9)
  else if(s.kind==='guestbook'||s.id==='forest-cabin')solid(s.x,s.z,.65,.65,1.3)
  else if(s.id==='beach-telescope'||s.id==='forest-deck')solid(s.x,s.z,.5,.5,1.6)
  else if(s.id==='hills-cairn')solid(s.x,s.z,.85,.85,1.2)
 }
 const ring=outline(23)
 ring.forEach(([x,z],i)=>{
  const [u,v]=ring[(i+1)%ring.length]
  solid((x+u)/2,(z+v)/2,Math.hypot(u-x,v-z)+.5,1,1.8,-Math.atan2(v-z,u-x))
 })
 return finish(true)
}

export default function Landscape({speaking,onNear}:{speaking:boolean;onNear:(stop:Stop|null)=>void}){
 const {regions,walls,seats,geo}=useMemo(()=>{
  const regions=[plazaGround(true,true),scenery()]
  return {regions,walls:regions.flatMap(r=>r.solids),seats:regions.flatMap(r=>r.seats),geo:terrain()}
 },[])
 useEffect(()=>()=>{for(const r of regions)r.group.traverse(o=>{
  if(o instanceof T.InstancedMesh){o.dispose();o.material.dispose()}
  else if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}
 })},[regions])
 return <>
  <Atmosphere/><Sea/>
  <mesh geometry={geo} receiveShadow><meshStandardMaterial vertexColors/></mesh>
  {regions.map(r=><primitive object={r.group} key={r.group.uuid}/>)}
  <Plaza island/>
  <IslandProps speaking={speaking} onNear={onNear}/>
  <Suspense fallback={null}>{homes.map(h=><Cottage key={h.x} home={h}/>)}</Suspense>
  <Physics gravity={[0,-16,0]}>
   <RigidBody type="fixed" colliders={false}>
    <CuboidCollider args={[180,.5,180]} position={[0,-.5,0]}/>
    {walls.map(([x,z,w,d,h,yaw=0],i)=><CuboidCollider key={i} args={[w/2,h/2,d/2]} position={[x,h/2,z]} rotation={[0,yaw,0]}/>)}
   </RigidBody>
   <Player island walls={walls} seats={seats}/>
  </Physics>
 </>
}
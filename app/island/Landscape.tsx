import * as T from 'three'
import {useMemo,useEffect,Suspense} from 'react'
import {useFrame} from '@react-three/fiber'
import {Detailed,useGLTF} from '@react-three/drei'
import {Physics,RigidBody,CuboidCollider} from '@react-three/rapier'
import {tree} from '../Grove'
import {batch,wood,cream,trim} from '../models'
import {surfaceTile} from '../Surfaces'
import {Atmosphere,windows,dusk} from '../Lighting'
import {shared} from '../Property'
import {assetVersion} from '../registry'
import {Plaza,plazaGround} from '../Plaza'
import {Player} from '../Scene'
import {shore,pond,lake,ground,elevation,homes,outline,pathDistance} from './land'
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
  color.lerp(sand,1-T.MathUtils.smoothstep(Math.min(shore(x,z),83-z,pond(x,z)+9,lake(x,z)+8.5),7,14))
  color.lerp(trail,1-T.MathUtils.smoothstep(pathDistance(x,z),1.45,2.7))
  color.multiplyScalar(.97+.045*Math.sin(2*x+z)+.06*Math.sin(x*.53)*Math.cos(z*.42))
  colors.push(color.r,color.g,color.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 return geo
}

function terrainMaterial(){
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.98,metalness:0})
 material.customProgramCacheKey=()=>'island-rough-terrain-2'
 material.onBeforeCompile=shader=>{
  shader.uniforms.surfaceTile={value:surfaceTile()}
  shader.vertexShader='varying vec3 vIslePos;\nvarying vec3 vIsleNorm;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>',
   '#include <begin_vertex>\nvIslePos=position;\nvIsleNorm=normal;'
  )
  shader.fragmentShader='varying vec3 vIslePos;\nvarying vec3 vIsleNorm;\nuniform sampler2D surfaceTile;\n'+shader.fragmentShader
   .replace(
    '#include <color_fragment>',
    `#include <color_fragment>
    vec4 tileNear=texture2D(surfaceTile,vIslePos.xz*.22);
    vec4 tileFine=texture2D(surfaceTile,vIslePos.xz*.76);
    float slope=1.-clamp(vIsleNorm.y,0.,1.);
    float grassGrain=(tileNear.g-.5)*1.65+(tileFine.g-.5)*1.05;
    float stoneGrain=(tileNear.r-.5)*1.45+(tileFine.r-.5)*.95;
    diffuseColor.rgb*=1.+mix(grassGrain,stoneGrain,smoothstep(.1,.38,slope));
    `
   )
   .replace(
    '#include <roughnessmap_fragment>',
    `#include <roughnessmap_fragment>
    roughnessFactor=clamp(roughnessFactor+(texture2D(surfaceTile,vIslePos.xz*.55).r-.5)*.26,.82,1.);
    `
   )
   .replace(
    '#include <normal_fragment_maps>',
    `#include <normal_fragment_maps>
    float h0=texture2D(surfaceTile,vIslePos.xz*.48).g*.6+texture2D(surfaceTile,vIslePos.xz*1.35).r*.4;
    float hx=texture2D(surfaceTile,(vIslePos.xz+vec2(.06,0.))*.48).g*.6+texture2D(surfaceTile,(vIslePos.xz+vec2(.06,0.))*1.35).r*.4;
    float hz=texture2D(surfaceTile,(vIslePos.xz+vec2(0.,.06))*.48).g*.6+texture2D(surfaceTile,(vIslePos.xz+vec2(0.,.06))*1.35).r*.4;
    normal=normalize(normal+mat3(viewMatrix)*vec3((h0-hx)*3.2,0.,(h0-hz)*3.2));
    `
   )
 }
 return material
}

function grassTuftGeometry(){
 // 5 fanned tapered blades in one geometry for lush single-draw instanced grass.
 const positions:number[]=[],normals:number[]=[]
 const blades=[
  [0,0,0,.22,.68,.04],
  [-.1,.06,1.15,.20,.56,.11],
  [.1,-.05,-1.1,.20,.60,-.10],
  [-.06,-.11,2.25,.18,.48,.08],
  [.08,.09,-2.15,.18,.50,-.09],
 ] as const
 for(const [ox,oz,ang,w,h,lean] of blades){
  const ca=Math.cos(ang),sa=Math.sin(ang)
  const bx=ox-ca*w*.5,bz=oz-sa*w*.5
  const cx=ox+ca*w*.5,cz=oz+sa*w*.5
  const tx=ox+ca*lean-sa*.08,tz=oz+sa*lean+ca*.08
  positions.push(bx,0,bz, cx,0,cz, tx,h,tz)
  const nx=-sa,nz=ca
  normals.push(nx,.35,nz, nx,.35,nz, nx,.65,nz)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 return geo
}

function meadowGrass(){
 const geo=grassTuftGeometry()
 const breeze={value:0}
 const material=new T.MeshStandardMaterial({roughness:.9,metalness:0,side:T.DoubleSide})
 material.customProgramCacheKey=()=>'island-grass-2'
 material.onBeforeCompile=shader=>{
  shader.uniforms.breeze=breeze
  shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>',
   `#include <begin_vertex>
   float tip=clamp(position.y/.65,0.,1.);
   transformed.x+=sin(breeze*1.9+instanceMatrix[3].x*.45+instanceMatrix[3].z*.35)*.16*tip*tip;
   transformed.z+=cos(breeze*1.5+instanceMatrix[3].z*.4)*.08*tip*tip;
   `
  )
 }
 const dummy=new T.Object3D(),tint=new T.Color()
 const placements:[T.Matrix4,T.Color][]=[]
 let seed=4271
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<26000&&placements.length<12000;i++){
  const x=rand()*232-116,z=rand()*214-106
  if(Math.sin(x*.12+Math.cos(z*.09))+Math.cos(z*.13)< -.55)continue
  const edgeShore=shore(x,z),pDist=pond(x,z),lDist=lake(x,z)
  if(edgeShore<9.5||pDist<2.2||lDist<2.5||Math.hypot(x,z)<12.4||pathDistance(x,z)<2.3||
     homes.some(h=>Math.hypot(x-h.x,z-h.z)<5.5)||stops.some(s=>Math.hypot(x-s.x,z-s.z)<2.4))continue
  const y=elevation(x,z)
  if(y<.35||y>20.8)continue
  const gx=elevation(x+.3,z)-elevation(x-.3,z),gz=elevation(x,z+.3)-elevation(x,z-.3)
  if(Math.hypot(gx,gz)/.6>.92)continue
  const baseY=Math.min(y,elevation(x-.22,z),elevation(x+.22,z),elevation(x,z-.22),elevation(x,z+.22))-.03
  dummy.position.set(x,baseY,z)
  dummy.rotation.set(0,rand()*Math.PI*2,0)
  const s=.85+rand()*.65
  dummy.scale.set(s,s*(.85+rand()*.4),s)
  dummy.updateMatrix()
  tint.set(x< -33?(rand()>.45?'#4d9142':'#61a34d'):y>10?(rand()>.45?'#8aad4e':'#9db95f'):(rand()>.45?'#6fb449':'#84c553'))
  tint.multiplyScalar(.88+rand()*.2)
  placements.push([dummy.matrix.clone(),tint.clone()])
 }
 const mesh=new T.InstancedMesh(geo,material,placements.length)
 placements.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
 mesh.instanceMatrix.needsUpdate=true
 if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 mesh.receiveShadow=true
 mesh.frustumCulled=false
 mesh.onBeforeRender=()=>{breeze.value=performance.now()*.0014}
 return mesh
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
 const {b,at,solid,finish,seats}=batch()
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
 // Build waterfront piers matching dry walking surfaces on beach, forest pond, and east lake.
 for(const [px,pz,yaw,n,w] of [[0,92,0,27,3.6],[-72,-8,Math.PI/2,24,3.3],[51.5,12,Math.PI/2,11,3.0]] as const){
  at(px,pz,yaw)
  for(let i=0;i<n;i++){
   b(0,.04,i+.5,w,.24,.98,i%2?wood:'#be8254')
   if(i%3===0||i===n-1)for(const side of [-1,1]){
    b(side*w*.5,-.58,i+.5,.24,3,.24,wood,2)
    b(side*w*.5,.91,i+.5,.27,.12,.27,cream,2)
   }
  }
 }
 at(51.2,8.2,Math.PI/2)
 const benchY=elevation(51.2,8.2)
 b(0,benchY+.44,0,2.2,.12,.72,wood)
 b(0,benchY+.82,-.3,2.2,.52,.1,wood)
 for(const side of [-.8,.8])b(side,benchY+.22,0,.14,.44,.58,trim)
 solid(51.2,8.2,2.3,.9,1.2,Math.PI/2)
 seats.push([51.2,8.2,Math.PI/2,.44])
 at()
 // Shoreline rocks, cattail reeds, and lily pads around both inland water basins.
 const waterDetails:[number,number,number,number][]=[
  [-60,-8,10,8],
  [71,12,17,14],
 ]
 for(let w=0;w<waterDetails.length;w++){
  const [cx,cz,rx,rz]=waterDetails[w]
  for(let i=0;i<14;i++){
   const a=i*Math.PI/7+.25*w
   const px=cx+Math.cos(a)*(rx+.6),pz=cz+Math.sin(a)*(rz+.6)
   if(Math.abs(pz-12)<2&&px>49&&px<64)continue
   if(Math.abs(pz+8)<2&&px>-73&&px<-48)continue
   const sy=elevation(px,pz)
   if(i%2===0){
    b(px,sy+.14,pz,.95+.3*(i%3),.48,.82,'#8d877a',4,0,a)
   }else{
    for(let k=-1;k<=1;k++){
     b(px+k*.18,sy+.42,pz+k*.12,.06,.95+.15*Math.abs(k),.06,'#679441',2,.06*k)
     if(k===0)b(px,sy+.78,pz,.12,.26,.12,'#6b3f29',2)
    }
   }
  }
  for(let i=0;i<6;i++){
   const a=i*1.05+.5+w,lx=cx+Math.cos(a)*(rx*.45),lz=cz+Math.sin(a)*(rz*.45)
   b(lx,-.21,lz,1.1,.05,1.1,'#5ba44f',2)
   if(i%2===0)b(lx+.12,-.16,lz-.08,.24,.12,.24,w?cream:'#f4a2b8',1)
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
 if(Math.hypot(x,z)<18||shore(x,z)<12||Math.min(pond(x,z),lake(x,z))<3||pathDistance(x,z)<3.8||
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
 const {regions,walls,seats,geo,groundMat,grass}=useMemo(()=>{
  const regions=[plazaGround(true,true),scenery()]
  return {regions,walls:regions.flatMap(r=>r.solids),seats:regions.flatMap(r=>r.seats),geo:terrain(),groundMat:terrainMaterial(),grass:meadowGrass()}
 },[])
 useEffect(()=>()=>{
  geo.dispose()
  groundMat.dispose()
  grass.geometry.dispose()
  ;(grass.material as T.Material).dispose()
  for(const r of regions)r.group.traverse(o=>{
  if(o instanceof T.InstancedMesh){o.dispose();o.material.dispose()}
  else if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}
 })},[regions,geo,groundMat,grass])
 return <>
  <Atmosphere/><Sea/>
  <mesh geometry={geo} material={groundMat} receiveShadow/>
  <primitive object={grass}/>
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
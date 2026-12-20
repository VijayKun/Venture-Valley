import {Interior} from './Interior'
import {lighthouse,wreck} from './maritime'
import {CoastDetails} from './CoastPlay'
import {headlands,coconut} from './headlands'
import {innerShore,innerDistance,outerDistance} from './land'
import {Wonders} from './Wonders'
import {Fauna} from './Fauna'
import {Residents} from './Residents'
import * as T from 'three'
import {useMemo,useEffect,useRef,Suspense} from 'react'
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

import {winter} from './season'
import {Campfires,hearths} from './Campfires'
import {details} from './details'
import {control} from '../data'
import {Moments} from './MomentProps'

// Start all distinct models together while the scene and physics initialize.
const homeUrl = (asset: string) => '/buildings/' + asset + '.glb' + assetVersion
for (const asset of new Set(homes.map(home => home.asset))) useGLTF.preload(homeUrl(asset))
import {Life} from './Life'
import {decorations} from './decorations'
import {WinterEffects} from './WinterEffects'

const snowyRoof=new T.MeshStandardMaterial({color:'#833d39',flatShading:true})
snowyRoof.onBeforeCompile=s=>{
 s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`
  #include <normal_fragment_maps>
  float up=inverseTransformDirection(normal,viewMatrix).y;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.91,1.),smoothstep(.19,.58,up));
 `)
}

function terrain(){
 const geo=new T.PlaneGeometry(436,436,284,284).rotateX(-Math.PI/2)
 const p=geo.attributes.position,colors=[]
 const bedrock=new T.Color(winter?'#8e91a0':'#877766')
 const color=new T.Color(),sand=new T.Color(winter?'#e6e6df':'#f6d696'),trail=new T.Color(winter?'#b99d89':'#eac18b')
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),y=ground(x,z)
  if(y<=-1.79){p.setY(i,y);colors.push(.1,.25,.25);continue}
  p.setY(i,y)
  color.set(winter?(x< -33?'#c0d7e6':y>10?'#d8e8ff':'#e1edf5'):x< -33?'#77ae65':y>10?'#a8bc70':'#98c96b')
  color.lerp(sand,1-T.MathUtils.smoothstep(Math.min(shore(x,z),Math.max(83-z,Math.abs(x)-37),pond(x,z)+9,lake(x,z)+8.5),7,14))
  const mottling=Math.sin(x*.49+Math.cos(z*.45))*Math.cos(z*.67+x*.23)
  color.lerp(trail,1-T.MathUtils.smoothstep(pathDistance(x,z)+mottling*.34,1.14,3.02))
  color.multiplyScalar(1+.065*mottling)
  if(y>1){
   const slope=Math.hypot(ground(x+.6,z)-ground(x-.6,z),ground(x,z+.6)-ground(x,z-.6))
   color.lerp(bedrock,T.MathUtils.smoothstep(slope,.57,.93)*(.4+.17*mottling)*T.MathUtils.smoothstep(pathDistance(x,z),1.6,4))
  }
  color.multiplyScalar(.97+.045*Math.sin(2*x+z)+.06*Math.sin(x*.53)*Math.cos(z*.42))
  colors.push(color.r,color.g,color.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 // Skip fully submerged triangles. Leave a fringe below the animated sea.
 const indices=geo.index!,kept=[]
 for(let i=0;i<indices.count;i+=3){
  const a=indices.getX(i),b=indices.getX(i+1),c=indices.getX(i+2)
  if(Math.max(p.getY(a),p.getY(b),p.getY(c))> -1.75)kept.push(a,b,c)
 }
 geo.setIndex(kept)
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
      vec3 sea=mix(vec3(.04,.6,.62),vec3(.024,.29,.53),smoothstep(143.,239.,length(p)+wave));
      sea+=smoothstep(1.78,2.,wave)*.32+wave*.021;
      sea=mix(sea,vec3(.58,.86,.98),smoothstep(212.,325.,length(p)));
      gl_FragColor=vec4(sea*mix(vec3(1.),vec3(.065,.12,.26),dusk),1.);
      #include <colorspace_fragment>
    }
  `}/>
 </mesh>
}

function Cottage({home}:{home:typeof homes[number]}){
 const {scene}=useGLTF(homeUrl(home.asset))
 const models=useMemo(()=>['near','far'].map(k=>{
  const model=scene.getObjectByName(k)!.clone()
  model.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   const slot=o.material.name
   o.material=slot==='glass'?windows:winter&&slot==='roof'?snowyRoof:shared(slot==='roof'?home.color:'#ffffff',slot)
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
  b(0,y+1.25,2.57,1.62,2.5,.47,'#342320')
  // Recessed sill and warm floorboards visible as the door opens.
  for(let i=0;i<4;i++)b(0,y+.25+i*.078,2.813,1.46-.18*i,.074,.013,i%2?'#a8663c':'#834835')
  b(0,y+.1,2.88,2.28,.2,.85,trim)
  b(0,y+.058,3.48,2.52,.116,.42,'#94857b')
  for(const side of [-1,1]){
   b(side*.85,y+1.33,2.83,.16,2.66,.21,trim)
   b(side*1.2,y+2.44,2.83,.4,.18,.4,trim,3)
   b(side*2.22,y+1.69,2.53,.16,3.39,.18,trim)
  }
  // Small, distinctive porch displays built into the existing scenery batch.
  const color=x<0?'#488c61':'#386487'
  b(1.68,y+.35,3,.53,.7,.53,'#aa6044',2)
  if(x===13){
   b(1.68,y+1.38,3,.07,2.1,.07,trim,2)
   for(let j=0;j<3;j++)b(1.68,y+.68+j*.14,3,.64,.13,.64,cream,2)
  }else if(x===-12||x===-14){
   for(let j=-1;j<2;j++)b(1.68+j*.2,y+.86,3,.32,.56,.35,color,1,-j*.4)
   b(1.68,y+1.19,3,.26,.26,.26,'#ffb351',1)
  }else{
   for(let j=0;j<3;j++)b(1.68,y+.77+j*.13,3,.59,.12,.42,j===1?cream:color,0,0,j*.22)
  }
  b(0,y+2.68,2.85,2.98,.18,.95,trim)
  b(0,y+2.83,2.85,3.12,.17,1.07,winter?'#e9f3fe':'#92573c',0,0,0,.08)
  solid(x,z,5.6,5.6,7,yaw)
 }
 at()
 // Low cover at the rabbit's retreat, clear of the village path.
 for(let i=-1;i<=1;i++){
  b(-7.6+i*.58,.36,20.42,.97,.89,.88,'#477e59',1)
  if(winter)b(-7.6+i*.58,.7,20.42,.86,.37,.84,'#e7f2ff',1)
 }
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
 if(winter)b(0,benchY+1.13,-.3,2.26,.11,.18,'#e6f3ff')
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
    if(winter)b(px,sy+.3,pz,.85+.3*(i%3),.28,.76,'#edf6ff',4,0,a)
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
 lighthouse({at,b,solid})
 wreck({at,b,solid})
 for(const x of [-37,-15,-10,12,19,32,46]){
  coconut({at,b,solid},x,86+4*Math.sin(x),x)
 }
 at(-6,-78)
 b(0,22.6,0,4.6,3.3,4.2,'#ed9841',0,Math.PI/4)
 b(0,22.2,2.13,1.6,2.5,.1,trim)
 solid(-6,-78,4,4,3)
 at()
 hearths({at,b})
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
 if(Math.hypot(x,z)<18||innerShore(x,z)<12||Math.min(pond(x,z),lake(x,z))<3||innerDistance(x,z)<3.8||
     homes.some(h=>Math.hypot(x-h.x,z-h.z)<7)||stops.some(s=>!['forest-swing','village-mail','village-snow'].includes(s.id)&&Math.hypot(x-s.x,z-s.z)<3.2)||Math.hypot(x,z+76)<19)continue
  const y=elevation(x,z)
  if(x> -34&&rand()<.72){
   const baseY=Math.min(y,elevation(x-.75,z),elevation(x+.75,z),elevation(x,z-.75),elevation(x,z+.75))
   const bushY=baseY+.08
   if(winter)b(x,bushY+.22,z,1.96,.78,1.64,'#eaf5ff',1)
   b(x,bushY,z,2,.96,1.7,'#68a348',1)
   for(let k=0;k<4;k++){
    const fx=x+rand()-.5,fz=z+rand()-.5
    b(fx,Math.min(bushY+.38,elevation(fx,fz)+.45),fz,.26,.28,.24,k%2?cream:'#f7a144',1)
   }
  }else{
   const h=4.25+rand()*5.3
   if(outerDistance(x,z)<3.4)continue
   const treeY=Math.min(y,elevation(x-.35,z),elevation(x+.35,z),elevation(x,z-.35),elevation(x,z+.35))
   tree((...args:Parameters<typeof b>)=>{args[1]+=treeY;b(...args)},x,z,h,h*(.42+.074*Math.sin(i)),winter?'winter':Math.hypot(x,z)<31?'blossom':i%2?'#45865e':'#72a449',i)
   for(let j=0;j<3;j++){
    const a=j*2.1+i*1.73
    const u=x+.27*Math.sin(a),v=z+.27*Math.cos(a)
    b(u,elevation(u,v)+.18,v,.21,.91,.26,'#795143',8,0,a,-.67)
   }
   solid(x,z,.8,.8,h)
  }
 }
 headlands({at,b,solid})
 at()
 details({at,b,solid})
 // Existing grove tree 594 supports the swing.
 b(-42.14,3.68,-7,3.85,.24,.28,wood)
 b(-41.78,3.23,-7,1.62,.14,.19,wood,0,-.61)
 at(4.1,16.9)
 b(0,.77,0,.2,1.54,.2,wood)
 b(0,1.57,0,.84,.69,.68,'#ad2736')
 b(0,1.97,0,1,.16,.84,winter?'#edf6ff':trim)
 b(0,1.69,-.35,.64,.098,.06,trim)
 b(0,1.69,.35,.64,.098,.06,trim)
 b(.47,1.96,0,.08,.82,.08,trim)
 b(.65,2.28,0,.42,.19,.11,'#ffc43c')
 solid(4.1,16.9,.79,.68,1.9)
 at()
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

// Inside the shared asset/physics boundary. The second frame confirms that
// the renderer has drawn the committed scene after player placement.
function FirstIslandFrame({onReady}:{onReady:()=>void}){
 const frames=useRef(0)
 useFrame(({gl})=>{
  if(frames.current>=2 || control.warp || gl.getContext().isContextLost())return
  if(++frames.current===2)onReady()
 })
 return null
}

export default function Landscape({speaking,onNear,onReady,witness}:{witness:React.Dispatch<Stop>;onReady:()=>void;speaking:boolean;onNear:(stop:Stop|null)=>void}){
 const {regions,walls,seats,geo,groundMat,grass}=useMemo(()=>{
  const regions=[plazaGround(true,true,winter),scenery(),...(winter?[decorations()]:[])]
  return {regions,walls:regions.flatMap(r=>r.solids),seats:regions.flatMap(r=>r.seats),geo:terrain(),groundMat:terrainMaterial(),grass:winter?null:meadowGrass()}
 },[])
 useEffect(()=>()=>{
  geo.dispose()
  groundMat.dispose()
  grass?.geometry.dispose()
  ;(grass?.material as T.Material|undefined)?.dispose()
  for(const r of regions)r.group.traverse(o=>{
  if(o instanceof T.InstancedMesh){o.dispose();o.material.dispose()}
  else if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}
 })},[regions,geo,groundMat,grass])
 return <>
  <Atmosphere/><Wonders walls={walls} witness={witness}/><Sea/><Residents/><Fauna walls={walls}/><Life/><Campfires/><Moments/><CoastDetails/><Interior/>
  <mesh geometry={geo} material={groundMat} receiveShadow/>
  {grass&&<primitive object={grass}/>}
  {winter&&<WinterEffects/>}
  {regions.map(r=><primitive object={r.group} key={r.group.uuid}/>)}
  <Plaza island winter={winter}/>
  <IslandProps speaking={speaking} onNear={onNear}/>
  <Suspense fallback={null}>
  {homes.map(h=><Cottage key={h.x} home={h}/>)}
  <Physics gravity={[0,-16,0]}>
   <RigidBody type="fixed" colliders={false}>
    <CuboidCollider args={[238,.5,238]} position={[0,-.5,0]}/>
    {walls.map(([x,z,w,d,h,yaw=0],i)=><CuboidCollider key={i} args={[w/2,h/2,d/2]} position={[x,h/2,z]} rotation={[0,yaw,0]}/>)}
   </RigidBody>
   <Player island walls={walls} seats={seats}/>
   <FirstIslandFrame onReady={onReady}/>
  </Physics>
  </Suspense>
 </>
}
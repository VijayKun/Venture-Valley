import {useEffect,useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'
import {control as c,plot,Product,streets,useWorld} from './data'
import {assetFor} from './registry'
import {dusk} from './Lighting'
import {radial} from './ValleyDetails'

// One batch for moving details and one additive batch for nearby lanterns.
export function StreetLife({lamps,products}:{lamps:number[][],products:Product[]}){
 const parts=useRef<T.InstancedMesh>(null!),lights=useRef<T.InstancedMesh>(null!)
 const glow=useMemo(radial,[])
 useEffect(()=>()=>glow.dispose(),[glow])
 const roofs=useMemo(()=>products.map(p=>({...plot(p),height:assetFor(p).height})),[products])
 const {base,obj,tint}=useMemo(()=>({base:new T.Object3D(),obj:new T.Object3D(),tint:new T.Color()}),[])
 const last=useRef(-1)
 useFrame(({clock,camera})=>{
  const t=clock.elapsedTime,night=dusk.value,low=useWorld.getState().quality==='Low'
  const l=lights.current
  l.visible=night>.08
  if(l.visible){
   let n=0
   for(const [x,y,z] of lamps){
    if((x-c.x)**2+(z-c.z)**2>42**2||y>4||n>=128)continue
    obj.position.set(x,y,z);obj.quaternion.copy(camera.quaternion);obj.scale.set(3,3,1)
    obj.updateMatrix();l.setMatrixAt(n++,obj.matrix)
    obj.position.y=.13;obj.rotation.set(-Math.PI/2,0,0);obj.scale.set(5,5,1)
    obj.updateMatrix();l.setMatrixAt(n++,obj.matrix)
   }
   l.count=n;l.instanceMatrix.needsUpdate=true
   ;(l.material as T.MeshBasicMaterial).opacity=night*.92
  }
  if(t-last.current<(low?1/20:1/40))return
  last.current=t
  const mesh=parts.current
  let n=0
  function origin(x:number,y:number,z:number,yaw=0){
   base.position.set(x,y,z);base.rotation.set(0,yaw,0);base.updateMatrix()
  }
  function box(x:number,y:number,z:number,w:number,h:number,d:number,color:number,roll=0,pitch=0){
   if(n>=512)return
   obj.position.set(x,y,z);obj.rotation.set(pitch,0,roll);obj.scale.set(w,h,d)
   obj.updateMatrix();obj.matrix.premultiply(base.matrix)
   mesh.setMatrixAt(n,obj.matrix);mesh.setColorAt(n++,tint.setHex(color))
  }
  // Cats follow the plaza paving and the same curves used to draw the streets.
  function cat(x:number,z:number,yaw:number,i:number,gait:number){
   if((x-c.x)**2+(z-c.z)**2>26**2)return
   const fur=[0xd78139,0x534450,0xd8af86][i%3],cream=0xffebd2
   origin(x,i===0 ? .14:.06,z,yaw)
   const bob=.018*Math.abs(gait)
   box(0,.32+bob,0,.31,.31,.58,fur)
   box(0,.54+bob,.28,.39,.35,.33,fur)
   box(0,.46+bob,.455,.21,.12,.04,cream)
   box(0,.49+bob,.48,.06,.05,.04,0x934449)
   for(const s of [-1,1]){
    box(s*.13,.745+bob,.28,.108,.15,.135,fur,-s*.16)
    box(s*.095,.57+bob,.45,.05,.069,.03,0x201922)
    for(const j of [-1,1]){
     const a=s*j*gait
     box(s*.103,.148,j*.19+a*.056,.087,.24,.1,fur,0,-a*.45)
     box(s*.103,.05,j*.19+a*.1+.02,.098,.09,.135,cream)
    }
   }
   const tail=.38*Math.sin(t*2+i)
   box(0,.45,-.33,.085,.39,.09,fur,tail,-.49)
   box(-.23*Math.sin(tail),.669,-.449,.09,.135,.1,cream,tail)
  }
  const a=t*.26
  cat(3.85*Math.sin(a),6.75+.56*Math.cos(a),Math.atan2(3.85*Math.cos(a),-.56*Math.sin(a)),0,Math.sin(t*10))
  streets.forEach(({points,d},i)=>{
   if(d<0)return
   const p=t*.038+i*1.87,u=(.5+.36*Math.sin(p))*(points.length-1),k=Math.floor(u)
   const [x,z]=points[k],dx=points[k+1][0]-x,dz=points[k+1][1]-z
   cat(x+dx*(u-k),z+dz*(u-k),Math.atan2(dx,dz)+(Math.cos(p)<0?Math.PI:0),i,Math.sin(t*9+i)*Math.min(1,4*Math.abs(Math.cos(p))))
  })
  if(night<.72){
   for(let i=0;i<(low?8:18);i++){
    const p=i*2.39+t*.27,r=i<6?6.3:18+i*4
    const x=r*Math.cos(i*2.37)+Math.sin(p*3),z=r*Math.sin(i*2.37)+Math.cos(p*2)
    if((x-c.x)**2+(z-c.z)**2>21**2)continue
    origin(x,1.37+.32*Math.sin(p*5),z,p)
    const flap=.85+.63*Math.sin(17*t+i)
    for(const side of [-1,1])box(side*.084*Math.cos(flap),.084*Math.sin(flap),0,.17,.025,.14,[0xffaf2f,0x62cfff,0xf88fae][i%3],side*flap)
    box(0,0,0,.027,.042,.18,0x5c3c48)
   }
   for(let i=0;i<7;i++){
    const angle=t*.31+i*.19,x=(i%2?1:-1)*(48+30*Math.sin(angle)),z=3*Math.cos(angle)+i*.35
    if((x-c.x)**2+(z-c.z)**2>48**2)continue
    origin(x,4.9+.59*Math.sin(t+i),z,Math.atan2((i%2?1:-1)*30*Math.cos(angle),-3*Math.sin(angle)))
    box(0,0,0,.16,.14,.42,0xfff9e0)
    box(0,0,.23,.08,.064,.14,0xfba231)
    const flap=.25+.68*Math.sin(t*6+i)
    for(const side of [-1,1])box(side*.25*Math.cos(flap),.25*Math.sin(flap),0,.5,.047,.18,0xf8f2dd,side*flap)
   }
  }
  for(const {x,z,height,yaw} of roofs){
   if((x-c.x)**2+(z-c.z)**2>(low?29:47)**2)continue
   origin(x,height,z,yaw)
   box(0,-.4,0,.07,4.6,.07,0x765646)
   box(0,1.96,0,.17,.17,.17,0xffbc46)
   for(let j=0;j<6;j++)box(.095+j*.18,1.51+.049*Math.sin(t*4-j),.13*Math.sin(t*4-j*.7),.2,.65-j*.092,.115,j===1?0xfff6cc:0xe85736)
  }
  mesh.count=n;mesh.instanceMatrix.needsUpdate=true
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 })
 return <>
  <instancedMesh ref={parts} args={[undefined,undefined,512]} frustumCulled={false}>
   <boxGeometry/><meshStandardMaterial flatShading/>
  </instancedMesh>
  <instancedMesh ref={lights} args={[undefined,undefined,128]} frustumCulled={false}>
   <planeGeometry/><meshBasicMaterial map={glow} color="#ffbd56" transparent blending={T.AdditiveBlending} depthWrite={false}/>
  </instancedMesh>
 </>
}

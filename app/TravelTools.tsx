import {Bike,Armchair} from 'lucide-react'
import {useEffect} from 'react'
import * as T from 'three'
import {control,useWorld,set} from './data'
import {batch} from './models'
import type {trailRig} from './TrailRig'

export function rest(){
  const s=useWorld.getState()
  if(s.seat)set({sit:!s.sit,ride:false})
 }
export function TravelTools({allowCycle=true}:{allowCycle?:boolean}={}){
 const swimming=useWorld(s=>s.swimming)
 const ride=useWorld(s=>s.ride),seat=useWorld(s=>s.seat),sit=useWorld(s=>s.sit)
 function bike(){control.brake=false;if(useWorld.getState().swimming)return;set({ride:!useWorld.getState().ride,sit:false})}
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||useWorld.getState().panel)return
   if(allowCycle&&e.code==='KeyB')bike()
   if(e.code==='KeyF')rest()
  }
  window.addEventListener('keydown',key)
  return ()=>{control.brake=false;window.removeEventListener('keydown',key)}
 },[allowCycle])
 if(swimming)return <span className="swimming">Swimming</span>
 return <>
  {allowCycle&&<button className="cycle" title={ride?'Dismount (B)':'Ride bike (B)'} aria-pressed={ride} onClick={bike}><Bike size={23}/></button>}
  {allowCycle&&ride&&<button className="brake" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);control.brake=true}} onLostPointerCapture={()=>control.brake=false}>Brake</button>}
  {seat&&<button className="primary place seat" onClick={rest}><Armchair size={18}/>{sit?'Stand up':'Sit'} <kbd>F</kbd></button>}
 </>
}

// The rider and bike share the player collider. Only the visual rig moves onto the seat.
export function transport(rig:ReturnType<typeof trailRig>){
 const {b,finish}=batch(),frame='#e44a30',dark='#283244',metal='#e0d8bf'
 function bar(z:number,y:number,v:number,u:number,r:number,color:string){
  b(0,(y+u)/2,(z+v)/2,r,Math.hypot(u-y,v-z),r,color,2,0,0,Math.atan2(v-z,u-y))
 }
 for(const z of [-.47,.69]){
  b(0,.36,z,.1,.17,.1,metal,2,0,0,Math.PI/2)
  bar(z,.36,z<0?0:.5,.81,.055,frame)
  bar(z,.36,.12,.39,.045,frame)
 }
 bar(0,.81,.12,.39,.07,frame)
 bar(.12,.39,.5,.76,.08,frame)
 bar(0,.73,.5,.76,.06,frame)
 bar(.5,.76,.4,1.13,.047,metal)
 const grips=batch()
 grips.b(0,0,0,.83,.046,.052,metal)
 for(const side of [-1,1])grips.b(side*.34,0,0,.18,.064,.064,dark)
 b(0,.81,0,.31,.09,.34,dark)
 b(0,1.05,.51,.13,.13,.11,'#ffcd66',1)
 b(0,.73,-.19,.12,.09,.08,frame)
 const bike=finish().group
 const bars=grips.finish().group
 bars.position.set(0,1.13,.4);bike.add(bars)
 const tire=new T.TorusGeometry(.295,.047,6,24),rim=new T.TorusGeometry(.245,.017,5,24)
 const rubber=new T.MeshStandardMaterial({color:dark}),steel=new T.MeshStandardMaterial({color:metal})
 const wheels=[-.47,.69].map(z=>{
  const w=new T.Group()
  w.position.set(0,.36,z)
  for(const m of [new T.Mesh(tire,rubber),new T.Mesh(rim,steel)]){
   m.rotation.y=Math.PI/2;w.add(m)
  }
  const spokes=batch()
  for(let j=0;j<5;j++)spokes.b(0,0,0,.017,.49,.017,metal,0,0,0,j*Math.PI/5)
  w.add(spokes.finish().group)
  bike.add(w)
  return w
 })
 const legs=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),12)
 legs.frustumCulled=false
 const stamp=new T.Object3D()
 for(let i=0;i<8;i++)legs.setColorAt(i,new T.Color(['#334467','#334467','#884532',dark][i%4]))
 for(let i=8;i<12;i++)legs.setColorAt(i,new T.Color(i<10?metal:dark))
 const group=new T.Group()
 group.add(legs,bike)
 function part(i:number,x:number,y:number,z:number,w:number,h:number,d:number,a=0){
  stamp.position.set(x,y,z);stamp.rotation.x=a;stamp.scale.set(w,h,d)
  stamp.updateMatrix();legs.setMatrixAt(i,stamp.matrix)
 }
 const {damp,smoothstep}=T.MathUtils
 let phase=0,blend=0,offsetX=0,offsetZ=0,cadence=0,lean=0,steer=0,mount=0
 function update(model:T.Group,step:number,dt:number,seat:number[]|null,ride:boolean,speed:number,turn:number,pushing:boolean){
  const on=ride||!!seat
  bike.visible=ride
  group.visible=on
  rig.legs.forEach(l=>l.visible=!on)
  const rise=ride ? .39:seat?.[3]??0
  blend=damp(blend,rise,14,dt)
  offsetX=damp(offsetX,seat?seat[0]-model.position.x:0,16,dt)
  offsetZ=damp(offsetZ,seat?seat[1]-model.position.z:0,16,dt)
  model.position.x+=offsetX;model.position.z+=offsetZ;model.position.y+=blend
  mount=damp(mount,ride?1:0,15,dt)
  rig.root.position.x=0
  rig.root.rotation.x=0
  if(!ride)cadence=lean=steer=0
  if(!on)return
  if(seat){
   const turn=seat[2]-Math.PI-model.rotation.y
   model.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-15*dt))
  }
  group.position.copy(model.position);group.position.y-=blend
  rig.left.rotation.x=rig.right.rotation.x=-.62
  rig.left.rotation.z=.25;rig.right.rotation.z=-.25
  if(ride){
   // Tires roll with distance. A freewheel lets the cranks slow down independently.
   const rolling=smoothstep(speed,.08,3.5)
   const rpm=pushing?rolling*(48+42*Math.min(speed/12,1)):0
   cadence=damp(cadence,rpm*Math.PI/30,pushing?7:11,dt)
   phase=(phase+cadence*dt)%(2*Math.PI)
   for(const wheel of wheels)wheel.rotation.x=(wheel.rotation.x+step/.342)%(2*Math.PI)
   steer=damp(steer,.32*Math.tanh(turn*.31),12,dt)
   lean=damp(lean,-.245*Math.tanh(turn*.36)*smoothstep(speed,.4,7),9,dt)
   wheels[1].rotation.order='YXZ'
   wheels[1].rotation.y=bars.rotation.y=steer
   const effort=cadence/10
   const sway=.023*Math.sin(phase)*effort
   rig.root.rotation.z=lean+sway
   rig.root.rotation.x=.075*mount
   rig.root.position.x=blend*Math.sin(lean)
   rig.root.position.y=.012*effort*Math.cos(2*phase)-blend*(1-Math.cos(lean))
   rig.head.rotation.z=-lean*.5-sway
   rig.head.rotation.x=-.075*mount
   rig.head.rotation.y=.52*steer
   rig.left.rotation.x=-(1.02+steer*.55)*mount
   rig.right.rotation.x=-(1.02-steer*.55)*mount
   rig.left.rotation.z=rig.right.rotation.z=0
  }
  group.rotation.set(0,model.rotation.y+Math.PI,lean,'YXZ')
  legs.count=ride?12:8
  for(let j=0;j<2;j++){
   const x=(j?1:-1)*.18,a=phase+j*Math.PI,i=j*4
   const hip=.51+blend,foot=ride ? .5+.126*Math.cos(a):.23
   const toe=ride ? .105+.126*Math.sin(a):.36
   let kneeY=hip,kneeZ=toe
   if(ride){
    // Solve two equal leg segments from the saddle to the moving pedal.
    const drop=hip-foot,distance=Math.hypot(drop,toe)
    const bend=Math.sqrt(Math.max(0,.295**2-distance**2/4))/Math.max(distance,.001)
    kneeY=(hip+foot)/2+toe*bend
    kneeZ=toe/2+drop*bend
    part(8+j,x,.39+.063*Math.cos(a),.105+.063*Math.sin(a),.043,.15,.045,a)
    part(10+j,x,foot-.116,toe+.014,.275,.04,.14)
   }
   part(i,x,(hip+kneeY)/2,kneeZ/2,.21,Math.hypot(hip-kneeY,kneeZ)+.1,.205,Math.atan2(kneeZ,kneeY-hip))
   part(i+1,x,(foot+kneeY)/2,(toe+kneeZ)/2,.19,Math.hypot(kneeY-foot,kneeZ-toe)+.05,.19,Math.atan2(kneeZ-toe,kneeY-foot))
   part(i+2,x,foot,toe+.05,.23,.16,.32)
   part(i+3,x,foot-.085,toe+.05,.23,.04,.32)
  }
  legs.instanceMatrix.needsUpdate=true
 }
 function dispose(){
  group.traverse(o=>{if(o instanceof T.InstancedMesh){o.dispose();o.material.dispose()}})
  legs.geometry.dispose();tire.dispose();rim.dispose();rubber.dispose();steel.dispose()
 }
 return {group,update,dispose}
}

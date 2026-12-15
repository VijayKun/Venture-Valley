import {Bike,Armchair} from 'lucide-react'
import {useEffect} from 'react'
import * as T from 'three'
import {useWorld,set} from './data'
import {batch} from './models'
import type {trailRig} from './TrailRig'

export function TravelTools(){
 const ride=useWorld(s=>s.ride),seat=useWorld(s=>s.seat),sit=useWorld(s=>s.sit)
 function bike(){set({ride:!useWorld.getState().ride,sit:false})}
 function rest(){
  const s=useWorld.getState()
  if(s.seat)set({sit:!s.sit,ride:false})
 }
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||useWorld.getState().panel)return
   if(e.code==='KeyB')bike()
   if(e.code==='KeyF')rest()
  }
  window.addEventListener('keydown',key)
  return ()=>window.removeEventListener('keydown',key)
 },[])
 return <>
  <button className="cycle" title={ride?'Dismount (B)':'Ride bike (B)'} aria-pressed={ride} onClick={bike}><Bike size={23}/></button>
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
 b(0,1.13,.4,.83,.046,.052,metal)
 for(const side of [-1,1])b(side*.34,1.13,.4,.18,.064,.064,dark)
 b(0,.81,0,.31,.09,.34,dark)
 b(0,1.05,.51,.13,.13,.11,'#ffcd66',1)
 b(0,.73,-.19,.12,.09,.08,frame)
 const bike=finish().group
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
 const legs=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),8)
 legs.frustumCulled=false
 const stamp=new T.Object3D()
 for(let i=0;i<8;i++)legs.setColorAt(i,new T.Color(['#334467','#334467','#884532',dark][i%4]))
 const group=new T.Group()
 group.add(legs,bike)
 function part(i:number,x:number,y:number,z:number,w:number,h:number,d:number,a=0){
  stamp.position.set(x,y,z);stamp.rotation.x=a;stamp.scale.set(w,h,d)
  stamp.updateMatrix();legs.setMatrixAt(i,stamp.matrix)
 }
 let phase=0,blend=0,offsetX=0,offsetZ=0
 function update(model:T.Group,step:number,dt:number,seat:number[]|null,ride:boolean){
  const on=ride||!!seat
  bike.visible=ride
  group.visible=on
  rig.legs.forEach(l=>l.visible=!on)
  const rise=ride ? .39:seat?.[3]??0
  blend=T.MathUtils.damp(blend,rise,14,dt)
  offsetX=T.MathUtils.damp(offsetX,seat?seat[0]-model.position.x:0,16,dt)
  offsetZ=T.MathUtils.damp(offsetZ,seat?seat[1]-model.position.z:0,16,dt)
  model.position.x+=offsetX;model.position.z+=offsetZ;model.position.y+=blend
  if(!on)return
  if(seat){
   const turn=seat[2]-Math.PI-model.rotation.y
   model.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-15*dt))
  }
  group.position.copy(model.position);group.position.y-=blend
  group.rotation.y=model.rotation.y+Math.PI
  rig.left.rotation.x=rig.right.rotation.x=ride?-1.02:-.62
  rig.left.rotation.z=ride?0:.25;rig.right.rotation.z=-rig.left.rotation.z
  if(ride){
   phase+=step*4.6
   for(const wheel of wheels)wheel.rotation.x+=step/.34
  }
  for(let j=0;j<2;j++){
   const x=(j?1:-1)*.175,a=phase+j*Math.PI,i=j*4
   const hip=.51+blend,foot=ride ? .46+.135*Math.cos(a):.23
   const toe=ride ? .13+.135*Math.sin(a):.36
   const kneeY=ride?(hip+foot)/2+.06:hip,kneeZ=ride ? .33+.07*Math.sin(a):toe
   part(i,x,(hip+kneeY)/2,kneeZ/2,.22,Math.hypot(hip-kneeY,kneeZ)+.12,.22,Math.atan2(kneeZ,kneeY-hip))
   part(i+1,x,(foot+kneeY)/2,(toe+kneeZ)/2,.2,Math.hypot(kneeY-foot,kneeZ-toe)+.04,.2,Math.atan2(kneeZ-toe,kneeY-foot))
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

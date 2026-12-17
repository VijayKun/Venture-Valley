import * as T from 'three'
import type {trailRig} from './TrailRig'

// A full cycle contains two opposite arm pulls and six flutter kicks.
export function swimmer(rig:ReturnType<typeof trailRig>){
 const down=new T.Vector3(0,-1,0),direction=new T.Vector3()
 const stamp=new T.Object3D()
 const arms=[rig.left,rig.right]
 const entries=arms.map(()=>({x:0,z:0,age:1}))
 let phase=0,effort=0
 function update(model:T.Group,dt:number,wet:number,level:number,speed:number,warp:boolean,
  wake:T.Mesh<T.RingGeometry,T.MeshBasicMaterial>,spray:T.InstancedMesh){
  wake.visible=wet>.35
  spray.visible=false
  if(!wet||warp){
   effort=0
   for(const entry of entries)entry.age=1
   return
  }
  const {root,head,legs}=rig
  effort=T.MathUtils.damp(effort,T.MathUtils.smoothstep(speed,.15,3),7,dt)
  const swim=effort*wet
  const previous=phase
  phase+=dt*(2.75+2.25*effort)
  const pull=Math.sin(phase),bob=Math.cos(2*phase)
  const pitch=wet*(.055+.42*effort+.038*bob)
  model.position.y+=wet*(level-.79+.15*effort+.046*((1-effort)*pull+effort*bob))
  root.rotation.x=pitch
  root.rotation.z=wet*(.038+.18*effort)*pull
  head.rotation.x=-pitch*.94
  head.rotation.z=-root.rotation.z*.78
  head.rotation.y=.22*swim*Math.max(0,-pull)
  const yaw=model.rotation.y+Math.PI
  const sin=Math.sin(yaw),cos=Math.cos(yaw)
  let count=0
  for(let j=0;j<2;j++){
   const arm=arms[j],side=j?1:-1,a=phase+j*Math.PI
   const sweep=Math.sin(a),reach=Math.cos(a)
   // Scull outward when resting. During recovery the hand clears the surface
   // away from the face, then reaches forward and pulls back underwater.
   const idle=.26*Math.sin(phase*1.7)
   direction.set(
    side*(.88*(1-effort)+effort*(.42+.49*Math.max(0,-sweep))),
    -.34*(1-effort)+idle*(1-effort)-sweep*effort,
    (.18+.57*Math.cos(phase*1.7))*(1-effort)+reach*effort
   ).normalize()
   direction.applyAxisAngle(axis,-pitch)
   direction.lerp(down,1-wet).normalize()
   arm.rotation.set(0,0,0)
   arm.quaternion.setFromUnitVectors(down,direction)
   legs[j].rotation.x=wet*(-.14-.38*effort+side*(.22+.28*effort)*Math.sin(phase*3))
   const e=entries[j]
   if(swim>.45&&Math.sin(previous+j*Math.PI)<0&&sweep>=0){
    const x=side*.57,z=.86
    e.x=model.position.x+cos*x+sin*z
    e.z=model.position.z+cos*z-sin*x
    e.age=0
   }
   e.age+=dt
   if(e.age>=.42)continue
   for(let i=0;i<7;i++){
    const u=Math.min(1,e.age/(.28+.02*i)),angle=i*2.4
    stamp.position.set(e.x+.34*u*Math.cos(angle),level+.025+(.6+.12*(i%3))*u*(1-u),e.z+.34*u*Math.sin(angle))
    stamp.scale.setScalar(.047*(1-u))
    stamp.updateMatrix()
    spray.setMatrixAt(count++,stamp.matrix)
   }
  }
  spray.count=count
  spray.visible=count>0
  if(count)spray.instanceMatrix.needsUpdate=true
  const ripple=phase/Math.PI%1
  wake.position.set(model.position.x-.22*swim*sin,level+.024,model.position.z-.22*swim*cos)
  wake.rotation.set(-Math.PI/2,yaw,0,'YXZ')
  wake.scale.set(.49+.48*ripple,.48+.5*ripple+.34*effort,1)
  wake.material.opacity=.47*wet*Math.sin(Math.PI*ripple)
 }
 return update
}
const axis=new T.Vector3(1,0,0)

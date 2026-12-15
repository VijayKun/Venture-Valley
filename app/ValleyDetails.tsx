import {useEffect,useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'
import {control as c,useWorld} from './data'
import {dusk} from './Lighting'

// A single radial falloff for lamplight, reflections and fireflies.
export function radial(){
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
 const connected=useWorld(s=>!s.extent[0]&&!s.extent[2])
 const waves=useRef<T.Mesh<T.PlaneGeometry,T.ShaderMaterial>>(null!),birds=useRef<T.InstancedMesh>(null!)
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
  waves.current.material.uniforms.time.value=t
  waves.current.material.uniforms.night.value=n
  birds.current.visible=near&&n<.74
  lights.current.visible=near&&n>.04
  drops.current.visible=Math.hypot(c.x,c.z)<42
  if(drops.current.visible){
   for(let i=0;i<16;i++){
    const u=(i/16+t*.84)%1
    const r=.26+1.69*u
    obj.position.set(Math.sin(i*2.4)*r,2.88-1.96*u+5.7*u*(1-u),Math.cos(i*2.4)*r)
    obj.rotation.set(0,0,0);obj.scale.setScalar(.15*Math.sin(Math.PI*u)**.36)
    obj.updateMatrix();drops.current.setMatrixAt(i,obj.matrix)
   }
   drops.current.instanceMatrix.needsUpdate=true
  }
  if(!near)return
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
  <mesh ref={waves} position={[-28,.071,0]} rotation-x={-Math.PI/2}>
   <planeGeometry args={[260,54]}/>
   <shaderMaterial uniforms={{time:{value:0},night:dusk,connected:{value:connected?1:0}}} vertexShader={`
    varying vec2 p;
    void main(){
     p=vec2(position.x-28.,position.y);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`} fragmentShader={`
    varying vec2 p;
    uniform float time,night,connected;
    void main(){
     float bank=max(2.8-abs(p.y),9.5*(1.-length(p/vec2(15.5,9.5))));
     if(p.x< -102.){
      if(connected<.5)discard;
      float width=2.8+9.2*smoothstep(102.,130.,-p.x);
      bank=max(width-abs(p.y),25.-length((p-vec2(-150.,0.))*vec2(1.4,1.)));
     }
     if(bank<0.)discard;
     float x=p.x-time*.83;
     float wave=sin(x*1.45+sin(p.y*2.+time*.6))*.55+cos(p.y*5.4+x*.68+sin(x*.74))*.45;
     float light=smoothstep(.68,.99,wave)*(1.-smoothstep(.16,1.2,fwidth(wave)));
     vec3 water=mix(vec3(.038,.42,.56),vec3(.12,.72,.72),.28+.16*wave+.48*exp(-bank));
     water+=vec3(.19,.18,.16)*(light+.7*(1.-smoothstep(0.,.18+.06*wave,bank)));
     float pool=length((p-vec2(-145.,0.))*vec2(1.,.48));
     float foam=(1.-smoothstep(2.,11.,pool))*(.57+.28*cos(pool*2.6-time*3.1+wave));
     float streak=sin(p.x*1.1-time*2.+sin(p.y*3.6))*.5+.5;
     foam+=.32*smoothstep(95.,138.,-p.x)*smoothstep(.89,1.,streak)*smoothstep(.4,.9,wave);
     water=mix(water,vec3(.84,1.,1.),foam);
     gl_FragColor=vec4(water*mix(vec3(1.),vec3(.12,.2,.32),night),1.);
     #include <colorspace_fragment>
    }`}/>
  </mesh>
  <instancedMesh ref={birds} args={[undefined,undefined,8]} frustumCulled={false}>
   <boxGeometry/><meshBasicMaterial color="#364254"/>
  </instancedMesh>
  <instancedMesh ref={drops} args={[undefined,undefined,16]} frustumCulled={false}>
   <icosahedronGeometry args={[.55,0]}/><meshBasicMaterial color="#6addee"/>
  </instancedMesh>
 </>
}

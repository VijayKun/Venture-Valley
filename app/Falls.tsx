import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {useFrame} from '@react-three/fiber'
import {useMemo,useRef} from 'react'
import {dusk} from './Lighting'

// A single static draw for the headland, grass shelves, pines and foam.
function headland(){
 const pieces:T.BufferGeometry[]=[]
 function add(g:T.BufferGeometry,x:number,y:number,z:number,color:string){
  const tint=new T.Color(color)
  const colors=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<colors.length;i+=3)tint.toArray(colors,i)
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  pieces.push(g.translate(x,y,z))
 }
 const rock=(x:number,z:number,r:number,h:number,green=true)=>{
  add(new T.CylinderGeometry(r*.87,r,h+1,8),x,(h-1)/2,z,'#827a73')
  if(green)add(new T.CylinderGeometry(r*.86,r*.92,.46,8),x,h,z,'#8fbc54')
 }
 const pine=(x:number,y:number,z:number,s:number)=>{
  add(new T.CylinderGeometry(.1,.17,1.6*s,6),x,y+.7*s,z,'#795338')
  for(let i=0;i<3;i++)add(new T.ConeGeometry((1.13-i*.22)*s,1.9*s,7),x,y+(1.6+i*.72)*s,z,['#226653','#32865a','#60a650'][i])
 }
 rock(0,3.78,3.5,7.91,false)
 for(const side of [-1,1]){
  const h=side<0?8.7:7.4
  rock(side*3.6,2.8,2.4,h)
  rock(side*5.8,2.2,2.2,h*.65)
  rock(side*3.8,-.6,1.9,h*.42)
  rock(side*6.9,-.5,1.4,1.2)
  pine(side*3.8,h,2.4,1)
  pine(side*5.9,h*.65,2.2,.76)
  pine(side*4.4,h*.42,-.7,.56)
  for(let i=0;i<6;i++)rock(side*(2.8+i*.73),-2.1+Math.sin(i*2),.8,.2+.55*Math.cos(i*3),false)
 }
 for(let i=0;i<30;i++)add(new T.SphereGeometry(.38+.22*Math.sin(i*4),7,5),Math.sin(i*7.1)*2.42,-.21,-1.7+Math.cos(i*5)*.72,'#e1ffff')
 const result=mergeGeometries(pieces)
 pieces.forEach(g=>g.dispose())
 return result
}
export function Falls(){
 const land=useMemo(headland,[])
 const uniforms=useMemo(()=>({night:dusk,t:{value:0}}),[])
 const group=useRef<T.Group>(null!)
 useFrame(({camera,clock})=>{
  group.current.visible=camera.position.distanceToSquared(group.current.position)<160*160
  uniforms.t.value=clock.elapsedTime
 })
 return <group ref={group} position={[-36,0,92]} scale={[1,.84,1]}>
  <mesh geometry={land}><meshStandardMaterial vertexColors flatShading/></mesh>
  <mesh>
   <planeGeometry args={[1,1,24,22]}/>
   <shaderMaterial side={T.DoubleSide} uniforms={uniforms} vertexShader={`
    varying vec2 flow;
    void main(){
     flow=uv;
     float f=1.-uv.y;
     vec3 p=vec3(position.x*(4.+f*f),8.15-8.62*f*f,1.05-2.90*f+.07*sin(uv.x*39.));
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`} fragmentShader={`
    uniform float t,night;
    varying vec2 flow;
    void main(){
     float x=flow.x,y=flow.y;
     float band=sin(x*52.)+.6*cos(x*84.);
     float run=sin(y*20.+t*5.+sin(x*35.)*3.);
     float spray=smoothstep(.82,1.,1.-y+.032*run)+smoothstep(.86,1.,abs(x*2.-1.));
     vec3 water=mix(vec3(.025,.46,.66),vec3(.41,.92,1.),.5+.26*band+.12*run);
     water=mix(water,vec3(.92,1.,1.),clamp(spray+smoothstep(1.64,2.1,band+run),0.,1.));
     gl_FragColor=vec4(water*mix(vec3(1.),vec3(.2,.38,.59),night),1.);
     #include <colorspace_fragment>
    }`}/>
  </mesh>
 </group>
}

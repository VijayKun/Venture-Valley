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
  if(h>2){
   add(new T.CylinderGeometry(r*.943,r*.965,.33,8),x,h*.38,z,'#716b6b')
   add(new T.CylinderGeometry(r*.89,r*.93,.56,8),x,h*.83,z,'#968777')
  }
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
  for(let i=0;i<12;i++){
   add(new T.SphereGeometry(.27+.12*Math.cos(i*4),6,4),side*5.75+Math.sin(i*7)*1.08,-.13,-3.2+.32*Math.sin(i),'#e1ffff')
  }
  for(let j=0;j<6;j++){
   const height=1.8+(6-j)*.6+Math.sin(j*2+side)
   rock(side*(8+j*2.3),4+j%3,2.35,height)
   pine(side*(8+j*2.3),height,3.8+j%3,.73+.27*Math.cos(j))
  }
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
export function Falls({west}:{west:number}){
 const land=useMemo(headland,[])
 const uniforms=useMemo(()=>({night:dusk,t:{value:0}}),[])
 const water=useRef<(T.ShaderMaterial|null)[]>([])
 const group=useRef<T.Group>(null!)
 useFrame(({camera,clock})=>{
  group.current.visible=camera.position.distanceToSquared(group.current.position)<235*235
  for(const mat of water.current)if(mat){mat.uniforms.t.value=clock.elapsedTime;mat.uniforms.night.value=dusk.value}
 })
 return <group ref={group} position={[west,0,0]} rotation-y={-Math.PI/2} scale={[3.5,1.96,3.5]}>
  <mesh geometry={land}><meshStandardMaterial vertexColors flatShading fog={false}/></mesh>
  {[0,-1,1].map(side=><mesh key={side} frustumCulled={false}
   position={[side*5.75,0,side?-1.34:0]} scale={side?[.43,side<0?.7:.59,1]:[1,1,1]}>
   <planeGeometry args={[1,1,40,22]}/>
   <shaderMaterial ref={mat=>{water.current[side+1]=mat}} side={T.DoubleSide} uniforms={uniforms} vertexShader={`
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
     x+=.007*sin(x*14.+t*1.2+y*4.);
     float band=sin(x*52.+.25*sin(t*1.8+y*9.))+.6*cos(x*84.);
     float run=sin(y*20.+t*11.+sin(x*35.)*3.)+.4*sin(y*37.+t*20.35+x*98.);
     float spray=smoothstep(.82,1.,1.-y+.062*run)+smoothstep(.86,1.,abs(x*2.-1.));
     vec3 water=mix(vec3(.025,.46,.66),vec3(.41,.92,1.),.5+.26*band+.12*run);
     water=mix(water,vec3(.92,1.,1.),clamp(spray+smoothstep(1.64,2.1,band+run),0.,1.));
     gl_FragColor=vec4(water*mix(vec3(1.),vec3(.2,.38,.59),night),1.);
     #include <colorspace_fragment>
    }`}/>
  </mesh>)}
  <Mist/>
 </group>
}

function Mist(){
 const spray=useMemo(()=>{
  const g=new T.BufferGeometry()
  const p=new Float32Array(120*3)
  for(let j=0;j<120;j++){
   const side=j<80?0:j<100?-1:1
   p[j*3]=side*5.75+Math.sin(j*73)*(side?1.08:2.5)
   p[j*3+1]=j*.618
   p[j*3+2]=(side?-3:-1.8)+Math.cos(j*4)*.48
  }
  g.setAttribute('position',new T.BufferAttribute(p,3))
  return g
 },[])
 const uniforms=useMemo(()=>({t:{value:0}}),[])
 const mist=useRef<T.ShaderMaterial>(null!)
 useFrame(({clock})=>{mist.current.uniforms.t.value=clock.elapsedTime})
 return <points geometry={spray} frustumCulled={false}>
  <shaderMaterial ref={mist} transparent depthWrite={false} uniforms={uniforms}
   vertexShader={`
    uniform float t;
    varying float opacity;
    void main(){
     float f=fract(position.y+t*.72);
     vec3 p=vec3(position.x+.24*f*sin(position.y),f*(1.-f)*3.8,position.z-f*.84);
     vec4 view=modelViewMatrix*vec4(p,1.);
     gl_Position=projectionMatrix*view;
     gl_PointSize=clamp((280.+440.*f)/-view.z,1.,36.);
     opacity=.76*smoothstep(0.,.18,f)*(1.-f);
    }`}
   fragmentShader={`
    varying float opacity;
    void main(){
     gl_FragColor=vec4(.88,1.,1.,opacity*(1.-smoothstep(.08,.5,length(gl_PointCoord-.5))));
    }`}/>
 </points>
}

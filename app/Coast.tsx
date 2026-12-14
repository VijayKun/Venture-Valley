import {Falls} from './Falls'
import {useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'
import {dusk} from './Lighting'

type Point=[number,number,number]
function scenery(boats=false){
 const positions:number[]=[],colors:number[]=[]
 const face=(a:Point,b:Point,c:Point,tint:string,shade=1)=>{
  positions.push(...a,...b,...c)
  const color=new T.Color(tint).multiplyScalar(shade)
  for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b)
 }
 if(boats){
  // South of the last row of plots, clear of the falls.
  for(const [x,z,s] of [[-19,91,.86],[-52,108,.75],[18,84,.92],[47,102,1]]){
   const p=(u:number,h:number):Point=>[x+u*s,h*s-.35,z+u*s*.3]
   face(p(-3,.94),p(-2,0),p(2,0),'#984c35')
   face(p(-3,.94),p(2,0),p(3,.94),'#dd7749')
   face(p(-.2,1.2),p(-.2,7),p(-2.7,1.2),'#fffcdf')
   face(p(.05,1.2),p(.05,5.7),p(2.6,1.2),'#ffdf98')
   face(p(-.2,7),p(-.2,6.15),p(1.5,6.6),'#ff6345')
  }
 }else{
  // Angular silhouettes stay beyond streamed plots and never collide with them.
  for(let layer=0;layer<2;layer++){
   const count=layer?27:21,r=layer?245:323
   // Only the northwest skyline has peaks.
   for(let i=count-(layer?6:5);i<count-1;i++){
    const a=(i+.16+layer*.38)*Math.PI*2/count
    const h=layer?23+11*Math.cos(i*4.5):70+26*Math.sin(i*2.65+1)
    const x=r*Math.sin(a),z=-r*Math.cos(a)
    const peak:Point=[x+10*Math.cos(i*5),h,z]
    const base:Point[]=[],rim:Point[]=[]
    for(let j=0;j<8;j++){
     const t=Math.PI*j/4+i, w=(layer?55:82)*(1+.13*Math.sin(j*41+i))
     const b:Point=[x+w*Math.cos(t),-5,z+w*Math.sin(t)]
     const f=.25+.095*Math.sin(j*14.4+i)
     base.push(b)
     rim.push([peak[0]+(b[0]-peak[0])*f,h-(h+5)*f,peak[2]+(b[2]-peak[2])*f])
    }
    for(let j=0;j<8;j++){
     const k=(j+1)%8,light=Math.cos(j*Math.PI/4+i+.4)>.05
     const rock=layer?(light?'#78b5a2':'#669ca0'):(light?'#a6c6db':'#82a3c5')
     face(base[j],base[k],rim[j],rock,.94)
     face(base[k],rim[k],rim[j],rock)
     face(rim[j],rim[k],peak,layer?rock:light?'#fff6eb':'#d8e8fc')
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 return g
}

export function Coast(){
 const mountains=useMemo(()=>scenery(),[]),sails=useMemo(()=>scenery(true),[])
 const ridge=useRef<T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>>(null!)
 const fleet=useRef<T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>>(null!)
 const sea=useRef<T.Mesh>(null!)
 const uniforms=useMemo(()=>({night:dusk,time:{value:0},haze:{value:new T.Color()}}),[])
 useFrame(({camera,clock,scene})=>{
  const t=uniforms.time.value=clock.elapsedTime
  uniforms.haze.value.copy((scene.fog as T.Fog).color)
  ridge.current.position.set(camera.position.x,0,camera.position.z)
  sea.current.position.set(camera.position.x,-.44,camera.position.z)
  const n=dusk.value
  ridge.current.material.color.setRGB(1-.92*n,1-.86*n,1-.69*n)
  fleet.current.material.color.copy(ridge.current.material.color)
  fleet.current.position.set(Math.sin(t*.15)*2,.1*Math.sin(t*1.3),0)
 })
 return <>
  <Falls/>
  <mesh ref={ridge} geometry={mountains}><meshBasicMaterial vertexColors side={T.DoubleSide} fog={false}/></mesh>
  <mesh ref={fleet} geometry={sails}><meshBasicMaterial vertexColors side={T.DoubleSide}/></mesh>
  <mesh ref={sea} rotation-x={-Math.PI/2}>
   <planeGeometry args={[840,840]}/>
   <shaderMaterial uniforms={uniforms} vertexShader={`
    varying vec3 world;
    void main(){
     world=(modelMatrix*vec4(position,1.)).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`} fragmentShader={`
    uniform float night,time;
    uniform vec3 haze;
    varying vec3 world;
    void main(){
     float d=distance(cameraPosition,world);
     vec2 p=world.xz;
     if(p.y<68.){
      vec3 grass=mix(vec3(.35,.61,.13),vec3(.034,.092,.082),night);
      gl_FragColor=vec4(mix(grass,haze,smoothstep(14.,105.,d)),1.);
      #include <colorspace_fragment>
      return;
     }
     float ripple=sin(3.8*p.y+sin(p.x*.83+time*.45)+time*.85)*cos(.95*p.x-p.y*.7+time*.42);
     float glint=smoothstep(.69,.92,ripple)*(1.-smoothstep(12.,58.,d));
     vec3 water=mix(vec3(.046,.58,.62),vec3(.023,.30,.54),smoothstep(0.,58.,d));
     water=mix(water,vec3(.012,.066,.17),night)+glint*vec3(.54,.65,.63)*(1.-.75*night);
     float pool=length((p-vec2(-36.,90.25))*vec2(.62,1.));
     float foam=(1.-smoothstep(1.,3.5,pool))*(.6+.4*cos(pool*9.-time*3.+ripple));
     water=mix(water,vec3(.8,1.,1.)*(1.-night*.65),foam);
     gl_FragColor=vec4(mix(water,haze,smoothstep(35.,190.,d)),1.);
     #include <colorspace_fragment>
    }`}/>
  </mesh>
 </>
}

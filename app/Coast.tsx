import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {Skyline} from './Skyline'
import {useWorld} from './data'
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
  for(const [x,z,s] of [[-8,103,.82],[-24,94,.86],[-52,108,.75],[18,84,.92],[47,102,1]]){
   const p=(u:number,h:number):Point=>[x+u*s,h*s-.35,z+34+u*s*.3]
   face(p(-3,.94),p(-2,0),p(2,0),'#984c35')
   face(p(-3,.94),p(2,0),p(3,.94),'#dd7749')
   face(p(-.2,1.2),p(-.2,7),p(-2.7,1.2),'#fffcdf')
   face(p(.05,1.2),p(.05,5.7),p(2.6,1.2),'#ffdf98')
   face(p(-.2,7),p(-.2,6.15),p(1.5,6.6),'#ff6345')
  }
 }else{
  // The angled hillside gives the freestanding letters a dark, solid backdrop.
  for(let j=-7;j<7;j++){
   const summit=(i:number):Point=>[i*18,61-Math.abs(i)*3+4*Math.cos(i*1.7),-200]
   const foot=(i:number):Point=>[i*18,-3,-130+6*Math.cos(i*2)]
   face(foot(j),foot(j+1),summit(j),'#4d896b',1+.07*Math.sin(j*5))
   face(foot(j+1),summit(j+1),summit(j),'#528c70')
  }
  // Angular silhouettes stay beyond streamed plots and never collide with them.
  for(let layer=0;layer<2;layer++){
   const count=layer?27:21,r=layer?245:323
   const span=layer?4:3
   for(let i=-span;i<=span;i++){
    const a=(i+.12+layer*.24)*Math.PI*2/count
    const h=layer?36+11*Math.cos(i*4.5):91+21*Math.sin(i*2.65+1)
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
 const ridge=useRef<T.Group>(null!)
 const west=useWorld(s=>-152-68*Math.max(s.extent[0],s.extent[2]))
 const ridgeMaterial=useMemo(()=>new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}),[])
 const fleet=useRef<T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>>(null!)
 const sea=useRef<T.Mesh<T.PlaneGeometry,T.ShaderMaterial>>(null!)
 const uniforms=useMemo(()=>({west:{value:west},night:dusk,time:{value:0},haze:{value:new T.Color()}}),[])
 useFrame(({camera,clock,scene})=>{
  const uniforms=sea.current.material.uniforms
  uniforms.night.value=dusk.value
  uniforms.west.value=west
  const t=uniforms.time.value=clock.elapsedTime
  uniforms.haze.value.copy((scene.fog as T.Fog).color)
  ridge.current.position.set(camera.position.x,0,camera.position.z)
  sea.current.position.set(camera.position.x,-.44,camera.position.z)
  const n=dusk.value
  ridgeMaterial.color.setRGB(1-.92*n,1-.86*n,1-.69*n)
  fleet.current.material.color.copy(ridgeMaterial.color)
  fleet.current.position.set(Math.sin(t*.15)*2,.1*Math.sin(t*1.3),0)
 })
 return <>
  <Falls west={west}/>
  {west===-152&&<mesh position={[-130,-.17,0]}><boxGeometry args={[56,.3,55]}/><meshStandardMaterial color="#94c85f"/></mesh>}
  <Park/>
  <group ref={ridge}>
   <mesh geometry={mountains} material={ridgeMaterial}/>
   <Skyline/>
  </group>
  <mesh ref={fleet} geometry={sails}><meshBasicMaterial vertexColors side={T.DoubleSide}/></mesh>
  <mesh ref={sea} rotation-x={-Math.PI/2}>
   <planeGeometry args={[840,840]}/>
   <shaderMaterial uniforms={uniforms} vertexShader={`
    varying vec3 world;
    void main(){
     world=(modelMatrix*vec4(position,1.)).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`} fragmentShader={`
    uniform float night,time,west;
    uniform vec3 haze;
    varying vec3 world;
    void main(){
     float d=distance(cameraPosition,world);
     vec2 p=world.xz;
     float basin=length((p-vec2(west+6.,0.))*vec2(.73,1.));
     bool canal=(p.x>=102. && abs(p.y)<2.8+.04*(p.x-102.));
     if(!canal && p.y<102. && (west> -153. || basin>36.+sin(p.y*.42)*1.7)){
      vec3 grass=mix(vec3(.35,.61,.13),vec3(.034,.092,.082),night);
      if(p.x>=102.){
       float promenade=abs(p.y)-.04*(p.x-102.);
       if(promenade<7.8)grass=mix(vec3(.73,.57,.36),vec3(.08,.09,.13),night);
      }
      gl_FragColor=vec4(mix(grass,haze,smoothstep(14.,105.,d)),1.);
      #include <colorspace_fragment>
      return;
     }
     float ripple=sin(3.8*p.y+sin(p.x*.83+time*.45)+time*.85)*cos(.95*p.x-p.y*.7+time*.42);
     float swell=sin(p.y*1.2+time*.91+.64*sin(p.x*.38+time*.32));
     float glint=smoothstep(.55,.96,ripple+.17*swell)*(1.-smoothstep(.25,1.4,fwidth(ripple)))*(1.-smoothstep(14.,62.,d));
     vec3 water=mix(vec3(.046,.58,.62),vec3(.023,.30,.54),smoothstep(0.,46.,max(0.,p.y-102.)+.9*swell));
     water=mix(water,vec3(.012,.066,.17),night)+glint*vec3(.54,.65,.63)*(1.-.75*night);
     float pool=length((p-vec2(west+6.,0.))*vec2(1.,.62))/3.6;
     float foam=(1.-smoothstep(1.,3.5,pool))*(.6+.4*cos(pool*9.-time*3.+ripple));
     float shore=p.y-102.;
     if(shore>=0.)foam+=.6*(1.-smoothstep(.06,.32,abs(shore-.58-.29*swell-.08*ripple)));
     water=mix(water,vec3(.8,1.,1.)*(1.-night*.65),foam);
     gl_FragColor=vec4(mix(water,haze,smoothstep(35.,190.,d)),1.);
     #include <colorspace_fragment>
    }`}/>
  </mesh>
 </>
}

// A tree-lined promenade along the canal, batched into one mesh.
function Park(){
 const trees=useMemo(()=>{
  const pieces:T.BufferGeometry[]=[]
  function add(g:T.BufferGeometry,color:string){
   const tint=new T.Color(color),array=new Float32Array(g.attributes.position.count*3)
   for(let i=0;i<array.length;i+=3)tint.toArray(array,i)
   g.setAttribute('color',new T.BufferAttribute(array,3))
   pieces.push(g)
  }
  for(const side of [-1,1])for(let j=0;j<14;j++){
   const x=108+j*7,z=side*(10+j*.28)
   const r=1.5+.52*Math.sin(j*23+side)
   add(new T.CylinderGeometry(.17,.28,3,6).toNonIndexed().translate(x,1,z),'#986543')
   add(new T.DodecahedronGeometry(r).scale(1,1.28,1).translate(x,1.76+r,z),['#80b452','#eea6a0','#709a48','#ebb955'][j%4])
   add(new T.BoxGeometry(7,.28,.32).toNonIndexed().rotateY(-side*.04).translate(x-2.5,-.25,side*(2.94+j*.28)),'#bd9972')
  }
  const g=mergeGeometries(pieces)
  pieces.forEach(piece=>piece.dispose())
  return g
 },[])
 const visible=useWorld(s=>!s.extent[1]&&!s.extent[3])
 return visible?<mesh geometry={trees}><meshStandardMaterial vertexColors flatShading/></mesh>:null
}

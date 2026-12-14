import * as T from 'three'
import {useFrame,useThree} from '@react-three/fiber'
import {useEffect,useMemo,useRef} from 'react'
import {dusk} from './Lighting'

// Each tower is a pair of facades. The distant window grid costs no extra meshes.
function skyline(){
 const vertices:number[]=[],uv:number[]=[],colors:number[]=[]
 function panel(z:number,x:number,y:number,w:number,depth:number,h:number,color:string,shade:number){
  const tint=new T.Color(color).multiplyScalar(shade)
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   vertices.push(x+depth*u,y+h*v,z+w*u)
   colors.push(tint.r,tint.g,tint.b)
   uv.push(u*Math.max(1,Math.round(w/3)),v*Math.max(1,Math.round(h/4)))
  }
 }
 const palette=['#91a8c8','#75a9ba','#d6a694','#af9bb7','#6e92ad','#84b9ba']
 // Three small clusters with open sky between them. The canal looks toward the central spire.
 // Lateral offset, depth, height, width, palette index, crown height.
 const towers=[
  [-168,229,26,15,1,0],[-143,221,42,17,4,5],[-98,181,21,14,2,0],
  [-42,211,28,16,3,0],[-19,232,44,17,0,5],[6,222,52,18,1,14],
  [23,179,20,13,2,0],[51,226,31,14,5,5],
  [104,192,23,14,0,0],[145,231,43,18,4,5],[173,225,27,16,3,0]
 ]
 for(const [z,x,h,w,color,crown] of towers){
  const c=palette[color]
  const block=(y:number,width:number,height:number,tint:string)=>{
   panel(z-width*.5,x,y,width*.72,-3,height,tint,1)
   panel(z+width*.22,x-3,y,width*.28,3,height,tint,.62)
  }
  block(-2,w,h+2,c)
  block(h,w+.7,1.2,'#d4d9dc')
  if(crown)block(h+1,w*.62,5,c)
  if(crown>5)block(h+6,.9,crown-5,'#657692')
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 return g
}

function lettering(){
 const canvas=document.createElement('canvas')
 canvas.width=2048;canvas.height=256
 const g=canvas.getContext('2d')!
 g.textAlign='center'
 g.font='900 186px Arial, sans-serif'
 for(const [i,char] of Array.from('VENTURE VALLEY').entries()){
  if(char===' ')continue
  const x=81+i*145,y=176+Math.sin(i*.69)*8
  g.fillStyle='#394743'
  for(const offset of [-33,33])g.fillRect(x+offset,y-11,7,64)
  g.lineWidth=7;g.strokeStyle='#324944'
  g.strokeText(char,x+5,y+7,137)
  g.fillStyle='#9ba9a3';g.fillText(char,x+5,y+7,137)
  g.fillStyle='#fffdf3';g.fillText(char,x,y,137)
 }
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 return texture
}

export function Skyline(){
 const city=useRef<T.ShaderMaterial>(null!)
 const ratio=useThree(s=>s.size.width/s.size.height)
 const width=Math.min(88,ratio*136)
 useFrame(()=>{city.current.uniforms.night.value=dusk.value})
 const buildings=useMemo(skyline,[])
 const sign=useMemo(lettering,[])
 useEffect(()=>()=>sign.dispose(),[sign])
 return <>
  <mesh position={[0,ratio<.85?29:34,-161]}>
   <planeGeometry args={[width,width*.142]}/>
   <meshBasicMaterial map={sign} alphaTest={.39} fog={false}/>
  </mesh>
  <mesh geometry={buildings}>
   <shaderMaterial ref={city} uniforms={{night:dusk}} vertexColors side={T.DoubleSide}
    vertexShader={`
     varying vec2 tile;
     varying vec3 tint;
     void main(){
      tile=uv;tint=color;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`}
    fragmentShader={`
     varying vec2 tile;
     varying vec3 tint;
     uniform float night;
     void main(){
      vec2 a=abs(fract(tile)-.5);
      float lit=step(.48,fract(sin(dot(floor(tile)+tint.xy,vec2(53.71,77.31)))*886.9));
      float pane=step(a.x,.25)*step(a.y,.29);
      vec3 base=tint*mix(vec3(1.),vec3(.083,.13,.27),night);
      vec3 windowTint=mix(tint*.68,mix(vec3(.035,.058,.13),vec3(1.,.61,.22),lit),night);
      gl_FragColor=vec4(mix(base,windowTint,pane),1.);
      #include <colorspace_fragment>
     }`}/>
  </mesh>
 </>
}

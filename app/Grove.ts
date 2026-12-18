import {climate} from './island/sky'
import * as T from 'three'

// These three tiles are generated once per browser, shared across streamed chunks.
const tiles=new Map<number,T.CanvasTexture>()
function tile(kind:number){
 if(typeof document==='undefined')return null
 const cached=tiles.get(kind)
 if(cached)return cached
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const g=canvas.getContext('2d')!
 let seed=419+kind
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function color(t:number){
  const v=Math.round(Math.min(255,t))
  return 'rgb('+v+','+v+','+v+')'
 }
 if(kind===8){
  g.fillStyle='#d8d8d8';g.fillRect(0,0,512,512)
  for(let i=0;i<420;i++){
   const x=rand()*512,y=rand()*590-95
   g.strokeStyle=color(95+rand()*155);g.lineWidth=1+rand()*6
   g.beginPath();g.moveTo(x,y);g.lineTo(x+3,y+38);g.lineTo(x-3,y+58+rand()*75);g.stroke()
  }
 }else{
  const pink=kind===7
  for(let cluster=0;cluster<54;cluster++){
   const a=cluster*2.4,r=193*Math.sqrt(rand())
   const cx=256+r*Math.cos(a),cy=256+r*Math.sin(a)
   const tone=181+rand()*60+(256-cy)*.1
   for(let i=0;i<32;i++){
    const u=rand()*6.28,len=54*Math.sqrt(rand())
    const x=cx+Math.cos(u)*len,y=cy+Math.sin(u)*len
    const size=5+rand()*8
    g.fillStyle=color(tone+rand()*52-26)
    g.beginPath()
    if(pink){
     for(let j=0;j<5;j++){
      const angle=u+j*Math.PI*.4
      g.moveTo(x,y)
      g.ellipse(x+size*.56*Math.cos(angle),y+size*.56*Math.sin(angle),size*.66,size*.43,angle,0,Math.PI*2)
     }
     g.fill()
     g.fillStyle='#cc9290';g.beginPath();g.arc(x,y,size*.22,0,Math.PI*2)
    }else{
     g.ellipse(x,y,size*1.47,size*.63,u,0,Math.PI*2)
    }
    g.fill()
   }
  }
 }
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=2
 tiles.set(kind,texture)
 return texture
}

export function foliage(mesh:T.InstancedMesh<T.BufferGeometry,T.MeshStandardMaterial>,kind:number){
 const material=mesh.material
 material.map=tile(kind)
 if(kind===8)return
 material.alphaTest=.38
 material.side=T.DoubleSide
 const wind={value:0}
 mesh.onBeforeRender=()=>{wind.value=performance.now()*.0013}
 material.customProgramCacheKey=()=> 'valley-grove'
 material.onBeforeCompile=s=>{
  s.uniforms.wind=wind
  s.uniforms.breeze=climate.breeze
  s.vertexShader='uniform float wind,breeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   transformed.x+=breeze*.017*sin(wind+instanceMatrix[3].x+position.y*1.7);
   transformed.y+=breeze*.012*cos(wind*1.3+instanceMatrix[3].z+position.x*2.);
  `)
  // Light the whole spray of leaves together, including back-facing petals.
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`
   #include <normal_fragment_begin>
   normal=normalize(mat3(viewMatrix)*vec3(.16,1.,.18));
  `).replace('#include <alphatest_fragment>',`
   diffuseColor.a*=smoothstep(.85,1.75,length(vViewPosition));
   #include <alphatest_fragment>
  `)
 }
}

type Piece=(x:number,y:number,z:number,w:number,h:number,d:number,tint:string,kind:number,roll?:number,yaw?:number,tilt?:number)=>void
export function tree(b:Piece,x:number,z:number,h:number,r:number,tint:string,seed:number){
 const wood='#805749',pink=tint==='blossom'
 const colors=tint==='winter'?['#60928d','#adc9d7','#edf7ff']:pink?['#eaaac0','#ffc7d5','#ffdae3']:[tint,tint,'#a7c76b']
 const trunk=Math.min(.55,r*.21)
 b(x,h*.39,z,trunk,h*.8,trunk,wood,8)
 b(x,.36,z,trunk*1.4,.72,trunk*1.4,wood,8)
 for(let i=0;i<9;i++){
  const a=seed*1.37+i*2.4,s=Math.sin(a),c=Math.cos(a)
  const layer=Math.floor(i/3),reach=r*(.75-.19*layer)
  const y=h*(.83+.105*layer)+.16*Math.sin(a*4)
  const low=h*(.48+.09*layer)
  const bend=Math.atan2(reach,y-low)
  const width=trunk*(.40-layer*.07)
  b(x+s*reach*.5,(y+low)/2,z+c*reach*.5,width,Math.hypot(reach,y-low)+.09,width,wood,8,0,a,bend)
  const X=x+s*reach,Z=z+c*reach
  for(const side of [-1,1]){
   const u=a+side*.91,d=r*.35
   b(X+Math.sin(u)*d*.48,y+.18,Z+Math.cos(u)*d*.48,width*.39,Math.hypot(d,.38),width*.39,wood,8,0,u,Math.atan2(d,.38))
  }
  if(tint==='winter')b(X,y+.65,Z,r*.97,r*.48,r*.91,'#e3f2ff',1,0,a)
  for(let j=0;j<3;j++){
   const u=a+j*2.094
   const span=r*(1.02+.13*Math.sin(i*9+j))
   b(X+.18*r*Math.sin(u),y+.24+(.16*j),Z+.18*r*Math.cos(u),span,span*.86,1,colors[layer],pink?7:9,.25*Math.sin(u),u,j===1?-1.02:.31)
  }
 }
}

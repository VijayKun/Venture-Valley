import * as T from 'three'

// One repeating texture. Each channel holds a separate monochrome surface.
// Its mip levels soften distant edges without more geometry or image requests.
let sheet:T.DataTexture
function tile(){
 if(sheet)return sheet
 const size=256,pixels=new Uint8Array(size*size*4)
 let seed=782
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const noise=Array.from({length:64},()=>random()-.5)
 const variation=(x:number,y:number)=>noise[(x%8)+8*(y%8)]
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=4*(x+size*y),grain=random()-.5
  // Staggered cut stone with rounded corners and a narrow bevel.
  const row=y>>5,u=x+(row%2)*32
  const dx=Math.max(0,Math.abs((u%64)-31.5)-26),dy=Math.max(0,Math.abs(y%32-15.5)-10)
  const edge=Math.hypot(dx,dy)
  pixels[i]=(edge>5?64:edge>4?((y%32)<16?154:99):130+variation(u>>6,row)*31)+grain*11
  // Low-contrast mossy patches under scattered tufts.
  pixels[i+1]=128+grain*13+7*Math.sin(x*.07363+Math.sin(y*.0491)*3)+6*Math.cos(y*.09817+Math.sin(x*.02454)*2)
  const grainY=y+1.7*Math.sin(x*.04909+y*.19)+.9*Math.cos(x*.02454)
  pixels[i+2]=(y%32===0?67:y%32===1?165:130+variation(1,row)*22+Math.sin(grainY*1.6)*8+5*Math.sin(grainY*.61))+grain*9
  const course=y>>4,s=x+16*(course%2),lip=y%16
  pixels[i+3]=(lip===0||s%32===0?65:lip===1?173:116+lip*2+variation(s>>5,course)*32)+grain*6
 }
 for(let i=0;i<155;i++){
  const x=Math.floor(random()*size),y=Math.floor(random()*size),tone=random()>.5?165:94
  for(let j=-1;j<=1;j+=2)for(let k=0;k<4;k++){
   const at=((x+j*(k>>1)+size)%size)+size*((y-k+size)%size)
   pixels[at*4+1]=tone
  }
 }
 sheet=new T.DataTexture(pixels,size,size)
 sheet.wrapS=sheet.wrapT=T.RepeatWrapping
 sheet.magFilter=T.LinearFilter
 sheet.minFilter=T.LinearMipmapLinearFilter
 sheet.generateMipmaps=true
 sheet.needsUpdate=true
 return sheet
}

type Surface='terrain'|'roof'|'wall'|'details'
export function finishSurface(material:T.MeshStandardMaterial,kind:Surface){
 material.customProgramCacheKey=()=> 'valley-surface-1-'+kind
 material.onBeforeCompile=shader=>{
  shader.uniforms.surfaceTile={value:tile()}
  const varying='varying vec2 surfaceUV; varying vec4 surfaceMask;\n'
  const mapping=kind==='terrain'?`
   vec3 point=(instanceMatrix*vec4(position,1.)).xyz;
   vec3 tint=instanceColor;
   bool green=tint.g>tint.r*1.15 && tint.g>tint.b;
   bool timber=tint.r>tint.g*1.65 && tint.b<tint.g*.68;
   bool ground=normal.y>.8 && point.y<.25 && tint.b<tint.r && length(instanceMatrix[0].xyz)>.65;
   surfaceUV=point.xz/5.;
   surfaceMask=vec4(0.);
   if(ground && green)surfaceMask.g=1.1;
   else if(timber){
    surfaceUV=(abs(normal.y)>.7?point.xz:vec2(point.x+point.z,point.y))/2.6;
    surfaceMask.b=.72;
   }else if(ground)surfaceMask.r=.56;
  `:`
   vec3 axis=abs(normal);
   vec2 plane=axis.y>.72?position.xz:(axis.x>axis.z?position.zy:position.xy);
   surfaceUV=plane/2.7;
   surfaceMask=vec4(0.);
   ${kind==='roof'?`
     surfaceUV=vec2(axis.x>axis.z?position.z:position.x,axis.y>.95?position.z:position.y)/3.5;
     surfaceMask.a=.82;
   `:kind==='wall'?'surfaceMask.r=.35;':`
     if(color.r>color.g*1.6 && color.b<color.g*.75)surfaceMask.b=.72;
   `}
  `
  shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+mapping)
  shader.fragmentShader=varying+'uniform sampler2D surfaceTile;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float relief=dot(texture2D(surfaceTile,surfaceUV)-vec4(.5),surfaceMask);
   diffuseColor.rgb*=1.+relief*1.9;
  `)
 }
 return material
}

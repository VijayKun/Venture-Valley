import Cascade from './island/Cascade'
import {tree} from './Grove'
import {streets,bridges} from './data'
import Founder from './Founder'
import {Product} from './data'
import * as T from 'three'
import {useMemo,useRef,useEffect} from 'react'
import {useFrame} from '@react-three/fiber'
import {batch,wood,cream,trim} from './models'

export const guide:Product={category:'Guide',date:'2026-01-01',url:'/',status:'Undisclosed',visits:0,description:'Welcome to Venture Valley',id:'guide',name:'Welcome Plaza',founder:'Venture Guide',accessory:'Scarf',shirt:'#19796a',hair:'#813923',cut:'Bun',slot:1}
export const places:[string,number,number][]=[['Leaderboard',-6.7,2],['Guide',3,3.55],['World map',-5.6,-3.9],['List your building',6.7,2]]
export function plazaGround(night:boolean,island=false,winter=false){
 const {b,solid,finish,seats}=batch()
 b(0,.052,0,23,.09,23,'#c0a384',2)
 // Shallow circular inlays leave the path to the fountain open.
 for(const [radius,y,color] of [[11.25,.107,'#f6dfbc'],[10.8,.118,'#e7cda7'],[5.1,.129,'#f3ddb8'],[4.8,.14,'#d7bb96'],[4.55,.151,'#f0d9b4']] as const)
  b(0,y,0,radius*2,.018,radius*2,color,2)
 for(const side of [-1,1]){
 b(0,.047,side*12,4.6,.08,5.5,'#dfc9ad')
 for(const dx of [-1,1])for(let k=0;k<10;k++)b(dx*(1.8+k*1.25),.047,side*(8.2+k*.39),2.35,.06,2.53,'#e1c498',2)
 }
 for(let k=0;k<16;k++){
 const a=k*Math.PI/8,x=k===7?6.35:k===9?-6.35:k===1?7.65:k===15?-7.65:Math.sin(a)*9.7,z=k===7||k===9?-10.4:Math.cos(a)*9.7
 if(k===0||k===8)continue
 if(k%4===2){
 b(x,2,z,.16,4,.16,trim,2);b(x,4.25,z,.66,.92,.66,night?'#ffc43c':cream)
 b(x,4.87,z,1.09,.45,1.09,trim,3);solid(x,z,.24,.24,4)
 }else if(k%4===0||k===7||k===9||k===1||k===15){
 tree(b,x,z,4.75,2.68,winter?'winter':k%2?"blossom":"#77aa58",k);solid(x,z,.66,.66,5)

 b(x,.24,z,3.2,.48,3.2,'#b49272',2)
 for(let j=0;j<23;j++){const u=x+Math.sin(j)*1.22,v=z+Math.cos(j)*1.22;b(u,.64,v,.89,.74,.87,'#78ad3a',1);b(u,.99,v,.28,.31,.3,j%2?'#ffb632':'#fff3cb',1)}
 }else if(k===5||k===11){
 b(x,.57,z,3,.16,.75,wood,0,0,a);b(x+.38*Math.sin(a),1,z+.38*Math.cos(a),3,.69,.15,wood,0,0,a)
 for(const side of [-1,1])b(x+side*Math.cos(a),.33,z-side*Math.sin(a),.18,.6,.48,trim,0,0,a)
 solid(x,z,3,.75,1,a)
 seats.push([x-.1*Math.sin(a),z-.1*Math.cos(a),a+Math.PI,.24])
 }}
 for(const x of [-4.5,4.5]){
  b(x,.58,13,2.6,.16,.7,wood)
  for(const y of [.88,1.16])b(x,y,13.32,2.6,.22,.12,wood)
  for(const dx of [-1,1])b(x+dx,.34,13,.15,.64,.52,trim)
  solid(x,13,2.6,.7,1.25)
  seats.push([x,12.89,Math.PI,.25])
 }
 const stone='#fcdfaf'
 if(island){
  // Preserve the plaza's existing basin and walkable perimeter.
  for(const [r,y,h,col] of [[5,.22,.25,'#b8946b'],[4.6,.5,.51,stone],[4.24,.78,.1,'#39bcd2'],
   [1.2,1.3,1,stone],[1.76,1.64,.18,'#c88d51'],[2.4,1.81,.22,stone],[2.76,1.95,.1,'#dfb471'],
   [2.63,2.03,.1,'#50c8d8'],[.67,2.54,.94,stone],[1.12,2.88,.17,stone],[1.42,3,.1,'#dfb471'],
   [1.34,3.075,.09,'#67dbeb']] as const)b(0,y,0,r,h,r,col,2)
  b(0,3.33,0,.39,.52,.39,'#ffcd66',1)
 }else{
 for(const [r,y,h,col] of [[5,.22,.25,'#b8946b'],[4.6,.5,.51,stone],[4.24,.78,.1,'#39bcd2'],[.7,1.32,1.32,stone],[2.3,1.93,.31,stone],[2,2.11,.1,'#52cfdc'],[.48,2.42,.66,stone]] as const)b(0,y,0,r,h,r,col,2)
 b(0,2.93,0,.73,.84,.73,'#ed9f22',1)
 }
 solid(0,0,4.65,4.65,2)
 // Set the welcome arch behind the fountain, with two small matching kiosks.
 for(const side of [-1,1]){
  b(side*3,2.28,-7,.33,4.56,.33,wood)
  b(side*2.53,3.93,-7,1.42,.19,.24,wood,0,-side*Math.PI/4)
  b(side*3,4.23,-7,.49,.19,.46,trim)
  b(side*3,.49,-7,.54,.8,.54,stone)
  solid(side*3,-7,.54,.54,4.87)
  const x=side*6.7
  for(const dx of [-1,1])b(x+dx*1.22,1.48,2,.15,2.96,.18,wood)
  b(x,.61,2,2.72,1,1.15,'#af6b40')
  b(x,1.16,2,2.94,.14,1.39,cream)
  b(x,2.28,2,2.98,.78,.21,trim)
  b(x,2.98,2,3.15,.23,1.84,side<0?'#277968':'#c15b3b',0,0,0,.12)
  b(x,2.8,2.91,3.15,.14,.08,cream)
  // Small bulbs under each awning share the plaza's emissive batch.
  for(let j=-3;j<=3;j++)b(x+j*.435,2.716+.006*j*j,2.93,.095,.11,.095,'#ffcd66',1)
  solid(x,2,2.85,1.35,3.1)
 }
 for(const side of [-1,1]){
  for(const x of [side*4.4,side*8.65]){
   b(x,.35,2,1.02,.48,1.02,'#be8052',2)
   b(x,.72,2,1.22,.77,1.14,'#62a45c',1)
   for(const dx of [-1,0,1]) b(x+dx*.31,1.06-Math.abs(dx)*.09,2+.16*dx,.25,.23,.25,dx===0?'#ffb742':cream,1)
   solid(x,2,.9,.9,1)
  }
 }
 b(0,4.55,-7,7.12,.36,.48,wood)
 b(0,4.8,-7,7.34,.14,.72,trim)
 // A low, angled map behind the left kiosk.
 b(-5.6,.68,-3.9,.55,1.14,.55,wood)
 b(-5.6,1.29,-3.9,2.75,.17,1.52,wood,0,0,0,.32)
 solid(-5.6,-3.9,2.75,1.5,1.6)
 if(!island)solid(3,3.55,.6,.6,1.9)
 return finish(true)
}
function Board({x,y,z,w,h,text,map=false}:{x:number;y:number;z:number;w:number;h:number;text:string;map?:boolean}){
 const texture=useMemo(()=>{
 const canvas=document.createElement('canvas')
 canvas.width=1024
 canvas.height=Math.round(1024*h/w)
 const g=canvas.getContext('2d')!
 g.fillStyle=text==='Hot Cocoa'||text==='Noël Post'?'#8d3d2b':text==='List a product'?'#853e2e':'#265749'
 g.fillRect(0,0,1024,canvas.height)
 g.strokeStyle='#f2cb84';g.lineWidth=5
 g.beginPath();g.roundRect(12,12,1000,canvas.height-24,16);g.stroke()
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff9df'
 const face='"Trebuchet MS", "Segoe UI", sans-serif'
 g.font='bold 120px '+face
 const size=Math.floor(Math.min(147,120*885/g.measureText(text).width))
 g.font='bold '+size+'px '+face
 const bounds=g.measureText(text)
 g.fillText(text,512,(map?87:canvas.height/2)+(bounds.actualBoundingBoxAscent-bounds.actualBoundingBoxDescent)/2)
 if(map){
  g.fillStyle='#91bd6a';g.fillRect(44,155,936,326)
  for(const {points,d} of streets){
   g.beginPath()
   points.forEach(([x,z],i)=>i?g.lineTo(512+x*4.5,318+z*1.58):g.moveTo(512+x*4.5,318+z*1.58))
   g.strokeStyle=d===4?'#777996':cream;g.lineWidth=d<0?5:9;g.stroke()
  }
  g.fillStyle='#57bfde';g.fillRect(44,307,936,21)
  g.fillStyle='#b97846'
  for(const x of bridges)g.fillRect(502+x*4.5,305,20,26)
  g.beginPath();g.arc(512,318,24,0,Math.PI*2);g.fillStyle=cream;g.fill()
 }
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;return t
 },[text,map,w,h])
 useEffect(()=>()=>texture.dispose(),[texture])
 return <mesh position={[x,y,z]} rotation-x={map ? .32-Math.PI/2 : 0}><planeGeometry args={[w,h]}/><meshBasicMaterial map={texture} side={T.DoubleSide}/></mesh>
}
export function Plaza({island=false,winter=false}:{island?:boolean;winter?:boolean}){
 const jets=useRef<T.InstancedMesh>(null!),m=useMemo(()=>new T.Matrix4(),[])
 useFrame(({clock})=>{if(island)return;for(let i=0;i<96;i++){const a=(i%8)*Math.PI*.25,t=(Math.floor(i/8)/12+clock.elapsedTime*.8)%1,r=.85+t*.99;m.makeTranslation(Math.sin(a)*r,2.16+t*.66-2*t*t,Math.cos(a)*r);jets.current.setMatrixAt(i,m)}jets.current.instanceMatrix.needsUpdate=true})
 return <>
 {island?<Cascade/>:<instancedMesh ref={jets} args={[undefined,undefined,96]}><sphereGeometry args={[.074,6,4]}/><meshBasicMaterial color="#a0ecf8"/></instancedMesh>}
 {island&&<>
  {['← Whispering Forest','↑ Moonlight Hills','↓ Sunset Beach'].map((text,i)=><Board key={text} x={3.94} y={2.56-i*.52} z={8.78} w={2.28} h={.43} text={text}/>)}
 </>}
 <Board x={-6.7} y={2.28} z={2.12} w={2.9} h={.69} text={winter?"Noël Post":island?"Postcards":"Leaderboard"}/>
 <Board x={-5.6} y={1.385} z={-3.869} w={2.6} h={1.38} text={island?"Island trails":"World map"} map={!island}/>
 <Board x={6.7} y={2.28} z={2.12} w={2.9} h={.69} text={winter?"Hot Cocoa":island?"Gelato":"List a product"}/>
 {!island&&<Founder p={guide} i={-5} position={[3,3.55]}/>}
 </>
}

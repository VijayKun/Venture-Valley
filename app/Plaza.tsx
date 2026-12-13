import * as T from 'three'
import {useMemo,useRef,useEffect} from 'react'
import {useFrame} from '@react-three/fiber'
import Founder from './Founder'
import {batch,wood,cream,trim} from './models'
import {Product} from './data'

export const guide:Product={category:'Guide',date:'2026-01-01',url:'/',status:'Undisclosed',visits:0,description:'Welcome to Venture Valley',id:'guide',name:'Welcome Plaza',founder:'Piper',accessory:'Scarf',shirt:'#19796a',hair:'#813923',cut:'Bun',slot:1}
export const places:[string,number,number][]=[['Leaderboard',-3.5,7.6],['Guide',3,3.55],['World map',-5,3],['List your building',6.7,2]]
export function plazaGround(night:boolean){
 const {b,solid,finish}=batch()
 b(0,.052,0,23,.09,23,'#c0a384',2)
 for(let j=0;j<11;j++){
 const n=Math.max(8,Math.round((j+.5)*6.3))
 for(let k=0;k<n;k++){
 const a=k*2*Math.PI/n+j*.37
 b(Math.sin(a)*(j+.5),.089,Math.cos(a)*(j+.5) ,Math.min(.965,2*(j+.12)*Math.tan(Math.PI/n)),.046,.964,['#e6caa5','#efd2ab','#f2dbb6','#e7ceab'][k%4],0,0,a)
 }}
 for(const side of [-1,1]){
 b(0,.047,side*12,4.6,.08,5.5,'#dfc9ad')
 for(const dx of [-1,1])for(let k=0;k<10;k++)b(dx*(1.8+k*1.25),.047,side*(8.2+k*.39),2.35,.06,2.53,'#e1c498',2)
 }
 for(let k=0;k<16;k++){
 const a=k*Math.PI/8,x=(k===1?6.8:k===15?-6.8:Math.sin(a)*9.7),z=Math.cos(a)*9.7
 if(k===0||k===8)continue
 if(k%4===2){
 b(x,2,z,.16,4,.16,trim,2);b(x,4.25,z,.66,.92,.66,night?'#ffc43c':cream)
 b(x,4.87,z,1.09,.45,1.09,trim,3);solid(x,z,.24,.24,4)
 b(x+.64,3.4,z,1.38,.09,.09,wood);b(x+.78,2.69,z,.88,1.4,.1,x>0?'#e07342':'#1c897e')
 }else if(k%4===0||k===7||k===9||k===1||k===15){
 b(x,1.8,z,.55,3.65,.55,wood,2);solid(x,z,.66,.66,5)
 for(let j=0;j<4;j++)b(x+Math.sin(j*2),4.25+j*.48,z+Math.cos(j*2),4.35,3.65,4.1,k%2?'#f7a4b3':'#78ad39',1)
 b(x,.24,z,3.2,.48,3.2,'#b49272',2)
 for(let j=0;j<23;j++){const u=x+Math.sin(j)*1.22,v=z+Math.cos(j)*1.22;b(u,.64,v,.89,.74,.87,'#78ad3a',1);b(u,.99,v,.28,.31,.3,j%2?'#ffb632':'#fff3cb',1)}
 }else if(k===5||k===11){
 b(x,.57,z,3,.16,.75,wood,0,0,a);b(x+.38*Math.sin(a),1,z+.38*Math.cos(a),3,.69,.15,wood,0,0,a)
 for(const side of [-1,1])b(x+side*Math.cos(a),.33,z-side*Math.sin(a),.18,.6,.48,trim,0,0,a)
 solid(x,z,1.6,2,1)
 }}
 const stone='#fcdfaf'
 for(const [r,y,h,col] of [[5,.22,.25,'#b8946b'],[4.6,.5,.51,stone],[4.24,.78,.1,'#39bcd2'],[.7,1.32,1.32,stone],[2.3,1.93,.31,stone],[2,2.11,.1,'#52cfdc'],[.48,2.42,.66,stone]] as const)b(0,y,0,r,h,r,col,2)
 b(0,2.93,0,.73,.84,.73,'#ed9f22',1);solid(0,0,4.65,4.65,2)
 for(const dx of [-1,1]){
 b(dx*4.6,3,-4,.38,6,.38,wood);solid(dx*4.6,-4,.4,.4,6)
 b(dx*4.6,6.12,-4,.7,.52,.7,'#edac42',3)
 b(-5+dx*1.59,1.45,3,.16,2.9,.22,wood)
 b(6.7+dx*1.46,1.62,2,.19,3.26,.2,wood)
 }
 b(0,5.18,-4,10.21,1.71,.36,trim)
 b(0,6.09,-4,10.55,.2,.62,'#277d6d')
 b(-5,2,3,3.62,2,.25,wood);b(-5,3.15,3,4,.32,.94,'#237367')
 solid(-5,3,3.6,.4,3)
 b(6.7,.61,2,3.2,1.2,1.54,'#b56839');b(6.7,1.25,2,3.55,.15,1.83,cream)
 for(let j=-5;j<=5;j++)b(6.7+j*.35,3.22,2,.35,.32,2.3,j%2?cream:'#d15537',0,0,0,.15)
 b(6.7,2.55,2,3.5,.77,.21,trim);solid(6.7,2,3.5,1.62,3.5)
 for(const side of [-1,1]){b(side*3.65,1.45,-6,.19,2.9,.19,wood);solid(side*3.65,-6,.25,.25,2)}
 // Revenue board on the left of the arrival path.
 for(const side of [-1,1])b(-3.5+side*1.3,1.24,7.6,.19,2.48,.23,wood)
 b(-3.5,1.8,7.6,3.25,1.5,.25,trim)
 b(-3.5,2.6,7.6,3.55,.17,.56,'#257362')
 for(let i=0;i<3;i++){
 const h=[.32,.52,.22][i]
 b(-3.5+(i-1)*.45,1.16+h/2,7.76,.38,h,.12,['#c2d6db','#ffcd66','#e39561'][i])
 }
 solid(-3.5,7.6,3.25,.4,2.7)
 solid(3,3.55,.6,.6,1.9)
 return finish(true)
}
function Board({x,y,z,w,h,text,map=false}:{x:number;y:number;z:number;w:number;h:number;text:string;map?:boolean}){
 const texture=useMemo(()=>{
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=map?520:180
 const g=canvas.getContext('2d')!
 g.fillStyle=text==='Venture Valley'?'#215b4b':'#75422a';g.fillRect(0,0,1024,canvas.height)
 g.strokeStyle='#efbd71';g.lineWidth=7;g.strokeRect(8,8,1008,canvas.height-16)
 g.fillStyle='#fff0bc';g.font='bold 122px Georgia';g.textAlign='center';g.fillText(text,512,129,910)
 if(map){g.fillStyle='#94c15c';g.fillRect(44,155,936,326);g.lineWidth=43;g.strokeStyle='#57bfde';g.beginPath();g.moveTo(44,316);g.lineTo(980,316);g.stroke();g.strokeStyle='#ffdd99';g.lineWidth=23;g.strokeRect(230,217,581,184);for(let j=0;j<4;j++){g.fillStyle=['#9f4c30','#fcae48','#563b76','#255691'][j];g.fillRect(j%2?775:196,j>1?371:189,65,65)}}
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;return t
 },[text,map])
 useEffect(()=>()=>texture.dispose(),[texture])
 return <mesh position={[x,y,z]}><planeGeometry args={[w,h]}/><meshBasicMaterial map={texture} side={T.DoubleSide}/></mesh>
}
export function Plaza(){
 const jets=useRef<T.InstancedMesh>(null!),m=useMemo(()=>new T.Matrix4(),[])
 useFrame(({clock})=>{for(let i=0;i<96;i++){const a=(i%8)*Math.PI*.25,t=(Math.floor(i/8)/12+clock.elapsedTime*.8)%1,r=.85+t*.99;m.makeTranslation(Math.sin(a)*r,2.16+t*.66-2*t*t,Math.cos(a)*r);jets.current.setMatrixAt(i,m)}jets.current.instanceMatrix.needsUpdate=true})
 return <>
 <instancedMesh ref={jets} args={[undefined,undefined,96]}><sphereGeometry args={[.074,6,4]}/><meshBasicMaterial color="#a0ecf8"/></instancedMesh>
 <Board x={0} y={5.18} z={-3.8} w={10} h={1.58} text="Venture Valley"/>
 <Board x={-3.5} y={2.1} z={7.74} w={3.12} h={.65} text="Leaderboard"/>
 <Board x={-5} y={2} z={3.14} w={3.38} h={1.75} text="World map" map/>
 <Board x={6.7} y={2.55} z={2.12} w={3.45} h={.73} text="Build your place in this world."/>
 {['← Founder’s Village','← Startup Town','Indie Outskirts →','SaaS City →','Unicorn District ↑'].map((name,j)=><Board key={name} x={j<2?-3.65:3.65} y={2.72-(j<2?j:j-2)*.68} z={-5.88} w={3.65} h={.61} text={name}/>)}
 <Founder p={guide} i={-5} position={[3,3.55]}/>
 </>
}

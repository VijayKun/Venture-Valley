import * as T from 'three'
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {library,facadeScale} from './app/registry'
import {plot,Product} from './app/data'
import fs from 'node:fs'
;(globalThis as any).FileReader=class{result:any;onloadend:any;async readAsArrayBuffer(b:Blob){this.result=await b.arrayBuffer();this.onloadend()}}
const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),ball=new T.IcosahedronGeometry(.5,0),round=new T.CylinderGeometry(.5,.5,1,12),hip=new T.CylinderGeometry(.29,.71,1,4,1,false,Math.PI/4)
const materials=new Map<string,T.Material>()
function assemble(t:number,v:number,far:boolean){
 const group=new T.Group();group.name=far?'far':'near'
 const parts=new Map<string,T.BufferGeometry[]>()
 const {w,h,d}=plot({assigned:t,variant:v,slot:v} as Product),r=w/2
 const ivory='#f4dfbb',oak='#925637',ink='#4c3939',steel='#344c60',silver='#b6d4d6',brick='#b66046',roof='roof',wall='wall'
 function part(shape:T.BufferGeometry,x:number,y:number,z:number,W:number,H:number,D:number,color:string,yaw=0,roll=0,slot='details'){
 const g=shape.clone()
 if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
 g.deleteAttribute('uv')
 g.scale(W,H,D).rotateZ(roll).rotateY(yaw).translate(x,y,z)
 if(color===roof||color===wall){slot=color;color=slot===roof?'#ffffff':d<2?['#f6dca8','#edb67d','#d4c8b8','#fff0d5','#e2ae83','#ffe0b0'][v]:'#f4efdf'}
 const rgb=new T.Color(color)
 const attr=new T.Uint8BufferAttribute(new Uint8Array(g.attributes.position.count*3),3,true)
 for(let j=0;j<attr.count;j++)attr.setXYZ(j,rgb.r,rgb.g,rgb.b)
 g.setAttribute('color',attr)
 if(!parts.has(slot))parts.set(slot,[])
 parts.get(slot)!.push(g)
 }
 function box(x:number,y:number,z:number,W:number,H:number,D:number,c:string,roll=0,yaw=0){part(cube,x,y,z,W,H,D,c,yaw,roll)}
 let seed=(t*113+v*173+23)
 function pane(x:number,y:number,z:number,W:number,H:number,a=0,lamp=false){
 seed=(seed*16807)%2147483647
 const n=seed%100
 const light=lamp?'#ffbb60':n<(d===0?22:d===1?36:54)?'#040b16':d===0||n>85?'#ffb85b':n>69?'#ffe2aa':'#aad9ff'
 part(plane,x,y,z,W,H,1,light,a,0,'glass')
 }
 function planter(x:number,y:number,z:number,length:number,flowers=false){
 box(x,y+.15,z,length,.3,.46,d<2?oak:ivory)
 box(x,y+.37,z,length*.98,.23,.43,'#5d9547')
 if(!far)for(let j=-1;j<2;j++)part(ball,x+j*length*.29,y+.55,z,.43,.45,.41,flowers?(j?'#f57761':'#ffd055'):'#89b846')
 }
 function balcony(x:number,y:number,z:number,length:number){
 box(x,y,z,length,.16,1,ivory)
 box(x,y+.7,z+.45,length,.1,.12,ink)
 if(!far)for(let i=0;i<7;i++)box(x+length*(i/6-.49),y+.35,z+.45,.055,.72,.055,steel)
 }
 function gable(x:number,y:number,z:number,W:number,D:number,rise:number){
 const a=Math.atan2(rise,W/2),len=Math.hypot(W/2,rise)
 for(const s of [-1,1]){
 box(x+s*W/4,y+rise/2,z,len+.12,.24,D,roof,-s*a)
 box(x+s*W/4,y+rise/2-.1,z+D/2,len+.12,.15,.14,ink,-s*a)
 }
 for(let j=0;j<6;j++)box(x,y+rise*(j+.5)/6,z,W*(1-(j+1)/7)*.9,rise/6,D-.38,wall)
 box(x,y+rise,z,.22,.22,D+.08,ink)
 }
 function chimney(x:number,Y:number){
 box(x,Y-.78,-.62,.61,1.8,.67,brick)
 box(x,Y+.1,-.62,.8,.2,.8,ink)
 }
 function cottageWindow(x:number,y:number,z:number,W:number,H:number,angle=0){
 box(x,y,z,W+.17,H+.18,.14,ink,0,angle)
 pane(x+Math.sin(angle)*.08,y,z+Math.cos(angle)*.08,W,H,angle)
 if(!far){
 box(x,y,z,.055,H,.21,ivory,0,angle)
 box(x,y+.14,z,W,.055,.21,ivory,0,angle)
 }
 }
 function garden(y:number){
 box(0,y,0,w-.3,.14,w-.3,'#8bb457')
 for(const s of [-1,1]){
 planter(s*r*.66,y+.08,.55,1.2)
 if(!far){box(s*r*.65,y+.6,-1,.15,1,.15,oak);part(ball,s*r*.65,y+1.3,-1,1.3,1.48,1.22,'#66a153')}
 }
 }
 const base=d===2?5.18:5.5
 // Entry steps, fluted surrounds and a lantern pair share the existing detail batch.
 if(!far){
  box(0,.055,r+.33,2.12,.11,.95,'#b39b89')
  box(0,.137,r+.25,1.85,.07,.64,ivory)
  for(const side of [-1,1]){
   box(side*.81,.28,r+.165,.27,.42,.27,ivory)
   box(side*.81,2.25,r+.175,.29,.14,.28,ivory)
   for(const y of [1.84,2.31])box(side*1.03,y,r+.16,.29,.08,.24,'#bc803c')
   if(d<2){
    const x=side*r*.66
    box(x,.78,r+.035,1.18,.102,.34,ivory)
    box(x,2.3,r+.035,1.19,.105,.27,oak)
    for(let j=0;j<5;j++){
     const X=x+(j-2)*.243
     const tone=j%2?ivory:roof
     box(X,2.43,r+.18,.245,.1,.68,tone)
     box(X,2.31,r+.49,.245,.19,.1,tone)
    }
    for(const a of [-1,1]){
     box(side*r,.95,a*.97,.31,.12,1.42,ivory)
     box(side*r,2.31,a*.97,.3,.11,1.41,oak)
    }
    for(let j=0;j<5;j++)box(side*(r-.155),.31,(j-2)*.88,.15,.4,.82,'#af9176')
   }else{
    box(side*(r*.64),1.68,r-.04,.078,2.85,.08,silver)
    box(side*(r*.64),2.22,r-.04,r*.54,.073,.08,silver)
    for(let j=0;j<4;j++)box(side*(r-.035),base*.5,(j-1.5)*(w-.5)/3,.13,base,.105,silver)
   }
  }
 }
 // Lobby anchors match the interactive door, founder and sign.
 const lintel=d===0?2.52:d===1?2.63:3.06
 for(const s of [-1,1]){
 box(s*.81,1.17,r+.09,.19,2.34,.27,d<2?ink:steel)
 if(!far){
 box(s*1.03,2.08,r+.13,.24,.53,.17,ink)
 pane(s*1.03,2.08,r+.224,.17,.39,0,true)
 planter(s*(r-.53),.05,r+.12,.83,d===0)
 }}
 box(0,lintel-.14,r+.1,2.28,.29,.54,roof)
 if(d<2){

 const Y=d===0?3.74:t===2?4.4:6.4
 const body=Y
 box(0,body/2,0,w-.38,body,w-.28,wall)
 box(0,.21,0,w-.22,.42,w-.14,d?'#899897':'#9c7963')
 for(const s of [-1,1]){
 {
 cottageWindow(s*r*.66,1.52,r-.1,d?1.23:.91,1.38)
 if(!d&&!far)planter(s*r*.66,.58,r+.02,1.04,true)
 }
 if(!far)for(const a of [-1,1])cottageWindow(s*(r-.16),1.62,a*.97,1.12,1.2,s*Math.PI/2)
 if(!d||v===2){
 box(s*(r-.24),body/2,r-.08,.2,body,.23,ink)
 box(s*(r-.24),body/2,-r+.15,.18,body,.18,ink)
 }
 if(Y>5)cottageWindow(s*1.42,4.18,r-.1,1.94,1.69)
 }
 if(!d){
 box(0,body-.18,r-.06,w-.22,.19,.23,oak)
 switch(v){
 case 0:
 part(hip,0,Y+.5,0,w+.26,1.24,w+.27,roof)
 box(0,Y+1.21,0,2.61,.24,2.55,ink)
 box(0,2.52,r,w,.16,.65,ink)
 for(const s of [-1,1])box(s*2.32,2.65,r,.5,.16,.62,ink,s*.34)
 break
 case 1:
 // Timber studio with a round corner turret and copper finial.
 gable(.39,Y,0,w-.65,w+.12,1.58)
 part(round,-1.56,2.18,1.53,1.86,4.36,1.86,wall)
 for(const y of [.35,2.54,4.32])part(round,-1.56,y,1.53,2,.18,2,ink)
 part(new T.ConeGeometry(.5,1,12),-1.56,5.29,1.53,2.46,1.87,2.46,roof)
 part(ball,-1.56,6.25,1.53,.35,.4,.35,'#f6b340')
 cottageWindow(.39,4.25,r-.08,.76,.81)
 for(const side of [-1,1]){
  box(.39+side*.69,4.03,r-.08,.12,.91,.14,oak,side*.5)
  box(side*1.64,2.48,r+.09,1.38,.16,.65,roof)
 }
 if(!far)planter(.39,3.67,r+.04,.98,true)
 break
 case 2:
 gable(0,Y,0,w+.1,w+.07,1.49);chimney(-1.49,Y+2.37)
 if(!far)for(let j=0;j<7;j++)for(const s of [-1,1])box(s*(r-.32),.4+j*.48,r-.01,j%2?.44:.66,.43,.18,j%2?'#a59583':'#b9a996')
 break
 case 3:
 gable(0,Y,0,w+.16,w+.08,2.28);chimney(1.55,Y+1.85)
 cottageWindow(0,4.53,r-.05,1,1.1)
 for(const s of [-1,1])box(s*.92,4.12,r-.04,.14,1.38,.15,oak)
 break
 case 4:
 box(0,Y+.41,0,w+.09,.23,w+.18,roof,.218)
 box(1.26,Y+.19,0,2.13,.8,w-.28,oak)
 pane(1.21,Y+.28,r-.12,1.85,.42)
 if(!far)for(let i=-4;i<=4;i++)box(i*.51,2.54,r,.51,.15,.81,i%2?ivory:roof)
 break
 case 5:
 part(hip,0,Y+.75,0,w+.22,1.52,w+.22,roof)
 box(0,2.61,r,w+.08,.19,.79,roof)
 for(const s of [-1,1]){
 box(s*2.23,1.26,r+.27,.16,2.58,.16,ivory)
 box(s*1.68,.64,r+.31,1.38,.12,.12,ivory)
 if(!far)for(let i=0;i<5;i++)box(s*(1.07+i*.26),.34,r+.3,.11,.68,.11,ivory)
 }
 }
 }else{
 switch(v){
 case 0:box(.46,Y+.48,-.38,w-1.18,.98,w-.97,steel);box(0,Y,0,w,.23,w,ivory);pane(.54,Y+.54,r-.85,3.34,.51);break
 case 1:gable(0,Y,0,w+.05,w,1.83);chimney(1.8,Y+1.86);balcony(0,3.19,r-.14,4.58);break
 case 2:
 for(const y of [2.58,Y])part(hip,0,y+.37,0,w+.15,.84,w+.12,roof)
 for(const s of [-1,1]){box(s*1.59,2.58,r+.14,1.3,.48,.11,'#ab4441');pane(s*2.16,2.14,r+.21,.26,.65,0,true)}
 break
 case 3:{
 // Pastel shop, stepped parapet and a striped canopy with scalloped trim.
 box(0,Y+.15,0,w,.41,w,'#f8af9c')
 box(0,Y+.36,0,w+.19,.17,w+.19,ivory)
 part(hip,0,Y+.77,0,w-.21,.77,w-.21,roof)
 box(0,Y+1.21,0,2.36,.2,2.36,ivory)
 for(const side of [-1,1]){
  box(side*(r-.25),Y/2,r-.12,.24,Y,.26,ivory)
  cottageWindow(side*1.98,Y-.65,r-.11,.66,1.12)
  planter(side*1.93,Y-1.63,r+.04,.98,true)
 }
 for(let j=-5;j<=5;j++){
  const tint=j%2?ivory:roof
  box(j*.5,2.57,r+.24,.5,.15,.92,tint)
  if(!far)part(round.clone().rotateX(Math.PI/2),j*.5,2.51,r+.68,.5,.39,.1,tint)
 }
 break
 }
 case 4:box(-1.96,Y*.56,0,1.24,Y*1.12,w-.38,roof);balcony(.39,3.14,r-.1,4.43);box(0,Y,0,w,.26,w,ivory);break
 case 5:garden(Y);balcony(0,3.1,r-.12,4.87);box(.74,Y+.67,-1,1.72,1.33,2,roof)
 }
 }
 }else{
 // Each block owns its curtain wall. Far meshes retain the same massing.

 const shell=d===2&&(v===1||v===3)?brick:steel
 box(0,base/2,0,w-.2,base,w-.19,shell)
 box(0,base-.08,0,w,.2,w,silver)
 for(const s of [-1,1]){
 pane(s*r*.64,1.62,r-.084,r*.53,2.77)
 for(const row of [1.36,3.64])for(let j=0;j<3;j++)pane(s*(r-.09),row,(j-1)*(w-.5)/3,(w-.8)/3,1.88,s*Math.PI/2)
 box(s*(r-.28),base/2,r-.03,.33,base,.29,v%2?ivory:roof)
 }
 box(0,2.77,r,w-.6,.14,.79,v%2?silver:roof)
 function block(x:number,z:number,W:number,D:number,lo:number,hi:number,c=shell){
 const H=hi-lo
 box(x,(hi+lo)/2,z,W,H,D,c)
 const rows=Math.max(1,Math.floor(H/(far?5.8:2.95)))
 const floor=H/rows
 for(let j=0;j<rows;j++){
 const y=lo+(j+.5)*floor
 for(let side=0;side<4;side++){
 const a=side*Math.PI/2,L=side%2?D:W,R=(side%2?W:D)/2+.02
 const count=far?1:Math.max(1,Math.floor(L/(v%2?1.42:1.8)))
 for(let col=0;col<count;col++){
 const u=L*((col+.5)/count-.5)
 pane(x+Math.sin(a)*R+Math.cos(a)*u,y,z+Math.cos(a)*R-Math.sin(a)*u,L/count*(v===1&&d===2?.63:.88),floor*(v===1?.63:.76),a)
 }}
 if(!far&&j%3===0&&W>3.5){
  for(const side of [-1,1])box(x+side*(W/2-.09),y,z+D/2+.045,.105,floor,.105,silver)
  if(v%2===0&&j>0)planter(x,y-floor*.46,z+D/2+.1,W*.54)
 }
 if(!far&&j%2===0)box(x,y+floor*.48,z,W+.12,.12,D+.12,v%2?roof:silver)
 }
 box(x,hi,z,W+.14,.28,D+.14,ivory)
 }
 function cylinder(x:number,z:number,W:number,lo:number,hi:number){
 const H=hi-lo,N=far?6:12
 part(round,x,(lo+hi)/2,z,W,H,W,steel)
 const rows=Math.max(1,Math.floor(H/(far?6:2.95)))
 for(let j=0;j<rows;j++){
 for(let i=0;i<N;i++){
 const a=(i+.5)*2*Math.PI/N,R=W*(far?.504:.485)
 pane(x+Math.sin(a)*R,lo+(j+.5)*H/rows,z+Math.cos(a)*R,W*(far?.44:.235),H/rows*.81,a)
 }
 if(!far&&j%3===0)part(round,x,lo+j*H/rows,z,W+.23,.21,W+.23,silver)
 }
 part(round,x,hi,z,W+.3,.32,W+.3,roof)
 }
 function spire(x:number,y:number,H:number){
 part(round,x,y+H/2,0,.19,H,.19,silver)
 pane(x,y+H,.12,.23,.25,0,true)
 }

 if(d===2){
 switch(v){
 case 0:{
 // Terraced clock loft with a recessed top floor and brass dial.
 block(0,0,w-.5,w-.62,base,h-1.12,roof)
 block(0,-.4,w-2.1,w-2.4,h-1.12,h,steel)
 box(0,h-.74,r-.37,2.3,3.1,.86,roof)
 box(0,h+.83,r-.37,2.58,.22,1.06,ivory)
 const dial=round.clone().rotateX(Math.PI/2)
 part(dial,0,h-.63,r+.13,1.97,1.97,.18,'#daa252')
 part(dial,0,h-.63,r+.25,1.64,1.64,.12,'#fff2cc')
 box(.21,h-.48,r+.34,.07,.58,.06,ink,-.96)
 box(-.18,h-.35,r+.35,.08,.7,.06,ink,.57)
 for(const side of [-1,1]){
  box(side*(r-.32),h/2-.35,r-.16,.23,h-.7,.27,ivory)
  box(side*2.09,2.94,r+.16,1.62,.38,.76,'#efaa5a')
  planter(side*2.16,5.3,r-.1,1.21,true)
 }
 break
 }
 case 1:block(0,0,w-.55,w-.6,base,h,brick);chimney(-1.8,h+1.36);for(const s of [-1,1])box(s*1.8,h/2,r-.24,.22,h,.24,brick);break
 case 2:block(0,0,w-.27,w-.27,base,h*.8);garden(h*.8+.18);block(-.61,-.55,w-2,w-2,h*.8,h);break
 case 3:
 block(0,0,w-.51,w-.59,base,h-1.6,brick)
 for(const s of [-1,1])gable(s*1.49,h-1.55,0,2.87,w-.45,1.65)
 break
 case 4:
 block(0,-1.36,w-.4,3,base,h)
 for(const s of [-1,1])block(s*2,1.48,1.72,2.57,base,h-.94)
 planter(0,base+.1,2.45,1.93)
 break
 case 5:block(-.99,0,3.83,w-.65,base,h);block(1.91,-.68,1.7,4.28,base,h*.74,roof);box(.49,h*.49,2.96,.37,h,.29,silver)
 }
 if(!far&&v!==3)for(const s of [-1,1])box(-.53,h+.41,s*.61,1.24,.57,.84,steel)
 }else if(d===3){
 switch(v){
 case 0:cylinder(0,0,w-.35,base,h);break
 case 1:for(let i=0;i<3;i++)block(-i*.52,0,w-.46-i*1.27,w-.4-i*.89,i===0?base:h*(.35+i*.21),h*(.56+i*.21));break
 case 2:for(const s of [-1,1])block(s*1.81,s*.4,2.78,5,base,h*(s>0?.8:1));box(0,h*.41,0,.95,h*.78,2.62,silver);break
 case 3:block(0,0,w-1.14,w-.78,base,h);for(const s of [-1,1])box(s*2.91,h*.51,0,.38,h*.99,5.94,silver);spire(0,h,3.8);break
 case 4:for(let i=0;i<4;i++){const y=base+(h-base)*i/4;block(0,-i*.58,w-.44,w-.44-i*1.23,y,y+(h-base)/4);planter(0,y+(h-base)/4+.14,2.65-i*1.23,5.63)}break
 case 5:for(let i=0;i<3;i++)block(i%2?.87:-.87,0,4.74,5.73,base+i*(h-base)/3,base+(i+1)*(h-base)/3,i%2?roof:steel)
 }
 }else{
 switch(v){
 case 0:
 cylinder(0,0,5.4,base,h)
 for(const s of [-1,1]){box(s*2.76,h*.47,0,.55,h*.89,2.57,ivory,s*.018);box(s*2.77,h*.48,1.34,.21,h*.79,.16,roof,s*.018)}
 part(round,0,h-.48,0,7,.86,7,silver);spire(0,h,4)
 break
 case 1:
 for(const s of [-1,1])block(s*2.29,0,2.49,5.65,base,h)
 for(const y of [.49,.83])block(0,0,2.02,2.38,h*y,h*y+2.96,roof)
 break
 case 2:cylinder(0,0,6.94,base,h-3);cylinder(0,0,5.33,h-3,h);break
 case 3:
 for(let i=0;i<5;i++)block(0,0,7-i,7-i,base+(h-base)*i/5,base+(h-base)*(i+1)/5)
 spire(0,h,6);break
 case 4:
 block(0,0,5.94,5.75,base,h-4)
 for(let i=0;i<12;i++){
 const a=i*Math.PI/6,H=4+Math.cos(a*3)*1.85
 box(Math.sin(a)*3,h-4+H/2,Math.cos(a)*3,.44,H,.44,silver)
 pane(Math.sin(a)*3.34,h-4+H/2,Math.cos(a)*3.34,.26,H*.86,a,true)
 }
 spire(0,h-4,7);break
 case 5:
 block(0,-1.8,6.89,3.23,base,h)
 cylinder(-1.77,1.55,3.18,base,h*.52)
 block(1.74,1.58,2.96,2.91,base,h*.68,roof)
 planter(1.72,h*.68+.14,2.36,2)
 }
 }
 }
 for(const [k,list] of parts){
 if(!materials.has(k)){const m=new T.MeshStandardMaterial({vertexColors:true});m.name=k;materials.set(k,m)}
 const merged=mergeGeometries(list).scale(1,facadeScale,1)
 group.add(new T.Mesh(merged,materials.get(k)))
 }
 return group
}
async function run(){
 fs.mkdirSync('public/buildings',{recursive:true})
 for(const info of library){
 const scene=new T.Group()
 scene.add(assemble(info.t,info.v,false),assemble(info.t,info.v,true))
 const data=await new GLTFExporter().parseAsync(scene,{binary:true}) as ArrayBuffer
 fs.writeFileSync('public'+info.asset,Buffer.from(data))
 }
 console.log(library.length,'buildings')
}
run()

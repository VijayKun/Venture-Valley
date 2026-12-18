import {useFrame} from '@react-three/fiber'
import {useLayoutEffect} from 'react'
import {animals,prepareAnimals} from './wildlife'
import {living} from './living'
import {usePieces} from './Residents'
import {elevation} from './land'
import type {Solid} from '../models'

export function Fauna({walls}:{walls:Solid[]}){
 const {meshes,at,part:p,reset,finish}=usePieces()
 useLayoutEffect(()=>prepareAnimals(walls),[walls])
 useFrame(()=>{
 reset()
 const t=living.reduced?0:living.time
 for(const a of animals){
 if(!a.active)continue
 const {x,z,yaw,phase,state,kind}=a
 const fox=kind==='fox',cat=kind==='cat',bird=kind==='bird',rabbit=kind==='rabbit'
 const quiet=state==='sleep'||state==='hide'||state==='rest'
 const stroke=state==='pet'||state==='stretch'
 const motion=living.reduced?0:a.move
 const hop=(rabbit||bird)&&!a.arc?Math.abs(Math.sin(phase))*motion*.22:0
 const y=elevation(x,z)+(Math.hypot(x,z)<11.5?.12:0)
 const cream='#fff2d1',black='#30232b'
 const fur=fox?'#df6227':cat?'#be7c4c':rabbit?'#ceac93':'#556582'
 at(x,y+.012,z,yaw)
 p(0,0,0,bird?.44:.77,.021,bird?.51:1,'#897f79',1)
 if(bird){
 const lift=a.arc*2.8
 at(x,y+lift+hop,z,yaw)
 p(0,.23,0,.37,.34,.56,cream,1)
 p(0,.38,.18,.33,.32,.35,fur,1)
 p(0,.34,.43,.065,.06,.25,'#eb9c42')
 p(0,.22,-.28,.18,.07,.26,black,0,0,.32)
 for(let side=-1;side<=1;side+=2){
 p(.11*side,.4,.28,.055,.055,.055,black,1)
 p(.08*side,.09,0,.032,.16,.032,'#e88337')
 p(side*(.15+.21*a.arc),.26,0,.15+.38*a.arc,.12,.4,fur,1,side*Math.sin(t*13)*a.arc)
 }
 continue
 }
 const size=rabbit?.72:cat?.85:1
 const base=(quiet?.23:stroke?.37:.43)+.012*Math.sin(t*3)
 const tilt=fox&&a.react>living.time?.26:stroke?-.15:0
 const step=Math.sin(phase)*motion
 const head=(quiet?.39:stroke?.52:.72)+.02*Math.sin(t*2)
 const tail=cat?.42*Math.sin(t*2):.18*Math.sin(t*2)
 at(x,y+hop,z,yaw)
 function ball(u:number,v:number,r:number,w:number,h:number,d:number,col:string,roll=0,pitch=0){
 p(u*size,v*size,r*size,w*size,h*size,d*size,col,1,roll,pitch)
 }
 ball(0,base,0,.61,.56,stroke?1.02:.87,fur,0,stroke?.2:0)
 ball(0,base,.23,.49,.49,.44,cream)
 for(let j=0;j<4;j++){
 const side=j%2?1:-1,front=j<2?1:-1
 ball(.18*side,quiet?.11:.18,front*.24+side*front*step*.09,.17,quiet?.17:.35,.21,fox?black:cream,0,.52*step*side*front)
 }
 if(rabbit)ball(0,base,-.41,.32,.32,.32,cream)
 else {
 ball(.14*Math.sin(tail),base+.18,-.55,cat?.18:.37,cat?.69:.82,cat?.17:.37,fur,tail,-.76)
 ball(.33*Math.sin(tail),base+.46,-.8,cat?.17:.29,.29,cat?.16:.3,cream,tail,-.76)
 }
 at(x+.34*size*Math.sin(yaw),y+hop+head*size,z+.34*size*Math.cos(yaw),yaw)
 ball(0,0,0,.75,.64,.64,fur,tilt)
 for(let side=-1;side<=1;side+=2){
 const ear=side*(rabbit?.18+.22*Math.pow(Math.sin(4*t),8):.38)+tilt
 ball(.21*side,rabbit?.46:.27,0,.22,rabbit?.72:.42,.18,fur,-ear)
 ball(.21*side,rabbit?.45:.27,.051,.13,rabbit?.53:.28,.14,'#f19b91',-ear)
 ball(.15*side,.03+tilt*side*.16,.272,.077,quiet||stroke?.025:.115,.065,black)
 if(!quiet&&!stroke)ball(.15*side,.057+tilt*side*.16,.3,.025,.027,.024,'#ffffff')
 ball(.088*side,-.1,.263,.23,.19,fox?.35:.19,cream)
 if(cat)ball(.084*side,.2,.217,.047,.14,.06,'#754431',side*.24)
 }
 ball(0,-.067,fox?.457:.36,.102,.075,.076,fox?black:'#864541')
 }
 finish()
 })
 return meshes
}

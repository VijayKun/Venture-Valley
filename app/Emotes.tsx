import {useEffect,useRef,useState} from 'react'
import {Hand,PartyPopper,Music2,Heart,RotateCw,Smile,X} from 'lucide-react'
import {useWorld} from './data'
import type {trailRig} from './TrailRig'

const gestures=[
 {name:'Wave',icon:Hand,duration:2.3},
 {name:'Cheer',icon:PartyPopper,duration:2.1},
 {name:'Dance',icon:Music2,duration:3.4},
 {name:'Bow',icon:Heart,duration:2.2},
 {name:'Spin',icon:RotateCw,duration:2.1}
] as const
let active:typeof gestures[number]|undefined
let started=0, facing:number|undefined
const smooth=(x:number)=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}

// Layer the pose on top of the normal walking rig. Never rotate the camera or collider.
export function pose(rig:ReturnType<typeof trailRig>,cancel:boolean,cameraYaw:number,bodyYaw:number){
 const {root,head,left,right,legs}=rig
 const t=(performance.now()-started)/1000
 if(cancel||!active||t>=active.duration)active=undefined
 head.rotation.x=root.rotation.z=root.position.y=0
 root.rotation.y=Math.PI
 if(!active)return
 const a=smooth(t/.38)*smooth((active.duration-t)/.38)
 const beat=Math.sin(t*9)
 const turn=cameraYaw-bodyYaw+Math.PI
 facing??=Math.atan2(Math.sin(turn),Math.cos(turn))
 root.rotation.y+=a*facing
 switch(active.name){
  case 'Wave':
   right.rotation.z+=a*(2.25+.38*Math.sin(t*14))
   head.rotation.z+=.12*a
   break
  case 'Cheer':
   right.rotation.z+=a*(2.18+.2*beat)
   left.rotation.z=-right.rotation.z
   root.position.y=.27*a*Math.abs(beat)
   head.rotation.x=-.14*a
   break
  case 'Dance':
   root.rotation.z=.1*a*beat
   root.rotation.y+=.28*a*beat
   head.rotation.z-=.21*a*beat
   left.rotation.z-=a*(1.1+.85*beat)
   right.rotation.z+=a*(1.1-.85*beat)
   legs[0].rotation.x-=.64*a*Math.max(0,beat)
   legs[1].rotation.x-=.64*a*Math.max(0,-beat)
   root.position.y=.065*a*Math.abs(beat)
   break
  case 'Bow':
   head.rotation.x=.68*smooth((t-.35)/.5)*smooth((1.85-t)/.5)
   left.rotation.x=right.rotation.x=-.95*a
   left.rotation.z+=.82*a
   right.rotation.z-=.82*a
   break
  case 'Spin':
   root.rotation.y+=2*Math.PI*smooth((t-.35)/1.4)
   left.rotation.z-=1.36*a
   right.rotation.z+=1.36*a
   root.position.y=.12*a
 }
}

export function Emotes(){
 const [open,toggle]=useState(false)
 const box=useRef<HTMLDivElement>(null)
 function play(index:number){
  useWorld.setState({ride:false,sit:false})
  active=gestures[index]
  facing=undefined
  started=performance.now()
  toggle(false)
 }
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(e.target instanceof HTMLTextAreaElement||e.target instanceof HTMLInputElement||e.repeat||e.ctrlKey||e.metaKey||e.altKey||useWorld.getState().panel)return
   if(e.key.toLowerCase()==='g')toggle(v=>!v)
   else if(/^[1-5]$/.test(e.key))play(Number(e.key)-1)
   else if(e.key==='Escape'){toggle(false);active=undefined}
   else if(/^(w|a|s|d|Arrow.*| )$/i.test(e.key))toggle(false)
  }
  function outside(e:PointerEvent){if(!box.current?.contains(e.target as Node))toggle(false)}
  window.addEventListener('keydown',key)
  window.addEventListener('pointerdown',outside)
  return ()=>{
   active=undefined
   window.removeEventListener('keydown',key)
   window.removeEventListener('pointerdown',outside)
  }
 },[])
 return <div className="emotes" ref={box}>
  <button data-tip="Emotes · G" aria-label="Emotes" aria-expanded={open} onClick={()=>toggle(!open)}>{open?<X size={21}/>:<Smile size={21}/>}</button>
  {open&&<div className="glass gestures" role="group" aria-label="Character emotes">
   {gestures.map(({name,icon:Icon},i)=><button key={name} title={name+' ('+(i+1)+')'} onClick={()=>play(i)}>
    <Icon size={20}/>{name}<kbd>{i+1}</kbd>
   </button>)}
  </div>}
 </div>
}

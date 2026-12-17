"use client"
import {useEffect,useRef} from 'react'
import {Map as Atlas,Moon,Sun,X} from 'lucide-react'
import Scene from '../Scene'
import {TravelTools} from '../TravelTools'
import {Emotes} from '../Emotes'
import {useWorld,set,control as c} from '../data'
import Landscape from './Landscape'
import {destinations,outline,trails,homes} from './land'
import './island.css'

const coast=outline().join(' ')
function release(){
 c.keys.clear()
 c.joy=[0,0]
 c.brake=false
}
function toggleMap(){
 release()
 set({panel:useWorld.getState().panel?'':'Island'})
}
function travel(d:typeof destinations[number]){
 release()
 c.warp=[d.x,d.z,d.yaw]
 set({sit:false,ride:false,panel:''})
}

function MapDialog(){
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{dialog.current?.showModal()},[])
 return <dialog ref={dialog} className="atlas" onCancel={toggleMap}>
  <div className="atlasTop">ROGOR Island<button aria-label="Close map" onClick={toggleMap}><X/></button></div>
  <svg viewBox="-155 -146 310 292" role="img" aria-label="Island trails and current position">
   <polygon points={coast} fill="#96bf78" stroke="#ffe3a5" strokeWidth="7"/>
   <ellipse cx="-60" cy="-8" rx="10" ry="8" fill="#72c7d6"/>
   {trails.map((t,i)=><polyline key={i} points={t.join(' ')} stroke="#fff1c8" strokeWidth="3" fill="none"/>)}
   {homes.map(h=><rect key={h.x} x={h.x-3} y={h.z-3} width="6" height="6" fill={h.color}/>)}
   {destinations.map((d,i)=><g key={d.name} transform={'translate('+d.x+' '+d.z+')'}>
    <circle r="10" fill={d.color} stroke="#fff8df" strokeWidth="2"/>
    <text textAnchor="middle" y="4" fontWeight="900" fill="white" fontSize="12">{i+1}</text>
   </g>)}
   <circle cx={c.x} cy={c.z} r="4" stroke="white" strokeWidth="2" fill="#142854"/>
  </svg>
  <div className="routes">{destinations.map((d,i)=><button key={d.name} onClick={()=>travel(d)}>
   <span style={{background:d.color}}>{i+1}</span><div>{d.name}<small>{d.hint}</small></div>
  </button>)}</div>
 </dialog>
}
function Stick(){
 function move(e:React.PointerEvent<HTMLDivElement>){
  const el=e.currentTarget
  if(!el.hasPointerCapture(e.pointerId))return
  const r=el.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
  const m=Math.max(34,Math.hypot(x,y))
  c.joy=[x/m,y/m]
  el.children[0].setAttribute('style','transform:translate('+x/m*34+'px,'+y/m*34+'px)')
 }
 return <div className="isleStick" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);move(e)}} onPointerMove={move}
  onLostPointerCapture={e=>{c.joy=[0,0];e.currentTarget.children[0].removeAttribute('style')}}><i/></div>
}
export default function Island(){
 const zone=useWorld(s=>s.zone),night=useWorld(s=>s.night),open=useWorld(s=>s.panel==='Island')
 useEffect(()=>{
  set({minutes:930,night:false})
  travel(destinations[0])
  function down(e:KeyboardEvent){
   if(e.ctrlKey||e.metaKey||e.altKey)return
   const key=e.key.toLowerCase()
   if(key==='m'&&!e.repeat){toggleMap();return}
   if(useWorld.getState().panel)return
   if(key===' '&&e.target instanceof HTMLButtonElement)return
   c.keys.add(key)
  }
  function up(e:KeyboardEvent){c.keys.delete(e.key.toLowerCase())}
  window.addEventListener('keydown',down)
  window.addEventListener('keyup',up)
  window.addEventListener('blur',release)
  return ()=>{
   release()
   window.removeEventListener('keydown',down)
   window.removeEventListener('keyup',up)
   window.removeEventListener('blur',release)
  }
 },[])
 return <div className="isle">
  <Scene><Landscape/></Scene>
  <div className="isleName"><small>ROGOR ISLAND</small>{(destinations[zone]??destinations[0]).name}</div>
  <div className="isleActions">
   <button aria-label={night?'Daylight':'Nightfall'} onClick={()=>set({night:!night,minutes:night?930:1320})}>{night?<Sun/>:<Moon/>}</button>
   <button onClick={toggleMap}><Atlas size={20}/>Map</button>
  </div>
  <div className="isleHelp">WASD to walk · Shift to run · Drag to look · B to cycle · M for map</div>
  <TravelTools/><Emotes/><Stick/>
  {open&&<MapDialog/>}
 </div>
}
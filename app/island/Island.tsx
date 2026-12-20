"use client"
import { useCallback, useEffect, useRef, useState } from 'react'
import { BookOpen, Flame, Map as Atlas, Moon, Sun, Trash2, Volume2, VolumeX, X } from 'lucide-react'
import {IslandClock, startingMinute} from './Clock'
import {meetAnimal} from './wildlife'
import {resetRoom,walker} from './rooms'
import {visit,encounters,living,porches} from './living'
import Scene from '../Scene'
import { Activity } from '../Activity'
import { rest } from '../TravelTools'
import {Help,HelpButton,toggleHelp,useModal,InteractionModal,Discovery,Prompt} from './Hud'
import { Emotes } from '../Emotes'
import { useWorld, set, control as c } from '../data'
import Landscape from './Landscape'
import { destinations, routes, viewpoints } from './land'
import {AtlasChart} from './Atlas'
import { IslandAmbience, loadPrefs, savePrefs } from './ambience'
import {
 stops,
 Stop,
 RegionId,
 JournalData,
 GuestbookEntry,
 journalLoad,
 journalRecord,
 journalStats,
 guestbookLoad,
 guestbookAdd,
 guestbookRemove,
} from './stops'
import {SwingControls,StackControls,PierScope,Hold,Letter,Sky,SnowBuilder,Wish} from './Activities'
import {CoastControls} from './CoastPlay'
import {begin,useMoment,constellations} from './moments'
import './island.css'

function release() {
 c.keys.clear()
 c.joy = [0, 0]
 c.brake = false
}
function toggleMap() {
 release()
 c.view = null
 set({ panel: useWorld.getState().panel === 'Island' ? '' : 'Island' })
}
function toggleJournal() {
 release()
 c.view = null
 set({ panel: useWorld.getState().panel === 'Journal' ? '' : 'Journal' })
}
function travel(d: (typeof destinations)[number]) {
 release()
 c.view = null
 c.warp = [d.x, d.z, d.yaw]
 set({ sit: false, ride: false, panel: '' })
}

function MapDialog() {
 const dialog = useModal()
 const region=useWorld(s=>s.zone)
 const cape=useWorld(s=>s.cape),zone=cape<0?region:destinations.length+cape

 return (
  <dialog ref={dialog} className="atlas islandChart" aria-label="Island map" onCancel={toggleMap}>
   <div className="atlasTop">
    Island map
    <button aria-label="Close map" onClick={toggleMap}>
     <X />
    </button>
   </div>
   <AtlasChart current={zone} go={travel}/>
   <div className="routes">
    {routes.map((d, i) => (
     <button aria-current={zone===i?"location":undefined} key={d.name} onClick={() => travel(d)}>
      <span style={{ background: d.color }}>{i + 1}</span>
      <div>
       {d.name}
       <small>{zone===i?'You’re here · ':''}{d.hint}</small>
      </div>
     </button>
    ))}
   </div>
  </dialog>
 )
}

function JournalDialog({ journal }: { journal: JournalData }) {
 const dialog = useModal()
 const zone=useWorld(s=>s.zone)
 const stats = journalStats(journal)
 const [region, setRegion] = useState<RegionId>((destinations[zone]?zone:0) as RegionId)

 const list = [...stops.filter(s => s.region === region), ...encounters.filter(s=>s.region===region && journal.discovered[s.id])]
 const activeRegion = stats.byRegion[region]
 return (
  <dialog ref={dialog} className="atlas journal" aria-label="Island journal" onCancel={toggleJournal}>
   <div className="atlasTop">
    <div>
     Island Journal
     <small className="journalSub">
      {stats.found} of {stats.total} noticed ({stats.percent}%)
     </small>
    </div>
    <button aria-label="Close journal" onClick={toggleJournal}>
     <X />
    </button>
   </div>
   <div className="journalBar" aria-hidden="true">
    <i style={{ width: stats.percent + '%' }} />
   </div>
   <div className="journalTabs" role="tablist" aria-label="Island regions">
    {destinations.map((d, i) => {
     const r = stats.byRegion[i]
     return (
      <button
       key={d.name}
       role="tab" onKeyDown={e=>{if(!["ArrowLeft","ArrowRight"].includes(e.key))return;const next=(i+(e.key==="ArrowLeft"?3:1))%4;setRegion(next as RegionId);(e.currentTarget.parentElement!.children[next] as HTMLButtonElement).focus()}}
       aria-selected={region === i}
       className={region === i ? 'active' : undefined}
       onClick={() => setRegion(i as RegionId)}
      >
       <span>{d.name}</span>
       <small>
        {r.found}/{r.total}
       </small>
      </button>
     )
    })}
   </div>
   <div className="journalMeta">
    <span>{destinations[region].name}</span>
    <span>
     {activeRegion.found} / {activeRegion.total} discovered
    </span>
   </div>
   <ul className="journalList" role="tabpanel" aria-label={destinations[region].name + ' discoveries'}>
    {region===3&&constellations.map((name,i)=>journal.discovered['stars-'+i]&&<li key={name} className="found">★ {name} · {journal.discovered['stars-'+i]}</li>)}
    {list.map(stop => {
     const date = journal.discovered[stop.id]
     return (
      <li key={stop.id} className={date ? 'found' : 'undiscovered'}>
       {date ? (
        <>
         <div className="entryHead">
          <strong>{stop.name}</strong>
          <span className="tag">{stop.category}</span>
         </div>
         <p>{stop.lines[0]}</p><small>First visit · {date}</small>
        </>
       ) : (
        <>
         <div className="entryHead">
          <strong>Unexplored</strong>
          <span className="tag muted">{stop.category}</span>
         </div>
         <p>{stop.mysteryHint}.</p>
        </>
       )}
      </li>
     )
    })}
   </ul>
  </dialog>
 )
}

function HouseVisit({stop,onClose}:{stop:Stop;onClose:()=>void}){
 const room=useMoment(s=>s.room)
 const [note,read]=useState(false)
 useEffect(()=>{
  resetRoom()
  const timer=setTimeout(()=>{
   if(useMoment.getState().id!==stop.id)return
   c.view=null
   useMoment.setState({room:porches.findIndex(p=>p.id===stop.id)})
  },living.reduced?0:820)
  const check=setInterval(()=>{if(walker.leaving){resetRoom();onClose()}},70)
  return ()=>{clearTimeout(timer);clearInterval(check);resetRoom()}
 },[stop,onClose])
 return <div className="houseVisit">
  {room>=0&&<>
   <div className="houseBar">
    <strong>{stop.name}</strong>
    <button onClick={()=>read(!note)} aria-expanded={note}>{note?'Hide note':'Note'}</button>
    <button onClick={onClose}>Exit <kbd>E</kbd></button>
   </div>
   {note&&<div className="houseLetter">{stop.lines.map(l=><p key={l}>{l}</p>)}</div>}
   <Stick/>
   <span className="houseHelp">WASD to walk · Return to the doormat to leave</span>
  </>}
 </div>
}

function InteractionView({
 stop,
 onNight,
 guestbook,
 onAddNote,
 onRemoveNote,
 onClose,
}: {
 stop: Stop
 onNight: () => void
 guestbook: GuestbookEntry[]
 onAddNote: (author: string, text: string) => void
 onRemoveNote: (id: string) => void
 onClose: () => void
}) {
 const {flying,roast}=useMoment()
 const [sky,gaze]=useState(false)
 const night=useWorld(s=>s.night)
 const [topicIdx, setTopicIdx] = useState<number | null>(null)
 const [lineIdx, setLineIdx] = useState(0)
 const [author, setAuthor] = useState('')
 const [note, setNote] = useState('')

 if(stop.id.startsWith('porch-'))return <HouseVisit stop={stop} onClose={onClose}/>
 if(stop.id==='tower-stairs'||stop.id==='wreck-chest')return <CoastControls towerMode={stop.id==='tower-stairs'} close={onClose}/>
 const swing=stop.id==='forest-swing'
 if(swing||stop.id==='hills-cairn'||stop.id==='beach-telescope'){
  return <div className="isleSceneCard playPad">
    <div className="cardTop"><strong>{swing?'Hold to swing':stop.name}</strong>
     <button onClick={onClose}>{swing?'Get off':'Close'} <kbd>E</kbd></button>
    </div>
    {swing?<SwingControls/>:stop.id==='hills-cairn'?<StackControls/>:<PierScope/>}
  </div>
 }
 if(flying||stop.id==='village-snow'){
  return <div className="isleSceneCard">
   <div className="cardTop"><strong>{flying?'Your lantern is on its way':stop.name}</strong>
   <button onClick={onClose}>Close</button></div>
   {!flying&&<SnowBuilder/>}
  </div>
 }
 if (stop.kind === 'view' || stop.kind === 'campfire') {
  const line = stop.lines[lineIdx % stop.lines.length]
  return (
   <div className="isleSceneCard">
    <div className="cardTop">
     <div>
      <small>{stop.subtitle}</small>
      <h2>{stop.name}</h2>
     </div>
     <div className="cardBadges">

      <button className="closeBtn" aria-label="Exit view" onClick={onClose}>
       <X size={18} />
      </button>
     </div>
    </div>
    {sky?<Sky/>:roast?<Hold/>:<p>{line}</p>}
    {stop.id==='hills-lookout'&&<button onClick={()=>{if(!night&&!sky)onNight();gaze(!sky)}}>{sky?'Panorama':night?'Stargaze':'Switch to night to stargaze'}</button>}
    {stop.kind==='campfire'&&!roast&&<button onClick={()=>{
     c.view={pos:[-3.65,23.17,-69.32],look:[-3,21.98,-73],hidePlayer:true}
     useMoment.setState({roast:true})
    }}>Roast marshmallows</button>}
    <div className="cardActions">
     {!roast && stop.kind === 'campfire' && stop.lines.length > 1 && (
      <button onClick={() => setLineIdx(v => (v + 1) % stop.lines.length)}>
       <Flame size={16} /> Another thought
      </button>
     )}
     <button className="primaryBtn" onClick={onClose}>
      Step back <kbd>E</kbd>
     </button>
    </div>
   </div>
  )
 }

 const activeLines = topicIdx !== null && stop.topics?.[topicIdx] ? stop.topics[topicIdx].lines : stop.lines
 return (
  <div className="isleCardWrap" data-encounter={!!stop.camera?.hidePlayer && stop.kind==="detail"} onMouseDown={e => e.target === e.currentTarget && onClose()}>
   <article className="isleCard">
    <div className="cardTop">
     <div>
      <small>{stop.subtitle}</small>
      <h2>{stop.name}</h2>
     </div>
     <div className="cardBadges">

      <button className="closeBtn" aria-label="Close" onClick={onClose}>
       <X size={18} />
      </button>
     </div>
    </div>
    <div className="cardBody">
     {activeLines.map((line, i) => (
      <p key={i}>{line}</p>
     ))}
    </div>
    {stop.kind === 'guide' && stop.topics && (
     <div className="topicRow">
      {stop.topics.map((t, i) => (
       <button
        key={t.label}
        className={topicIdx === i ? 'selected' : undefined}
        onClick={() => setTopicIdx(i)}
       >
        {t.label}
       </button>
      ))}
     </div>
    )}
    {stop.id==='village-christmas'&&<Wish/>}
    {stop.id==='village-mail'&&<Letter/>}
    {stop.kind === 'guestbook' && (
     <div className="guestbook">
      <ul className="guestEntries">
       {guestbook.map(entry => (
        <li key={entry.id}>
         <div>
          <strong>{entry.author}</strong>
          <small>{entry.date}</small>
          {!entry.builtin && (
           <button
            className="delNote"
            aria-label={'Remove note by ' + entry.author}
            onClick={() => onRemoveNote(entry.id)}
           >
            <Trash2 size={14} />
           </button>
          )}
         </div>
         <p>{entry.text}</p>
        </li>
       ))}
      </ul>
      <form
       className="guestForm"
       onSubmit={e => {
        e.preventDefault()
        if (!note.trim()) return
        onAddNote(author, note)
        setNote('')
       }}
      >
       <input
        type="text"
        aria-label="Your name (optional)" placeholder="Your name (optional)"
        maxLength={32}
        value={author}
        onChange={e => setAuthor(e.target.value)}
       />
       <textarea
        aria-label="Guestbook note" placeholder="Leave a quiet note in this browser’s guestbook…"
        maxLength={220}
        rows={2}
        value={note}
        onChange={e => setNote(e.target.value)}
       />
       <button className="primaryBtn" type="submit" disabled={!note.trim()}>
        Leave note
       </button>
      </form>
     </div>
    )}
    <div className="cardActions">
     <button className="primaryBtn" onClick={onClose}>
      Continue
     </button>
    </div>
   </article>
  </div>
 )
}

function Stick() {
 function move(e: React.PointerEvent<HTMLDivElement>) {
  const el = e.currentTarget
  if (!el.hasPointerCapture(e.pointerId)) return
  const r = el.getBoundingClientRect(),
   x = e.clientX - r.left - r.width / 2,
   y = e.clientY - r.top - r.height / 2
  const m = Math.max(34, Math.hypot(x, y))
  c.joy = [x / m, y / m]
  el.children[0].setAttribute('style', 'transform:translate(' + (x / m) * 34 + 'px,' + (y / m) * 34 + 'px)')
 }
 return (
  <div
   className="isleStick"
   onPointerDown={e => {
    e.currentTarget.setPointerCapture(e.pointerId)
    move(e)
   }}
   onPointerMove={move}
   onLostPointerCapture={e => {
    c.joy = [0, 0]
    e.currentTarget.children[0].removeAttribute('style')
   }}
  >
   <i />
  </div>
 )
}

export default function Island({onReady,entered}:{onReady:()=>void;entered:boolean}) {
 const playing=useRef(false)
 const cape = useWorld(s => s.cape)
 const zone = useWorld(s => s.zone),
  night = useWorld(s => s.night),
  sound = useWorld(s => s.sound),
  volume = useWorld(s => s.volume),
  panel = useWorld(s => s.panel),
  swimming = useWorld(s => s.swimming),
  ride = useWorld(s => s.ride),
  sit = useWorld(s => s.sit),
  seat = useWorld(s => s.seat)

 const [wonder,announce]=useState<Stop|null>(null)
 const witness=useCallback((stop:Stop)=>{
  if(!playing.current)return
  const record=journalRecord(stop.id)
  if(record.isNew){setJournal(record.data);announce(stop)}
 },[])
 const [nearStop, setNearStop] = useState<Stop | null>(null)
 const [activeStop, setActiveStop] = useState<Stop | null>(null)
 const [justDiscovered, setJustDiscovered] = useState(false)
 const [journal, setJournal] = useState<JournalData>({ version: 1, discovered: {} })
 const [guestbook, setGuestbook] = useState<GuestbookEntry[]>([])

 const nearRef = useRef<Stop | null>(null)
 const activeRef = useRef<Stop | null>(null)
 const ambienceRef = useRef<IslandAmbience | null>(null)
 nearRef.current = nearStop
 activeRef.current = activeStop

 const prepared=useCallback(()=>{
  release()
  playing.current=true
  onReady()
 },[onReady])

 useEffect(() => {
  if (!entered) return
  const events = ['keydown', 'pointerup', 'click'] as const
  function remove() {
   for (const event of events) window.removeEventListener(event, unlock, true)
  }
  function unlock() {
   remove()
   ambienceRef.current?.unlockFromGesture()
  }
  for (const event of events) window.addEventListener(event, unlock, true)
  return remove
 }, [entered])

 const openStop = useCallback((stop: Stop) => {
  const s = useWorld.getState()
  if (s.panel || s.swimming || s.ride || s.sit || !playing.current) return
  if(!stop.radius || Math.hypot(c.x-stop.x,c.z-stop.z)>stop.radius)return
  release()
  const { data, isNew } = journalRecord(stop.id)
  setJournal(data)
  setJustDiscovered(isNew)
  const sceneStop=meetAnimal(visit(stop),living.time,c.x,c.z)
  c.view = sceneStop.camera ?? null
  begin(stop.id)
  setActiveStop(sceneStop)
  set({ panel: 'Interact' })
 }, [])

 const closeInteraction = useCallback(() => {
  begin()
  release()
  setJournal(journalLoad())
  c.view = null
  setActiveStop(null)
  setJustDiscovered(false)
  if (useWorld.getState().panel === 'Interact') set({ panel: '' })
 }, [])

 useEffect(() => {
  const prefs = loadPrefs()
  const ambience = new IslandAmbience()
  ambienceRef.current = ambience
  ambience.setConfig(prefs.sound, prefs.volume, prefs.night, false)
  ;(window as unknown as { __islandAudio?: () => ReturnType<IslandAmbience['stateSummary']> }).__islandAudio = () =>
   ambience.stateSummary()


  set({
   sound: prefs.sound,
   volume: prefs.volume,
   night: prefs.night,
   minutes: startingMinute(prefs.night),
  })
  setJournal(journalLoad())
  setGuestbook(guestbookLoad())
  travel(destinations[0])
  function down(e: KeyboardEvent) {
   if (!playing.current || e.ctrlKey || e.metaKey || e.altKey) return
   const target = e.target as HTMLElement | null
   const typing =
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLInputElement && target.type !== 'range')
   const key = e.key.toLowerCase()
   if (key === 'escape') {
    if (useWorld.getState().panel === 'Interact') {
     closeInteraction()
     return
    }
   }
   if (typing || target?.isContentEditable) return
   if (e.repeat && key===' '&&!useWorld.getState().ride)return
   if (key==='f'&&!e.repeat&&!useWorld.getState().panel&&!nearRef.current){rest();return}
   if (key==='escape'&&useWorld.getState().panel==='Help'){e.preventDefault();toggleHelp();return}
   if(useWorld.getState().panel==='Interact'&&['j','m'].includes(key))closeInteraction()
   if (key === 'm' && !e.repeat) {
    if (useWorld.getState().panel === 'Interact') setActiveStop(null)
    toggleMap()
    return
   }
   if (key === 'j' && !e.repeat) {
    if (useWorld.getState().panel === 'Interact') setActiveStop(null)
    toggleJournal()
    return
   }
   if (key === 'e' && !e.repeat) {
    const state = useWorld.getState()
    if (state.panel === 'Interact' && activeRef.current && activeRef.current.kind !== 'guestbook') {
     closeInteraction()
     return
    }
    if (!state.panel && nearRef.current) {
     openStop(nearRef.current)
     return
    }
   }
   if (useWorld.getState().panel) {
    if(useMoment.getState().room>=0 && ['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown'].includes(key)){
     e.preventDefault()
     c.keys.add(key)
    }
    return
   }
   if (key === ' ' && e.target instanceof HTMLButtonElement) return
   c.keys.add(key)
  }
  function up(e: KeyboardEvent) {
   c.keys.delete(e.key.toLowerCase())
  }
  function leave(event:PageTransitionEvent) {
   release()
   if(document.pointerLockElement) document.exitPointerLock()
   // A cached document is frozen and can resume using the existing visibility handler.
   if(!event.persisted) ambience.dispose()
  }
  window.addEventListener('pagehide',leave)
  window.addEventListener('keydown', down)
  window.addEventListener('keyup', up)
  window.addEventListener('blur', release)
  return () => {
   release()
   c.view = null
   set({ panel: '' })
   ambience.dispose()
   ambienceRef.current = null
   delete (window as unknown as { __islandAudio?: unknown }).__islandAudio
   window.removeEventListener('pagehide',leave)
   window.removeEventListener('keydown', down)
   window.removeEventListener('keyup', up)
   window.removeEventListener('blur', release)
  }
 }, [closeInteraction, openStop])

 useEffect(() => {
  if (!entered) return
  const current = useWorld.getState()
  ambienceRef.current?.setConfig(current.sound, current.volume, night, false)
 }, [entered, night])

 function toggleSound() {
  const next = !sound
  const nextVol = next && volume === 0 ? 0.52 : volume
  set({ sound: next, volume: nextVol })
  savePrefs({ version: 1, sound: next, volume: nextVol, night })
  ambienceRef.current?.setConfig(next, nextVol, night, true)
 }

 function changeVolume(nextVol: number) {
  const nextSound = nextVol > 0
  set({ volume: nextVol, sound: nextSound })
  savePrefs({ version: 1, sound: nextSound, volume: nextVol, night })
  ambienceRef.current?.setConfig(nextSound, nextVol, night, true)
 }

 function toggleNight() {
  const nextNight = !night
  set({ night: nextNight, minutes: startingMinute(nextNight) })
  savePrefs({ version: 1, sound, volume, night: nextNight })
 }

 const stats = journalStats(journal)
 const showPrompt = !panel && !swimming && !ride && !sit ? nearStop : null

 return (
  <main className="isle">
   <Scene>
    <Landscape witness={witness} onReady={prepared} speaking={activeStop?.kind === 'guide'} onNear={setNearStop} />
   </Scene>
   <div className="isleName">
    <small><span>ROGOR ISLAND</span>{entered && <IslandClock/>}</small>
    <strong aria-live="polite"><span key={cape+':'+zone}>{(viewpoints[cape] ?? destinations[zone] ?? destinations[0]).name}</span></strong>
   </div>
   <div className="isleActions">
    <div className={'isleAudio' + (sound ? ' active' : '')}>
     <button
      aria-label={sound ? 'Mute sound' : 'Enable sound'}
      data-tip={sound?"Mute sound":"Enable sound"} aria-pressed={sound}
      onClick={toggleSound}
     >
      {sound ? <Volume2 size={19} /> : <VolumeX size={19} />}
     </button>
     {sound && (
      <input
       className="isleVol"
       type="range"
       min={0}
       max={1}
       step={0.05}
       aria-label="Ambient volume"
       value={volume}
       onChange={e => changeVolume(Number(e.target.value))} onKeyDown={e=>{if(e.key.startsWith("Arrow"))e.stopPropagation()}}
      />
     )}
    </div>
    <button
     aria-label={night ? 'Daylight' : 'Nightfall'}
     data-tip={night?"Daylight":"Nightfall"} aria-pressed={night}
     onClick={toggleNight}
    >
     {night ? <Sun /> : <Moon />}
    </button>
    <button data-tip="Journal · J" aria-label="Open journal" onClick={()=>{if(activeStop)closeInteraction();toggleJournal()}}>
     <BookOpen size={19} />
     <span>Journal</span>
     <small className="countBadge">
      {stats.found}/{stats.total}
     </small>
    </button>
    <button data-tip="Map · M" aria-label="Open map" onClick={()=>{if(activeStop)closeInteraction();toggleMap()}}>
     <Atlas size={20} />
     <span>Map</span>
    </button>
   </div>
   {entered && !panel && (
    <>
     {swimming?<span className="swimming">Swimming</span>:<Prompt stop={showPrompt} seat={!!seat} sit={sit} open={openStop}/>}
     <HelpButton showTip={!seat&&!showPrompt&&!swimming}/>
     <Emotes />
     <Stick />
    </>
   )}
   {wonder&&<Discovery key={wonder.id} name={wonder.name}/>}
   <Activity always />
   {panel==='Help'&&<Help/>}
   {panel === 'Island' && <MapDialog />}
   {panel === 'Journal' && <JournalDialog journal={journal} />}
   {panel === 'Interact' && activeStop && (
    <InteractionModal name={activeStop.name} onClose={closeInteraction}>
    {justDiscovered&&<Discovery name={activeStop.name}/>}
    <InteractionView
     key={activeStop.id}
     stop={activeStop}
     onNight={toggleNight}
     guestbook={guestbook}
     onAddNote={(a, t) => setGuestbook(guestbookAdd(a, t))}
     onRemoveNote={id => setGuestbook(guestbookRemove(id))}
     onClose={closeInteraction}
    />
    </InteractionModal>
   )}
  </main>
 )
}

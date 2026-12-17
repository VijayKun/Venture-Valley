import {TravelTools} from './TravelTools'
import {Emotes} from './Emotes'
import {guide} from "./Plaza";
import {api,goTo,travel,startStream} from "./stream";import {spawn} from "./data";import Submit from "./Submit";
import { Conversation, Customize } from "./Conversation";
import { startTalk } from "./data";
import { useEffect, useMemo, useState, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import {
  Plus,
  Search,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Mouse,
  Maximize2,
  Compass,
  X,
  ArrowUpRight,
  MapPin, Flag,
  Trees,
  Sparkles,Trophy,
} from "lucide-react";
import Scene, { Badge } from "./Scene";
import {
  control as c,
  visits,
  streets,bridges,edge,
  starts,
  tierColors,
  kind,
  useWorld,
  set,
  plot,
  Product,
  districts,
  colors,
  locate,
  visit,
  region,
  categories,
  tier,
  styles,
  limits,
  save,
} from "./data";


function WorldMap({ big = false }) {
  const { products, zone, iso, travelling } = useWorld();
  const atlas=useRef<SVGSVGElement>(null)
  const pointer=useRef<SVGGElement>(null)
  useEffect(()=>{
    if(big)return
    let x=c.x,z=c.z,angle=c.angle
    const timer=window.setInterval(()=>{
      if(document.hidden||useWorld.getState().panel)return
      if(x===c.x&&z===c.z&&angle===c.angle)return
      x=c.x;z=c.z;angle=c.angle
      atlas.current?.setAttribute('viewBox',[x-21,z-21,42,42].join(' '))
      pointer.current?.setAttribute('transform','translate('+x+' '+z+') rotate('+(-angle*180/Math.PI)+')')
    },100)
    return ()=>window.clearInterval(timer)
  },[big])
  const [highlight,hover]=useState(-1)
  const palette=['#5c8845','#279377','#c47b36','#507dba','#8255a6']
  const fees=['Under $500 or unverified','$500 to under $5K','$5K to under $50K','$50K to under $1M','$1M+']
  const outer=big?Math.max(116,Math.abs(c.x)+10,Math.abs(c.z)+10):21
  const svg=(
    <svg ref={atlas} viewBox={big?[-outer,-outer,outer*2,outer*2].join(' '):[c.x-21,c.z-21,42,42].join(' ')}
      style={{background:'#a9cf8e',height:'100%',width:'100%'}} aria-label="Valley districts and product locations">
      <rect x="-102" y="-102" width="204" height="204" fill="#b5d992"/>
      {streets.map(({points,width,d},i)=><g key={i} fill="none" strokeLinejoin="round" strokeLinecap="round">
        {d>=0&&<polyline points={points.join(' ')} stroke={palette[d]} strokeOpacity={highlight===d ? .68 : .32} strokeWidth="21"/>}
        <polyline points={points.join(' ')} stroke={d===4?'#fff9ee':'#fff3cf'} strokeWidth={width}/>
        {d===4&&<polyline points={points.join(' ')} stroke="#908eae" strokeWidth="3"/>}
      </g>)}
      <path d="M-148 0H125" stroke="#50b5cc" strokeWidth="5.6"/>
      <ellipse rx={15} ry={9} fill="#50b5cc"/>
      {bridges.map(x=><path key={x} d={'M'+x+' -4v8'} stroke="#b97846" strokeWidth="5"/>)}
      <rect x="-180" y={edge} width="360" height="90" fill="#66c6d6"/>
      <path d="M-156 -18Q-134 -15 -120 -8L-102 -2.8V2.8L-120 8Q-134 15 -156 18Z" fill="#50b5cc"/>
      {big&&<>
       {[-89,-53,-21,14,44,77].map(x=><path key={x} transform={'translate('+x+' 108)'} d="M0 0q3 2 6 0t6 0" stroke="#dbfffa" strokeWidth="1.3" fill="none"/>)}
       {[-2,-1,0,1,2].map(i=><g key={i} transform={'translate('+i*14+' -105)'}>
        <path d="M-11 4L0 -10 11 4Z" fill={i%2?'#739799':'#588786'}/><path d="M-4 -5L0 -10 4 -5 1 -6 0 -4Z" fill="#fafffa"/>
       </g>)}
       {Array.from({length:36},(_,i)=>{
         const x=(i%2?1:-1)*(62+Math.abs(Math.sin(i*5.73))*37),y=(i%4<2?1:-1)*(62+Math.abs(Math.cos(i*4.35))*37)
         return Math.hypot(x,y)>103?<path key={i} transform={'translate('+x+' '+y+')'} d="M0 -4l-3 5h1l-2 3h8L2 1h1Z" fill={i%3?'#529461':'#367a62'}/>:null
       })}

       {[-6,0,6].map(i=><path key={i} d={'M-116 '+i+'h9q5 0 5 5'} fill="none" stroke="#89e4fa" strokeWidth="3"/>)}
       {[0,1,2].map(i=><rect key={i} x={99+i*5.5} y={-8-(i===1?7:0)} width={5} height={18+(i===1?7:0)} rx={1} fill="#55789a"/>)}
       <g transform="translate(94 -91)" fill="#244f43" textAnchor="middle"><circle r="12" fill="#fffae8"/><text y="-1" fontWeight="900" fontSize="8">N</text><path d="M0 0L-4 8 0 6 4 8Z"/></g>
       {[[0,89],[0,-84],[-68,-40],[64,38],[0,-33]].map(([x,y],d)=><g key={d} transform={'translate('+x+' '+y+')'} className="mapStop" onMouseEnter={()=>hover(d)} onMouseLeave={()=>hover(-1)} onClick={()=>travel(starts[d][0],starts[d][1],starts[d][2])}>
        <title>{districts[d]}</title>
        <rect x="-32" y="-6.5" width="64" height="13" rx="6.5" fill={highlight===d?palette[d]:'#fffbea'} stroke={palette[d]} strokeWidth=".75"/>
        <circle cx="-25" r="5.3" fill={palette[d]}/>
        <text x="-25" y="2.2" fill="white" textAnchor="middle" fontWeight="900" fontSize="6.2">{5-d}</text>
        <text x="5" y="1.9" fill={highlight===d?'white':'#254435'} textAnchor="middle" fontWeight="800" fontSize="5.4">{districts[d]}</text>
       </g>)}
      </>}
      <g onClick={()=>big&&travel(spawn[0],spawn[1])} className="mapStop">
        <title>Welcome Plaza</title>
        <circle r="11" fill="#f4ce8f" stroke="#fff"/><circle r="5.1" fill="#54b9d2" stroke="#fdf6e3" strokeWidth="1.4"/>
      </g>
      {products.map((p,i)=>{
        const {x,z}=plot(p)
        const r=big?4.1:2.4
        return <g key={p.id} transform={'translate('+x+' '+z+')'} className="atlasPin"
         role={big?'button':undefined} tabIndex={big?0:undefined} aria-label={p.name}
         onClick={()=>big&&locate(i)} onKeyDown={e=>{if(big&&['Enter',' '].includes(e.key)){e.preventDefault();locate(i)}}}>
          <title>{p.name} · {kind(p)}</title>
          <circle r={r} fill={p.status==='Undisclosed'?'#818888':tierColors[tier(p)]} stroke={p.visits?'#ffc939':'#fffbec'} strokeWidth="1"/>
          {big&&<text textAnchor="middle" y="1.95" fontSize="5.7" fontWeight="900" fill="white">{p.name[0].toUpperCase()}</text>}
        </g>
      })}
      <g ref={pointer} pointerEvents="none" transform={'translate('+c.x+' '+c.z+') rotate('+(-c.angle*180/Math.PI)+')'}>
       <path d="M0 -3 L2 2 0 1.3 -2 2Z" transform={big?'scale(1.85)':undefined} fill="#1554c0" stroke="white" strokeWidth=".8"/>
      </g>
    </svg>
  );
  if (!big)
    return (
      <button
        className="mini"
        title="World map (M)"
        onClick={() => set({ panel: "World map" })}
      >
        {svg}
        <b>N</b>
        <span>
          <Maximize2 size={16} />
        </span>
      </button>
    );
  return (
    <div className="valleyAtlas">
      <div className="mapColumn">
        <div className="atlas">{svg}</div>
        <p className="atlasKey"><span>➤ You</span><span>● Product</span><span>◉ Visited</span></p>
        <p className="atlasNote">Tap a district or product to travel. Verified MRR unlocks locations closer to Welcome Plaza.</p>
      </div>
      <section>
        <button className="row spawnPoint" disabled={!!travelling} onClick={()=>travel(spawn[0],spawn[1],spawn[2])}>
          <Flag size={18}/><span>Spawn Point<small>Welcome Plaza</small></span><ArrowUpRight size={18}/>
        </button>
        <div className="atlasHeading">Fast travel <span>Monthly recurring revenue</span></div>
        {[4,3,2,1,0].map(d=><button key={d} className="row districtLink" disabled={!!travelling}
          onMouseEnter={()=>hover(d)} onMouseLeave={()=>hover(-1)} onFocus={()=>hover(d)} onBlur={()=>hover(-1)}
          onClick={()=>travel(starts[d][0],starts[d][1],starts[d][2])} aria-current={zone===d?'location':undefined}>
          <b style={{background:palette[d]}}>{5-d}</b>
          <span>{districts[d]}<small>{fees[d]}</small></span>
          <ArrowUpRight size={16}/>
        </button>)}
        <div className="vistaLinks">
          <button disabled={!!travelling} onClick={()=>travel(-100,4.65,Math.PI/2-.085)}>Waterfall</button>
          <button disabled={!!travelling} onClick={()=>travel(0,100,Math.PI)}>Seaside</button>
          <button disabled={!!travelling} onClick={()=>travel(100,4.65,-Math.PI/2+.035)}>Skyline</button>
        </div>
        <label>
          Ambient volume
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={useWorld.getState().volume}
            onChange={(e) =>
              set({ volume: +e.target.value, sound: +e.target.value > 0 })
            }
          />
        </label>
        <button className="row" onClick={() => set({ iso: !iso })}>
          {iso ? "Follow camera" : "Aerial view"}
        </button>
      </section>
    </div>
  );
}
function Leaderboard(){
 const [rows,show]=useState<{id:string,name:string,mrr:number}[]|null>(null)
 const [failed,fail]=useState(false)
 useEffect(()=>{
  const ctrl=new AbortController()
  fetch('/api/world?view=leaderboard',{signal:ctrl.signal}).then(async r=>{
   const data=await r.json()
   if(!r.ok||!Array.isArray(data))throw Error()
   show(data)
  }).catch(()=>{if(!ctrl.signal.aborted)fail(true)})
  return ()=>ctrl.abort()
 },[])
 return <div className="revenueBoard">
 <Trophy aria-hidden size={34}/><h3>Top 10 by verified MRR</h3>
 <p>Monthly recurring revenue in USD. User counts and self-reported revenue don’t affect this ranking.</p>
 {failed?<p role="alert">Couldn’t load rankings. Reopen the board to try again.</p>:!rows?<p role="status">Loading rankings…</p>:rows.length?<ol>{rows.map(({id,name,mrr},i)=><li key={id}><a href={'/?product='+encodeURIComponent(id)}><b>{i+1}</b><span>{name}</span><strong>{mrr.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2})}</strong></a></li>)}</ol>:<p className="emptyRank">No verified listings yet. Rankings will open when revenue verification is available.</p>}
 <button className="primary" onClick={()=>set({panel:'List your building'})}>List your building</button>
 </div>
}
function Find() {
  const {products,featured,travelling}=useWorld(),
    [q, query] = useState(""),
    [sort, order] = useState("Name");
  const [remote,found]=useState<Product[]>([])
  const [pending,waiting]=useState(false)
  useEffect(()=>{
    const ctrl=new AbortController()
    const term=q.trim()
    waiting(true)
    const timer=setTimeout(async()=>{
      try{
        const r=await fetch('/api/world?q='+encodeURIComponent(term),{signal:ctrl.signal})
        const data=await r.json()
        if(!ctrl.signal.aborted)found(Array.isArray(data)?data:[])
      }catch{if(!ctrl.signal.aborted)found([])}
      finally{if(!ctrl.signal.aborted)waiting(false)}
    },term?250:0)
    return()=>{clearTimeout(timer);ctrl.abort()}
  },[q])
  const places=["Welcome Plaza",...districts].filter(name=>q.trim()&&name.toLowerCase().includes(q.trim().toLowerCase()))
  const list=Array.from(new Map([...remote,...featured,...products].map(p=>[p.id,p])).values())
    .map(p => ({ p }))
    .filter(({ p }) =>
      [
        p.name,
        p.category,
        p.founder,
        p.url, p.status, p.status==="Editorial pick"?"featured demo example":"",
        p.status === "Undisclosed" ? "Neutral lodge" : styles[tier(p)],
        districts[region(p)],
        p.mrr,
        p.mrr == null ? "undisclosed" : "$" + limits[tier({ mrr: p.mrr })],
      ]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
    )
    .sort(({ p: a }, { p: b }) =>
      sort === "Name"
        ? a.name.localeCompare(b.name)
        : sort === "Newest"
          ? b.date.localeCompare(a.date)
          : sort === "Most visited"
            ? b.visits - a.visits
            : (b.status==="Editorial pick"?-1:tier(b))-(a.status==="Editorial pick"?-1:tier(a)) || a.name.localeCompare(b.name),
    );
  return (
    <>
      <div className="searchTools">
        <div className="searchBox"><Search size={18}/><input
          type="search" aria-label="Search products"
          autoFocus
          placeholder="Search products, founders or places"
          value={q}
          onChange={(e) => query(e.target.value)}
          onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing)e.currentTarget.closest('article')?.querySelector<HTMLButtonElement>('button.row')?.click()}}
        /></div>
        <select
          aria-label="Rank by"
          value={sort}
          onChange={(e) => order(e.target.value)}
        >
          {["Name", "Newest", "MRR tier", "Most visited"].map(
            (x) => (
              <option key={x}>{x}</option>
            ),
          )}
        </select>
      </div>
      <small>
        {travelling?'Travelling to '+travelling+'…':'Select a product to travel to its door.'}
      </small>
      {!list.length && !places.length && <p>{pending?'Searching…':'No matches. Try another product or founder.'}</p>}
      {places.map(name=>{
        const [x,z,yaw]=name==='Welcome Plaza'?spawn:starts[districts.indexOf(name)]
        return <button className="row" key={name} disabled={!!travelling} onClick={()=>travel(x,z,yaw)}><MapPin size={18}/>{name}</button>
      })}
      {list.map(({ p }) => (
        <button className="row" key={p.id} disabled={!!travelling} onClick={() => goTo(p)}>
          <Badge p={p} />
          <span className="grow">
            {p.name}
            <small>
              {p.category} · {p.status}
            </small>
          </span>
          {sort === "Newest"
            ? p.date
            : sort === "MRR tier"
              ? p.mrr == null
                ? "—"
                : "$" + p.mrr.toLocaleString()
              : sort === "Most visited"
                  ? p.visits
                  : districts[region(p)]}
          <ArrowUpRight size={16} />
        </button>
      ))}
    </>
  );
}
function ambience() {
  const ctx = new AudioContext(),
    out = ctx.createGain();
  out.gain.value = 0;
  out.connect(ctx.destination);
  // Short, separate breezes leave quiet gaps. No continuously looping noise.
  const random = (a:number,b:number) => a + Math.random() * (b-a);
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i=0;i<samples.length;i++) samples[i]=random(-1,1);
  function rustle(t:number, duration:number, hz:number, volume:number, side:number) {
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),
      low=ctx.createBiquadFilter(),level=ctx.createGain(),pan=ctx.createStereoPanner();
    source.buffer=buffer;
    filter.type="bandpass";
    filter.frequency.setValueAtTime(hz,t);
    filter.frequency.exponentialRampToValueAtTime(hz*random(.78,1.25),t+duration);
    filter.Q.value=.86;
    low.type="lowpass";
    low.frequency.value=2450;
    pan.pan.value=side;
    level.gain.setValueAtTime(0,t);
    level.gain.linearRampToValueAtTime(volume,t+duration*random(.34,.56));
    level.gain.setTargetAtTime(0,t+duration*.56,duration*.105);
    level.gain.setValueAtTime(0,t+duration);
    source.connect(filter).connect(low).connect(level).connect(pan).connect(out);
    source.onended=()=>pan.disconnect();
    source.start(t,random(0,6-duration),duration);
  }
  let breeze=0,water=0,next=ctx.currentTime+random(1.2,3.5);
  function update() {
    const {volume, zone, night}=useWorld.getState(),t=ctx.currentTime;
    out.gain.setTargetAtTime(document.hidden ? 0 : volume,t,.22);
    if(document.hidden || !volume)return;
    if(t>=breeze){
      const duration=random(3.4,5.8);
      breeze=t+duration+random(1,6);
      rustle(t,duration,random(740,1150),night ? .005 : zone<2 ? .014 : .009,random(-.55,.55));
    }
    if(t>=water){
      const distance=Math.min(Math.abs(c.z),Math.abs(Math.hypot(c.x,c.z)-7));
      water=t+random(1.7,4.8);
      if(distance<10)rustle(t,random(1.3,2.9),random(1500,2200),.009*(1-distance/10),random(-.32,.32));
    }
    if (t < next || night) return;
    next=t+random(9,21)+(zone>1?3:0);
    const hz = random(1500,2250),
      pan = ctx.createStereoPanner();
    pan.pan.value = Math.random() * 1.6 - 0.8;
    pan.connect(out);
    const count = Math.random()<.65?2:3;
    let at=t+.03;
    for (let j = 0; j < count; j++) {
      const o = ctx.createOscillator(),
        g = ctx.createGain(),
        len = random(.115,.215),
        f = hz * (0.93 + 0.14 * Math.random());
      o.frequency.setValueAtTime(f, at);
      o.frequency.exponentialRampToValueAtTime(f * random(1.12,1.27), at + len * 0.43);
      o.frequency.exponentialRampToValueAtTime(
        f * (j % 2 ? 0.89 : 1.08),
        at + len,
      );
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(random(.005,.009), at + len*.26);
      g.gain.exponentialRampToValueAtTime(0.00001, at + len);
      o.connect(g).connect(pan);
      o.start(at);
      o.stop(at + len + 0.02);
      at+=len+random(.045,.15);
      if (j === count - 1) o.onended = () => pan.disconnect();
    }
  }
  void ctx.resume();
  update();
  const timer = setInterval(update, 220);
  document.addEventListener("visibilitychange", update);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", update);
    out.gain.setTargetAtTime(0, ctx.currentTime, 0.022);
    setTimeout(() => ctx.close(), 130);
  };
}
function CheckoutReturn(){
 const [message,display]=useState('')
 useEffect(()=>{
 const params=new URLSearchParams(location.search)
 const order=params.get('order')
 if(params.has('cancelled')){history.replaceState(null,'','/');display('Checkout cancelled. Your listing stays saved.');return}
 if(!order||!/^[-a-f0-9]{36}$/.test(order))return
 history.replaceState(null,'','/')
 display('Checking your listing…')
 let active=true,attempts=0,timer:ReturnType<typeof setTimeout>
 const check=async()=>{
 try{
 const state=await api('retrieve',{id:order})
 if(!active)return
 if(state.state==='published'){
 location.replace('/?product='+encodeURIComponent(order));return
 }
 }catch{/* Activity updates are optional when offline. */}
 if(!active)return
 if(++attempts<7)timer=setTimeout(check,5000)
 else display('Publication isn’t confirmed yet. Check Your listings before trying again.')
 }
 void check()
 return()=>{active=false;clearTimeout(timer)}
 },[])
 return message?<button className="notice" onClick={()=>display('')}>{message} ×</button>:null
}
function Activity(){
 const enabled=useWorld(s=>s.pendingMode)
 const [active,update]=useState<{active:number,visitors:number}|null>(null)
 useEffect(()=>{
 if(!enabled)return
 const interval=60_000
 let alive=true,last=0,timer:number
 function schedule(){
  window.clearTimeout(timer)
  if(!alive||document.hidden)return
  const elapsed=Date.now()-last
  if(!last||elapsed<0||elapsed>=interval)void beat()
  else timer=window.setTimeout(schedule,interval-elapsed)
 }
 async function beat(){
 last=Date.now()
 timer=window.setTimeout(schedule,interval)
 try{
 const saved=localStorage.getItem('vv-activity')
 const browser=saved&&/^[a-f0-9-]{36}$/.test(saved)?saved:crypto.randomUUID()
 localStorage.setItem('vv-activity',browser)
 const data=await api('activity',{browser})
 if(alive)update(data)
 }catch{if(alive)update(null)}
 }
 schedule()
 document.addEventListener('visibilitychange',schedule)
 return()=>{alive=false;window.clearTimeout(timer);document.removeEventListener('visibilitychange',schedule)}
 },[enabled])
 return active==null?null:<div className="activity" aria-label="Visitor counts" title="Online in the last 5 minutes · Distinct browsers since 14 December 2026">
 <div><b><i/>{active.active.toLocaleString()}</b>Online now</div>
 <div><b>{active.visitors?.toLocaleString()??'—'}</b>Total visitors</div>
 </div>
}
function syncClock() {
  const now=new Date()
  const minutes=now.getHours()*60+now.getMinutes()
  const night=minutes<360||minutes>=1080
  const state=useWorld.getState()
  if(state.minutes!==minutes||state.night!==night)set({minutes,night})
}
function Time() {
  const min=useWorld(s=>s.minutes),night=useWorld(s=>s.night)
  useEffect(()=>{
    let timer:number
    const update=()=>{
      window.clearTimeout(timer)
      syncClock()
      timer=window.setTimeout(update,60000-Date.now()%60000+25)
    }
    update()
    window.addEventListener('focus',update)
    document.addEventListener('visibilitychange',update)
    return ()=>{
      window.clearTimeout(timer)
      window.removeEventListener('focus',update)
      document.removeEventListener('visibilitychange',update)
    }
  },[])
  return (
    <>
      {night ? (
        <Moon size={16} />
      ) : (
        <Sun size={17} color="#d68b16" fill="#ffc54a" />
      )}
      {Math.floor(min / 60)%12 || 12}:{String(min % 60).padStart(2, "0")}{" "}
      {min>=720 ? "PM" : "AM"}
    </>
  );
}
export default function Game() {
  const { ride,swimming,panel, products, zone, near, sound,place,owned,total,notice } = useWorld(),
    p = products[near],
    count = Math.min(total,Object.keys(visits()).length);
  const [moving, move] = useState(false);useEffect(()=>{if(!notice)return;const timer=setTimeout(()=>set({notice:""}),2400);return()=>clearTimeout(timer)},[notice]);
  useEffect(() => {
    if (sound) return ambience();
  }, [sound]);
  useEffect(() => {

    // Every new session starts at the plaza. Only explicit product links travel on boot.
    try { localStorage.removeItem("valley-lake-view") } catch { /* ignore storage access errors */ }
    Object.assign(c,{x:spawn[0],z:spawn[1],angle:spawn[2],pitch:.32,zoom:8.4,warp:null,
      intro:new URLSearchParams(location.search).get('product') ? 0 : 2.55})
    const stopStream=startStream()
    let prefs;try{prefs=JSON.parse(localStorage.getItem('valley-settings')||'{}')||{}}catch{prefs={}}
    set({volume:prefs.volume??.52,sound:prefs.sound??false})
    const unsub=useWorld.subscribe(({volume,sound},prev)=>{
      if(volume!==prev.volume||sound!==prev.sound)localStorage.setItem('valley-settings',JSON.stringify({volume,sound}))
    })
    function stop() {
      c.brake=false;
      c.keys.clear();
      c.joy = [0, 0];
      move(false);
    }
    function key(e: KeyboardEvent) {
      const k = e.key.toLowerCase(),
        panel = useWorld.getState().panel;
      if (k === "escape" || (k === "m" && panel === "World map")) {
        set({ panel: "" });
        return;
      }
      if (panel || e.repeat || e.ctrlKey || e.metaKey) return;
      if (k === "m") set({ panel: "World map" });
      if (k === "e"&&useWorld.getState().place){c.keys.clear();set({panel:useWorld.getState().place});return}
      if (k === "e") {
        startTalk();
        move(false);
        return;
      }
      if (k === " ") e.preventDefault();
      c.keys.add(k);
      if (["w", "a", "s", "d"].includes(k)) move(true);
    }
    function up(e: KeyboardEvent) {
      c.keys.delete(e.key.toLowerCase());
      if (!c.keys.size) move(false);
    }
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", stop);
    window.addEventListener("pagehide", stop);
    return () => {
      unsub();stopStream();window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", stop);
      window.removeEventListener("pagehide", stop);
    };
  }, []);
  return (
    <main>
      <Scene />
      <header className="glass">
        <div className="seal">
          <Trees size={28} />
        </div>
        <div>
          <h1>{districts[zone]||"Welcome Plaza"}</h1>
          <div className="meta">
            <Time />
            
            <span>·</span>
            <Compass size={15} />
            <span
              data-score={total?count + "/" + total:"Open"}
              aria-live="polite"
              key={count}
              className="pop"
            >
              {total?count+" / "+total+" discovered":"Open for listings"}
            </span>
          </div>
        </div>
      </header>
      <nav>
        <button
          title={sound ? "Mute" : "Enable sound"}
          onClick={() => set({ sound: !sound })}
        >
          {sound ? <Volume2 /> : <VolumeX />}
        </button>
        <button title="Search" onClick={() => set({ panel: "Search" })}>
          <Search />
        </button>
        <button
          title="List your building"
          className="primary"
          onClick={() => set({ panel: "List your building" })}
        >
          <Plus />
          <span>List your building</span>
        </button>
      </nav>
      <WorldMap />{!panel&&<><TravelTools/><Emotes/></>}<Activity/><CheckoutReturn/>
      <div
        className="stick"
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const r = e.currentTarget.getBoundingClientRect(),
            x = e.clientX - r.left - 48,
            y = e.clientY - r.top - 48,
            l = Math.max(34, Math.hypot(x, y));
          c.joy = [x / l, y / l];
          (e.currentTarget.firstChild as HTMLElement).style.transform =
            "translate(" + (x / l) * 29 + "px," + (y / l) * 29 + "px)";
        }}
        onLostPointerCapture={(e) => {
          c.joy = [0, 0];
          (e.currentTarget.firstChild as HTMLElement).style.transform = "";
        }}
      >
        <i />
      </div>
      {notice&&<button className="notice" onClick={()=>set({notice:""})}>{notice} ×</button>}
      {panel==="Guide"?<Conversation p={guide}/>:place&&!panel?<button className="primary place" onClick={()=>set({panel:place})}>{place==='Guide'?'Press E to talk':"E · "+place}</button>:panel === "Conversation" && p ? (
        <Conversation p={p} />
      ) : p ? (
        <aside className="glass">
          <div className="flex gap-2 items-center">
            <Badge p={p} />
            <strong>{p.name}</strong>
            <small>
              {p.status}
              {p.visits > 0 ? " · Discovered" : ""}
            </small>
          </div>
          {owned.includes(p.id!) && (
            <button
              className="float-right text-xs p-1"
              onClick={() => set({ panel: "Edit product" })}
            >
              Edit product
            </button>
          )}
          <small>
            {kind(p)} · {districts[region(p)]}
          </small>
          <p>{p.description}</p>
          <small>
            {p.status==="Editorial pick"?"Valley guide · ":"Meet "}{p.founder} · {p.category}
          </small>
          <small>
            {p.mrr != null
              ? "$" + p.mrr.toLocaleString() + " MRR"
              : "MRR undisclosed"}{" "}
            ·{" "}
            {p.users != null
              ? p.users.toLocaleString() + " users"
              : "Users undisclosed"}
          </small>
          <div className="flex gap-2 mt-3">
            <button className="primary grow" onClick={startTalk}>
              <span className="enter">Press E to talk</span>
              <span className="tap">Talk to founder</span>
            </button>
            <button title="Copy building link" onClick={async()=>{await navigator.clipboard.writeText(location.origin+"/?product="+p.id);set({notice:"Building link copied"})}}>Share</button><button onClick={visit} title="Visit website">
              <ArrowUpRight size={17} />
            </button>
          </div>
        </aside>
      ) : (
        <div className="hints glass" style={{ opacity: moving ? 0 : 1 }}>
          {ride?<><kbd>W A S D</kbd> Steer <kbd>Shift</kbd> Sprint <kbd>Space</kbd> Brake <kbd>B</kbd> Dismount</>:swimming?<><kbd>W A S D</kbd> Swim</>:<><kbd>W A S D</kbd> Move <Mouse size={17} /> Drag to look <kbd>E</kbd>{" "}
          Interact <kbd>M</kbd> Map</>}
        </div>
      )}
      {panel && panel !== "Guide" && panel !== "Conversation" && (
        <div
          className="shade"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) set({ panel: "" });
          }}
        >
          <article className={panel === "World map" ? "mapPanel" : panel==="Search"?"searchPanel":"listingPanel"}>
            <div className="flex justify-between items-center mb-3">
              <h2>{panel}</h2>
              <button title="Close" onClick={() => set({ panel: "" })}>
                <X />
              </button>
            </div>
            {panel==="Leaderboard"?<Leaderboard/>:panel === "Search" ? (
              <Find />
            ) : panel === "World map" ? (
              <WorldMap big />
            ) : (
              <Submit />
            )}
          </article>
        </div>
      )}
    </main>
  );
}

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
  MapPin,
  Trees,
  Sparkles,Trophy,
} from "lucide-react";
import Scene, { Badge } from "./Scene";
import {
  control as c,
  visits,
  hubs,
  paths,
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
  const { products, zone, quality, iso, night } = useWorld();
  const [, refresh] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => refresh(Date.now()), 110);
    return () => clearInterval(timer);
  }, []);
  const picks=big?useWorld.getState().featured:[]
  const svg = (
    <svg
      viewBox={big ? "-69 -138 138 207" : [c.x - 21, c.z - 21, 42, 42].join(" ")}
      style={{ background: "#abd480", height: "100%", width: "100%" }}
    >
      {hubs.map(([x, z], d) => (
        <g key={d}>
          <rect
            x={x < 0 ? -69 : 0}
            y={d===4?-137:z < 0 ? -69 : 0}
            width={69}
            height={69}
            fill={["#acd67a", "#93cb95", "#e1ce92", "#90bcc1","#b3afce"][d]}
          />
          {paths(d, products).map(({ width, pts }, j) => (
            <polyline
              key={j}
              points={pts.map((a) => a.join(",")).join(" ")}
              stroke="#fff1cd"
              fill="none"
              strokeWidth={width}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}
          <circle
            cx={x}
            cy={z}
            r={3.4}
            fill={["#fa9db4", "#4b9051", "#379bcc", "#f4873b"][d]}
            stroke="#fff"
            strokeWidth=".6"
          />
          {big && (
            <text
              x={x}
              y={d===4?-135:z < 0 ? -53 : 54}
              fontSize={4}
              fontWeight="bold"
              fill="#23473c"
              textAnchor="middle"
            >
              {districts[d]}
            </text>
          )}
        </g>
      ))}
      <path d="M-69 0H69" stroke="#52b7dc" strokeWidth="7" />
      <ellipse rx={18} ry={11} fill="#52b7dc" />
      {[-28, 28].map((x) => (
        <path
          key={x}
          d={"M" + x + " -4.5v9"}
          stroke="#b07441"
          strokeWidth={5}
        />
      ))}
      <circle r="10" fill="#efd3a0" stroke="#fff"/><circle r="3" fill="#49badd"/>
      {products.map((p, i) => {
        const { x, z } = plot(p);
        return (
          <rect
            key={i}
            onClick={() => big && locate(i)}
            x={x - 2.5}
            y={z - 2.5}
            width="5"
            height="5"
            rx=".9"
            fill={p.status === "Undisclosed" ? "#7b8582" : tierColors[tier(p)]}
            stroke={p.visits ? "#ffdc41" : "#fffbea"}
            strokeWidth=".65"
          >
            <title>
              {p.name} · {kind(p)}
            </title>
          </rect>
        );
      })}
      <g
        transform={
          "translate(" +
          c.x +
          " " +
          c.z +
          ") rotate(" +
          (-c.angle * 180) / Math.PI +
          ")"
        }
      >
        <path
          d="M0 -3 L2 2 0 1.3 -2 2Z"
          fill="#2163e7"
          stroke="white"
          strokeLinejoin="round"
          strokeWidth=".8"
        />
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
    <div className="flex gap-4">
      <div className="mapColumn">
        {!!picks.length&&<div className="featuredTravel"><strong>Featured tools</strong>
          <div>{picks.map(tool=><button key={tool.id} onClick={()=>goTo(tool)} title={'Travel to '+tool.name}>
            <Badge p={tool}/>{tool.name}<small>{districts[region(tool)]}</small>
          </button>)}</div>
        </div>}
        <div className="atlas">{svg}</div>
        <div className="grid grid-cols-2 gap-1 mt-3">
          {styles.map((name, i) => (
            <div key={name} className="flex gap-2 items-center text-xs">
              <i
                style={{
                  background: tierColors[i],
                  width: 11,
                  height: 11,
                  borderRadius: 3,
                }}
              />
              {name}
            </div>
          ))}
        </div>
        <small>Gold outline = visited · Gray = undisclosed</small>
      </div>
      <section className="flex-1">
        <strong>Fast travel</strong><button className="row" onClick={()=>{history.replaceState(null,"","/");travel(spawn[0],spawn[1])}}>Welcome Plaza · Return to spawn</button>
        {districts.map((name, i) => (
          <button
            className="row"
            key={i}
            onClick={() => {
              travel(starts[i][0],starts[i][1]);
            }}
          >
            <MapPin size={16} />
            {name}
            {i === zone ? " •" : ""}
          </button>
        ))}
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
        <label>
          Graphics
          <select
            value={quality}
            onChange={(e) => set({ quality: e.target.value })}
          >
            {["Auto", "Low","Medium", "High"].map((q) => (
              <option key={q}>{q}</option>
            ))}
          </select>
        </label>
        <button className="row" onClick={() => set({ iso: !iso })}>
          {iso ? "Follow camera" : "Aerial view"}
        </button>
        <button className="row" onClick={() => {c.minutes=night?490:1210;set({night:!night})}}>
          {night ? "Daylight" : "Nightfall"}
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
        const [x,z]=name==='Welcome Plaza'?spawn:starts[districts.indexOf(name)]
        return <button className="row" key={name} disabled={!!travelling} onClick={()=>travel(x,z)}><MapPin size={18}/>{name}</button>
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
  const noise = (freq: number, q: number) => {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 7, ctx.sampleRate),
      data = buffer.getChannelData(0);
    for (let j = 0; j < data.length; j++) data[j] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      level = ctx.createGain();
    filter.type = "bandpass";
    filter.frequency.value = freq;
    filter.Q.value = q;
    level.gain.value = 0;
    source.buffer = buffer;
    source.loop = true;
    source.connect(filter).connect(level).connect(out);
    source.start();
    return level.gain;
  };
  const air = noise(380, 0.59),
    water = noise(1400, 0.75),
    leaves = noise(3200, 0.8);
  let next = ctx.currentTime + 1;
  function update() {
    const { volume, zone, night } = useWorld.getState(),
      t = ctx.currentTime;
    const lake = Math.min(
      Math.abs(c.z),
      Math.max(0, Math.hypot(c.x * 0.62, c.z) - 10),
    );
    const river = Math.exp(-lake * 0.16),
      gust = 0.76 + 0.18 * Math.sin(t * 0.53) + 0.12 * Math.sin(t * 0.89);
    out.gain.setTargetAtTime(document.hidden ? 0 : volume, t, 0.14);
    air.setTargetAtTime(0.18 * gust, t, 0.5);
    water.setTargetAtTime(0.18 * river, t, 0.45);
    leaves.setTargetAtTime((zone < 2 ? 0.035 : 0.011) * gust, t, 0.6);
    if (t < next || night || document.hidden) return;
    next = t + 4 + Math.random() * 9 + (zone > 1 ? 8 : 0);
    const hz = 1700 + Math.random() * 1350,
      pan = ctx.createStereoPanner();
    pan.pan.value = Math.random() * 1.6 - 0.8;
    pan.connect(out);
    const count = 2 + Math.floor(Math.random() * 3);
    for (let j = 0; j < count; j++) {
      const o = ctx.createOscillator(),
        g = ctx.createGain(),
        at = t + 0.03 + j * 0.214,
        len = 0.09 + Math.random() * 0.095,
        f = hz * (0.93 + 0.14 * Math.random());
      o.frequency.setValueAtTime(f, at);
      o.frequency.exponentialRampToValueAtTime(f * 1.28, at + len * 0.43);
      o.frequency.exponentialRampToValueAtTime(
        f * (j % 2 ? 0.89 : 1.08),
        at + len,
      );
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(0.018, at + 0.025);
      g.gain.exponentialRampToValueAtTime(0.00001, at + len);
      o.connect(g).connect(pan);
      o.start(at);
      o.stop(at + len + 0.02);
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
 let alive=true,last=0
 async function beat(){
 if(document.hidden)return
 const now=Date.now()
 if(now-last<120000)return
 last=now
 try{
 const saved=localStorage.getItem('vv-activity')
 const browser=saved&&/^[a-f0-9-]{36}$/.test(saved)?saved:crypto.randomUUID()
 localStorage.setItem('vv-activity',browser)
 const data=await api('activity',{browser})
 if(alive)update(data)
 }catch{if(alive)update(null)}
 }
 void beat()
 const timer=setInterval(beat,150000)
 document.addEventListener('visibilitychange',beat)
 return()=>{alive=false;clearInterval(timer);document.removeEventListener('visibilitychange',beat)}
 },[enabled])
 return active==null?null:<div className="activity" aria-label="Visitor counts" title="Online in the last 5 minutes · Distinct browsers since 14 December 2026">
 <div><b><i/>{active.active.toLocaleString()}</b>Online now</div>
 <div><b>{active.visitors?.toLocaleString()??'—'}</b>Total visitors</div>
 </div>
}
function Time() {
  const [min, change] = useState(c.minutes),
    night = useWorld((s) => s.night);
  useEffect(() => {
    if(night && c.minutes===490)c.minutes=1210
    change(c.minutes)
    const t=setInterval(()=>{
      c.minutes=(c.minutes+1)%1440
      change(c.minutes)
      if(c.minutes===420||c.minutes===1140)set({night:c.minutes===1140})
    },5000);
    return () => clearInterval(t);
  }, [night]);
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
  const { panel, products, zone, near, sound,place,owned,total,notice } = useWorld(),
    p = products[near],
    count = Math.min(total,Object.keys(visits()).length);
  const [moving, move] = useState(false);useEffect(()=>{if(!notice)return;const timer=setTimeout(()=>set({notice:""}),2400);return()=>clearTimeout(timer)},[notice]);
  useEffect(() => {
    if (sound) return ambience();
  }, [sound]);
  useEffect(() => {

    // Every new session starts at the plaza. Only explicit product links travel on boot.
    try { localStorage.removeItem("valley-lake-view") } catch {}
    Object.assign(c,{x:spawn[0],z:spawn[1],angle:spawn[2],pitch:.32,zoom:8.4,warp:null,
      intro:new URLSearchParams(location.search).get('product') ? 0 : 2.55})
    const stopStream=startStream()
    let prefs;try{prefs=JSON.parse(localStorage.getItem('valley-settings')||'{}')||{}}catch{prefs={}}
    set({quality:['Low','Medium','High'].includes(prefs.quality)?prefs.quality:'Auto',volume:prefs.volume??.52,night:prefs.night??false,sound:prefs.sound??false})
    const unsub=useWorld.subscribe(({quality,volume,night,sound})=>localStorage.setItem('valley-settings',JSON.stringify({quality,volume,night,sound})))
    function stop() {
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
      <WorldMap /><Activity/><CheckoutReturn/>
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
          <kbd>W A S D</kbd> Move <Mouse size={17} /> Drag to look <kbd>E</kbd>{" "}
          Interact <kbd>M</kbd> Map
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

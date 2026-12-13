import {useEffect,useState} from 'react'
import {Building2,KeyRound,Plus,RefreshCw,ArrowUpRight} from 'lucide-react'
import {Product,set,useWorld,styles} from './data'
import {classify,metricsFor} from './registry'
import {api} from './stream'
import Submit from './Submit'
import ValleyLinks from './ValleyLinks'

type Entry={id:string,name:string,url:string,category:string,status:string,updated:string,mrr:number|null,users:number|null,tier:number|null,payment:string|null,reference:string|null,proposed:number}
type Page={items:Entry[],more:boolean,recoveryUntil:number|null}
const date=(seconds:number)=>new Date(seconds*1000).toLocaleDateString()
export default function Dashboard(){
 const mode=useWorld(s=>s.checkoutMode)
 const [page,show]=useState<Page|null>(null),[offset,move]=useState(0),[revision,refresh]=useState(0)
 const [error,report]=useState(''),[busy,lock]=useState(false)
 const [secret,reveal]=useState(''),[code,enter]=useState(''),[note,notify]=useState('')
 const [edit,select]=useState<{product:Product,state:string}|null>(null)
 const reload=()=>refresh(n=>n+1)
 useEffect(()=>{
  let mounted=true
  show(null);report('')
  api('dashboard',{offset}).then(data=>{if(mounted)show(data)}).catch(e=>{if(mounted)report(e.message)})
  return ()=>{mounted=false}
 },[offset,revision])
 async function run(task:()=>Promise<void>){
  if(busy)return
  lock(true);report('');notify('')
  try{await task()}catch(e){report((e as Error).message)}finally{lock(false)}
 }
 function top(){document.querySelector('.listingPanel')?.scrollTo(0,0)}
 if(edit)return <Submit existing={edit} onDashboard={()=>{select(null);reload();top()}}/>
 const hasBackup=!!page?.recoveryUntil&&page.recoveryUntil*1000>Date.now()
 return <div className="founderDesk">
 <div className="deskHead"><div><small>FOUNDER WORKSPACE</small><h3>Your listings</h3></div>
 <button title="Refresh listings" onClick={reload}><RefreshCw size={17}/></button>
 <button className="primary" onClick={()=>set({panel:'List your building'})}><Plus size={16}/>New listing</button></div>
 {mode==='off'&&<p className="deskNote">Checkout opens soon. Private saves are free. Publication costs $19 once per listing.</p>}
 {error&&<p role="alert">{error}</p>}{note&&<p role="status">{note}</p>}
 {!page&&!error&&<p>Loading listings…</p>}
 {page&&<>
 {!page.items.length&&<div className="emptyDesk"><Building2 size={34}/><h3>Your first plot awaits</h3><p>Save a listing to manage it here. Already have a listing? Use the original browser and website address, or restore access below.</p></div>}
 {page.items.map(row=>{
 const live=row.status==='published',pending=row.status==='pending'
 return <section className="deskCard" key={row.id}>
 <div className="deskLine"><div className="deskIcon">{row.name.charAt(0)}</div><div><h4>{row.name}</h4><small>{row.category} · {new URL(row.url).hostname}</small></div><span>{live?'Live':pending?'Private':'Hidden'}</span></div>
 <dl><div><dt>Building</dt><dd>{row.tier==null?styles[classify(metricsFor({mrr:row.mrr??undefined})).eligible]:styles[row.tier]}</dd></div>
 <div><dt>MRR</dt><dd>{row.mrr==null?'Undisclosed':'$'+row.mrr.toLocaleString()}</dd></div>
 <div><dt>Active users</dt><dd>{row.users?.toLocaleString()??'Undisclosed'}</dd></div></dl>
 <p>Payment · {row.payment?.replaceAll('_',' ')||'Not started'}</p>
 {!!row.proposed&&<p>Changes saved privately. Your live listing is unchanged.</p>}
 <details><summary>Listing details</summary><p>Updated {row.updated} UTC</p>Listing reference<code>{row.id}</code>{row.reference&&<>Payment reference<code>{row.reference}</code></>}</details>
 <div className="deskActions">
 {(pending||live)&&<button disabled={busy} onClick={()=>run(async()=>{const data=await api('retrieve',{id:row.id});select(data);top()})}>Edit listing</button>}
 {live&&<a href={'/?product='+row.id}>Visit building <ArrowUpRight size={15}/></a>}
 {pending&&mode!=='off'&&row.payment!=='paid'&&<button className="primary" disabled={busy} onClick={()=>run(async()=>location.assign((await api('checkout',{id:row.id})).checkout))}>Continue checkout · $19</button>}
 <a href={'mailto:vjykun@gmail.com?subject='+encodeURIComponent('Listing help '+row.id)}>Get help</a></div>
 </section>})}
 {(offset>0||page.more)&&<div className="deskActions"><button disabled={!offset} onClick={()=>{move(offset-10);top()}}>Previous</button><button disabled={!page.more} onClick={()=>{move(offset+10);top()}}>Next</button></div>}
 <details className="backup"><summary><KeyRound size={17}/> {page.items.length?'Protect your listings':'Restore dashboard access'}</summary>
 {page.items.length?<><p>Save this one-use code in your password manager. It expires after 90 days. It moves access to all your listings to a new browser and signs out the old one. Keep it private. Local images and drafts stay on this device.</p>
 {hasBackup&&<p>Code valid until {date(page.recoveryUntil!)}. Creating another replaces it.</p>}
 {secret?<><code>{secret}</code><button onClick={()=>run(async()=>{await navigator.clipboard.writeText(secret);notify('Recovery code copied.')})}>Copy code</button> <button onClick={()=>reveal('')}>Hide code</button></>:<button disabled={busy} onClick={()=>run(async()=>{const data=await api('backup',{});reveal(data.code);show({...page,recoveryUntil:data.expires})})}>{hasBackup?'Replace recovery code':'Create recovery code'}</button>}</>:<>
 <p>Enter your one-use code. This moves all listings here and signs out the previous browser. Create a new code after restoring.</p>
 <input type="password" aria-label="Recovery code" placeholder="Recovery code" autoComplete="off" value={code} onChange={e=>enter(e.target.value.trim())}/>
 <button className="primary" disabled={busy||!code} onClick={()=>run(async()=>{await api('restore',{code});enter('');notify('Access restored. Create a new recovery code.');reload()})}>Restore access</button></>}
 </details>
 </>}
 <ValleyLinks listing/>
 </div>
}

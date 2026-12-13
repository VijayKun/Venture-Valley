import {useState,useRef,Suspense} from 'react'
import {Canvas} from '@react-three/fiber'
import {OrbitControls} from '@react-three/drei'
import {Customize} from './Conversation'
import {Sign,Badge} from './Scene'
import Founder from './Founder'
import {Property} from './Property'
import {api,refresh,goTo} from './stream'
import {Product,limits,userLimits,region,tier,qualify,styles,variant,districts,categories,useWorld,set,kind} from './data'
import {assetFor} from './registry'
const steps=['Product','Performance','Founder','Property','Publish']
export default function Submit(){
 const {panel,products,near,readOnly}=useWorld()
 const [original]=useState(()=>panel==='Edit product'?products[near]:undefined)
 const [p,update]=useState<Product>(()=>({...{name:'',description:'',category:categories[0],founder:'',url:'',id:crypto.randomUUID(),date:new Date().toISOString().slice(0,10),visits:0,slot:0,status:'Undisclosed' as const,primary:'#287860',secondary:'#efb47c'},...original,assigned:undefined,location:undefined}))
 const patch=(v:Partial<Product>)=>update(prev=>({...prev,...v}))
 const [step,next]=useState(0),[loading,busy]=useState(false),[error,msg]=useState(''),[rules,configure]=useState({usd:limits,mau:userLimits})
 const last=useRef('')
 const t=tier(p),info=assetFor(p),d=region(p),v=variant(p)
 const preview={...p,variant:v,slot:v,status:p.mrr==null&&p.users==null?'Undisclosed':'Self-reported'} as Product
 function text(key:keyof Product,label:string,required=false,max=360,type='text'){
 return <label>{label}<input name={key} type={type} required={required} maxLength={max} value={String(p[key]??'')} onChange={e=>patch({[key]:e.target.value})} onBlur={()=>{if(key==='url'&&p.url!==last.current)void lookup()}}/></label>
 }
 async function lookup(){
 if(readOnly||!/^https?:\/\//i.test(p.url)||loading)return
 last.current=p.url;busy(true);msg('')
 try{
 const found=await api('metadata',{url:p.url})
 update(old=>old.url!==p.url?old:{...old,...Object.fromEntries(Object.entries(found).filter(([k,val])=>val&&!old[k as keyof Product]))})
 }catch{msg('Metadata unavailable. You can enter the details yourself.')}finally{busy(false)}
 }
 async function advance(e:React.FormEvent<HTMLFormElement>){
 e.preventDefault();if(loading)return
 const dialog=e.currentTarget.closest('article')
 busy(true);msg('')
 try{
 if(step===0&&!/^https?:\/\//i.test(p.url))throw Error('Use an HTTP or HTTPS website.')
 if(step===2&&!readOnly){
 const result=await api('preview',{product:p})
 configure(result);patch({assigned:result.eligible})
 }
 if(step<4){next(step+1);dialog?.scrollTo(0,0);return}
 if(readOnly){localStorage.setItem('valley-draft',JSON.stringify(p));set({panel:'',notice:'Draft saved on this device. Public publishing is disabled.'});return}
 const result=await api('publish',{product:p})
 await refresh(result.affected)
 await goTo(result.product)
 set({notice:result.pending?'Metrics saved · Tier change pending':original&&result.previous!==result.product.assigned?p.name+' moved from '+styles[result.previous]+' to '+kind(result.product):p.name+' · '+kind(result.product)+' published'})
 }catch(e){msg((e as Error).message)}finally{busy(false)}
 }
 return <form onSubmit={advance}>
 <div className="stepper">{steps.map((label,i)=><span key={i} className={i===step?'active':''}>{i+1} {label}</span>)}</div>
 {readOnly&&<small>Preview mode · Publishing is disabled on this server. Drafts stay on this device.</small>}
 {step===0&&<>
 {readOnly&&localStorage.getItem('valley-draft')&&<button type="button" onClick={()=>update(JSON.parse(localStorage.getItem('valley-draft')!))}>Load saved draft</button>}
 {text('url','Website URL',true,1500,'url')}
 {!readOnly&&<small>Leaving this field checks for public metadata. Edit any suggested details below.</small>}
 <div className="grid grid-cols-2 gap-3">{text('name','Product name',true,40)}<label>Category<select value={p.category} onChange={e=>patch({category:e.target.value})}>{categories.map(x=><option key={x}>{x}</option>)}</select></label></div>
 {text('description','Short description',true,140)}
 <label>Detailed description<textarea maxLength={1500} value={p.details||''} onChange={e=>patch({details:e.target.value})}/></label>
 <div className="grid grid-cols-2 gap-3">{text('date','Launch date',true,10,'date')}
 <label>Logo · up to 250 KB<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const file=e.target.files?.[0];if(!file)return;if(file.size>250000){msg('Choose a logo under 250 KB.');e.target.value='';return}const reader=new FileReader();reader.onload=()=>patch({logo:String(reader.result)});reader.readAsDataURL(file)}}/></label>
 {text('primary','Primary color',true,7,'color')}{text('secondary','Secondary color',true,7,'color')}</div>
 {p.logo&&<button type="button" onClick={()=>patch({logo:undefined})}><Badge p={p}/> Remove logo</button>}
 {text('previewImage','Social preview URL',false,1500,'url')}
 {p.favicon&&text('favicon','Favicon URL',false,1500,'url')}
 </>}
 {step===1&&<>
 <strong>Monthly performance</strong><p>Manual · Self-reported. Only recurring revenue and active product users qualify. Leave private values blank. Submitted values are public.</p>
 {(['mrr','users','visitors','registered','growth'] as const).map((k,i)=><label key={k}>{['MRR in USD · exclude one-time payments','Monthly active product users','Monthly website visitors','Total registered users','Monthly revenue growth (%)'][i]}<input type="number" name={k} placeholder="Undisclosed" min={k==='growth'?-100:0} step={i===0||i===4?.01:1} value={p[k]??''} onChange={e=>patch({assigned:undefined,[k]:e.target.value===''?undefined:+e.target.value})}/></label>)}
 <small>Payment and analytics connections are not enabled.</small></>}
 {step===2&&<>{text('founder','Founder name',true,50)}{text('social','Social profile URL',false,360,'url')}{text('intro','Founder introduction')}{text('pitch','Product pitch')}<Customize p={p} update={patch}/></>}
 {step===3&&<>
 <div className="preview" style={{height:270}}><Canvas key={t} camera={{position:[info.width*.76,info.height*.66,info.height*1.4+6],fov:44}}>
 <hemisphereLight intensity={2}/><directionalLight position={[5,7,5]} intensity={2}/>
 <Property p={preview}/><Sign p={preview} w={info.width} s={1}/>
 <Founder p={preview} preview="Wave" i={-2} position={[info.npc[0],info.npc[2]]}/>
 <OrbitControls target={[0,info.height*.42,0]} minDistance={3} maxDistance={info.height*3+12}/>
 </Canvas></div>
 <h2>{kind(preview)}</h2><p>{districts[d]} · Tier {t+1} · {info.width} × {info.depth} m · {info.height} m tall</p>
 <div className="poses">{['Classic','Chimney','Turrets'].map((name,i)=><button type="button" key={name} aria-pressed={v===i} onClick={()=>patch({variant:i})}>{name}</button>)}</div>
 <p>{t<8?'Next: '+styles[t+1]+' at $'+rules.usd[t+1].toLocaleString()+' MRR or '+rules.mau[t+1].toLocaleString()+' monthly active users.':'Highest tier reached.'}</p>
 <small>Drag to rotate · Scroll or pinch to zoom</small></>}
 {step===4&&<section className="review"><Badge p={p}/><strong>{p.name}</strong><p>{p.description}</p><p>{p.founder} · {p.category}</p><small>{p.url}</small><p>{kind(preview)} · {districts[d]}</p><p>{p.mrr==null?'MRR undisclosed':'USD '+p.mrr+' MRR'} · {p.users==null?'Active users undisclosed':p.users+' MAU'}</p><small>{readOnly?'Device draft only.':'Publishing shares your profile, branding, avatar and disclosed data. Editing is tied to this browser. No payment is collected.'}</small></section>}
 <div className="checkout">{error&&<p role="alert">{error}</p>}<div className="flex gap-2">{step>0&&<button type="button" onClick={()=>{next(step-1);msg('')}}>Back</button>}<button disabled={loading} className="primary grow">{loading?'Working…':step===4?readOnly?'Save draft':'Publish listing':step===3?'Review listing':'Continue'}</button></div></div>
 </form>
}

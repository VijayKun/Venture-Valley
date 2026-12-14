import {ListingAccess} from './ListingAccess'
import ValleyLinks from './ValleyLinks'
import {useState,useRef,useEffect} from 'react'
import {Check,ArrowRight,Store,ChartNoAxesCombined,UserRound,Building2,ClipboardCheck,Sparkles} from 'lucide-react'
import {Canvas} from '@react-three/fiber'
import {OrbitControls} from '@react-three/drei'
import {Customize} from './Conversation'
import {Sign,Badge} from './Scene'
import Founder from './Founder'
import {Property} from './Property'
import {api,refresh,goTo} from './stream'
import {Product,limits,region,styles,variant,districts,categories,useWorld,set,kind} from './data'
import {assetFor,templates,classify,metricsFor,manualTierCap} from './registry'
function ListingPostcard({enabled}:{enabled:boolean}){
 return <div className="postcard">
 <div><strong>$19 <span>one-time listing</span></strong>
 <p>{enabled?'Preview free. Pay only to publish.':'Save privately for free. Checkout opens soon.'}</p></div>
 <svg viewBox="0 0 150 100" aria-hidden="true">
 <circle cx="95" cy="34" r="24" fill="#ffda89"/>
 <path fill="#a4cdb0" d="M0 98Q75 38 150 53V100H0Z"/>
 <path fill="#72a989" d="M0 100Q65 73 150 65V100Z"/>
 {[24,41,130].map((x,i)=><g key={x} transform={'translate('+x+' '+(i===1?43:27)+')'}>
 <path fill="#356956" d="M0 0L-11 28h6l-10 20h30L5 28h6Z"/>
 <path stroke="#634839" strokeWidth="4" d="M0 46v11"/></g>)}
 <path fill="#468367" d="M0 100Q56 67 150 84V100Z"/>
 <path fill="#f5d699" d="M65 78L45 100H81L76 78Z"/>
 <path fill="#b15e41" d="M98 20h9v28h-9z"/>
 <path fill="#f8c382" d="M51 80V48l21-25h29l16 26v31Z"/>
 <path fill="#fff1cb" d="M51 80V48l21-25 21 25v32Z"/>
 <path fill="#b95034" d="M72 21h31l22 30H92Z"/>
 <path fill="none" stroke="#7b412d" strokeWidth="6" strokeLinejoin="round" d="M45 52l27-31 24 31"/>
 <path fill="#236056" d="M65 80V64a7 7 0 0114 0v16Z"/>
 <circle fill="#467562" cx="72" cy="46" r="5"/>
 <path fill="#916043" d="M100 58h11v12h-11z"/>
 <path fill="#ffd866" d="M102 60h7v8h-7z"/>
 </svg></div>
}
const steps=['Product','Metrics','Founder','Building','Review']
export default function Submit(){
 const [live,isLive]=useState(false)
 const {panel,products,near,readOnly,pendingMode,checkoutMode}=useWorld()
 const enabled=pendingMode&&checkoutMode!=='off'
 const [receipt,confirm]=useState(''),[omitImages,omit]=useState(false)
 const [saved,history]=useState<{id:string,name:string,status:string,feedback?:string}[]>([])
 useEffect(()=>{if(pendingMode)api('mine',{}).then(history).catch(()=>msg('Unable to load your listings.'))},[pendingMode])
 const [original]=useState(()=>panel==='Edit product'?products[near]:undefined)
 const [p,update]=useState<Product>(()=>({...{name:'',description:'',category:categories[0],founder:'',url:'',id:crypto.randomUUID(),date:new Date().toISOString().slice(0,10),visits:0,slot:0,status:'Undisclosed' as const,primary:'#287860',secondary:'#efb47c'},...original,assigned:undefined,location:undefined}))
 const edited=useRef(new Set<string>(Object.keys(original||{})))
 const imported=useRef<Partial<Product>>({})
 const [importing,startImport]=useState(false)
 const [result,report]=useState({note:'',icon:''})
 function patch(v:Partial<Product>){
  Object.keys(v).forEach(k=>edited.current.add(k))
  update(prev=>({...prev,...v}))
 }
 function restore(product:Product){
  imported.current={}
  edited.current=new Set(Object.keys(product))
  report({note:'',icon:''})
  update(product)
 }
 const [step,next]=useState(0),[loading,busy]=useState(false),[error,msg]=useState(''),[rules,configure]=useState({usd:limits})
 const hasImages=!!(p.face||p.logo)
 const draftOnly=readOnly||(pendingMode&&hasImages&&!omitImages)
 async function pay(id:string){
 const r=await api('checkout',{id})
 location.assign(r.checkout)
 }

 const t=classify(metricsFor({...p,status:'Self-reported'}),rules.usd).eligible
 const estimated={...p,assigned:t}
 const info=assetFor(estimated),d=region(estimated),v=variant(estimated)
 const preview={...estimated,variant:v,slot:v,status:p.mrr==null&&p.users==null?'Undisclosed':'Self-reported'} as Product
 function text(key:keyof Product,label:string,required=false,max=360,type='text'){
 return <label>{label}{required&&<span className="required"> *</span>}<input placeholder={({name:'Your product name',url:'https://yourproduct.com',description:'What does your product help people do?',founder:'Your public name',intro:'A friendly hello for visitors',pitch:'Explain your product in one sentence',social:'https://x.com/yourprofile'} as Record<string,string>)[key]} name={key} type={type} required={required} maxLength={max} value={String(p[key]??'')} onChange={e=>patch({[key]:e.target.value})}/></label>
 }
 async function lookup(){
  if(loading||importing)return
  msg('');report({note:'',icon:''})
  let url:URL
  try{
   const raw=p.url.trim()
   url=new URL(/^https?:\/\//i.test(raw)?raw:'https://'+raw)
   if(!url.hostname.includes('.')||url.username||url.password||url.port||url.href.length>1500||/^[a-z]+:\/\//i.test(raw)&&!/^https?:/i.test(raw))throw Error()
   url.protocol='https:'
  }catch{report({note:'Enter a public website like yourproduct.com.',icon:''});return}
  startImport(true)
  const website=url.href
  patch({url:website})
  url.search='';url.hash=''
  try{
   const found=await api('metadata',{url:url.href})
   const changes:Partial<Product>={}
   for(const key of ['name','description','details','primary','category','previewImage','favicon'] as const){
    if(!edited.current.has(key)&&found[key])changes[key]=found[key]
   }
   imported.current=changes
   update(old=>old.url===website?{...old,...changes}:old)
   if(found.source==='domain'){
    const why=found.reason==='restricted'?'This site restricts automatic access.':'No public product details were found.'
    report({note:why+(changes.name?' Name suggested from the domain.':'')+' Add your description below.',icon:''})
    return
   }
   report({note:Object.keys(changes).length?'Suggestions added. Review the details and branding before continuing.':'Your existing details were kept.',icon:found.iconPreview||found.logo||''})
  }catch(e){
   const message=(e as Error).message
   report({note:/^(The site |Page not found|We couldn’t reach|This site |Enter a public|Please wait|Too many requests)/.test(message)?message:'Couldn’t read this website. You can still fill in the details manually.',icon:''})
  }
  finally{startImport(false)}
 }
 async function advance(e:React.FormEvent<HTMLFormElement>){
 e.preventDefault();if(loading||importing)return
 const dialog=e.currentTarget.closest('article')
 busy(true);msg('')
 try{
 if(step===0&&!/^https?:\/\//i.test(p.url))throw Error('Use an HTTP or HTTPS website.')
 if(step===0&&(!p.name.trim()||!p.description.trim()))throw Error('Enter a name and a short description.')
 if(step===2&&!readOnly){
 if(!p.founder.trim())throw Error('Enter your founder name.')
 const result=await api('preview',{product:pendingMode?{...p,logo:undefined,face:undefined}:p})
 configure(result);patch({assigned:result.eligible})
 }
 if(step<4){next(step+1);dialog?.scrollTo(0,0);return}
 if(pendingMode&&!draftOnly){
 if(hasImages)localStorage.setItem('valley-draft',JSON.stringify(p))
 const receipt=await api('submit',{product:{...p,logo:undefined,face:undefined,variant:v}})
 confirm(receipt.id);dialog?.scrollTo(0,0);if(enabled&&!live)await pay(receipt.id);return
 }
 if(readOnly||pendingMode){localStorage.setItem('valley-draft',JSON.stringify(p));set({panel:'',notice:'Draft saved on this device.'});return}
 const result=await api('publish',{product:p})
 await refresh(result.affected)
 await goTo(result.product)
 set({notice:result.pending?'Metrics saved · Tier change pending':original&&result.previous!==result.product.assigned?p.name+' moved from '+styles[result.previous]+' to '+kind(result.product):p.name+' · '+kind(result.product)+' published'})
 }catch(e){msg((e as Error).message)}finally{busy(false)}
 }
 if(receipt&&live)return <section className="received"><Check/><h3>Changes saved privately</h3><p>Your published building hasn’t changed. Contact support to request an update. No new payment is required.</p><button onClick={()=>set({panel:''})}>Back to the valley</button></section>
 if(receipt)return <section className="received" role="status"><Check size={42}/><h3>Listing saved</h3><p><strong>{p.name}</strong> is private. {enabled?'Complete checkout to publish automatically.':'Checkout isn’t open yet. Return to pay the one-time $19 fee when it opens.'}</p><p>Return to <strong>List your building → Your listings</strong> in this browser to edit.</p><small>Reference</small><code>{receipt}</code>{error&&<p role="alert">{error}</p>}{enabled&&<button type="button" disabled={loading} onClick={()=>pay(receipt).catch(e=>msg(e.message))}>Continue to checkout · $19</button>}<button onClick={()=>set({panel:''})}>Back to the valley</button></section>
 return <form className="listing" onSubmit={advance}>
 <div className="stepper">{steps.map((label,i)=>{const Icon=[Store,ChartNoAxesCombined,UserRound,Building2,ClipboardCheck][i];return <span key={i} aria-current={i===step?'step':undefined} className={i===step?'active':i<step?'done':''}>{i<step?<Check size={17}/>:<Icon size={17}/>}{i===4?'Review':label}</span>})}</div>
 <div className="stepTitle"><small>STEP {step+1} OF 5</small><h3>{['Your product','Your building tier','Meet the founder','Choose your architecture','Check your listing'][step]}</h3></div>
 {pendingMode&&step===0&&saved.length>0&&<details className="saved"><summary>Your listings ({saved.length})</summary>{saved.map(row=><div key={row.id}><button type="button" onClick={async()=>{try{const r=await api('retrieve',{id:row.id});isLive(r.state==='published');restore({...r.product,assigned:undefined,location:undefined});msg('')}catch{msg('Could not open listing.')}}}><strong>{row.name}</strong> · {row.status.replaceAll("_"," ")} · Edit</button>{enabled&&row.status==='pending'&&<button type="button" onClick={()=>pay(row.id).catch(e=>msg(e.message))}>Continue checkout · $19</button>}</div>)}</details>}
 {pendingMode&&!live&&step===0&&<ListingPostcard enabled={!!enabled}/>}
 {live&&step===4&&<p className="pendingInfo">This saves a private change request. Your live listing stays unchanged until updated by support.</p>}
 {pendingMode&&!live&&step===4&&<p className="pendingInfo">{enabled?'One payment of US$19. Your building appears automatically after payment verification.':'Checkout opens soon. Save privately today and return to pay US$19 once. No charge now.'}</p>}
 {readOnly&&<small>Preview mode · Publishing is disabled on this server. Drafts stay on this device.</small>}
 {step===0&&<>
 {(readOnly||pendingMode)&&localStorage.getItem('valley-draft')&&<button type="button" onClick={()=>{try{isLive(false);restore(JSON.parse(localStorage.getItem('valley-draft')!));msg('')}catch{msg('This browser draft is unreadable.')}}}>Load saved draft</button>}

 <div className="websiteImport">
  <label>Website URL <span className="required">*</span>
   <input name="url" type="url" required maxLength={1500} value={p.url} placeholder="https://yourproduct.com" disabled={importing}
    onChange={e=>{
     const url=e.target.value,previous=imported.current
     imported.current={}
     update(old=>{
      const product={...old,url}
      const defaults={name:'',description:'',primary:'#287860',category:categories[0]}
      for(const key of Object.keys(previous))if(!edited.current.has(key)&&product[key]===previous[key])product[key]=defaults[key]
      return product
     })
     report({note:'',icon:''})
    }}/>
  </label>
  {!readOnly&&<button className="primary" type="button" disabled={importing||!p.url.trim()} onClick={lookup}>
    <Sparkles size={16}/>{importing?'Reading site…':'Auto-fill details'}
  </button>}
  {!readOnly&&<div className="importHint" role="status">
   {result.icon&&<img src={result.icon} alt="Website icon" onError={()=>report(prev=>({...prev,icon:''}))}/>}
   <span>{importing?'Looking for public website details…':result.note||'Optional · Import public details from your website. Your edits stay in place.'}</span>
  </div>}
 </div>
 <div className="grid grid-cols-2 gap-3">{text('name','Product name',true,40)}<label>Category<select value={p.category} onChange={e=>patch({category:e.target.value})}>{categories.map(x=><option key={x}>{x}</option>)}</select></label></div>
 <label>Short description <span className="required">*</span><textarea name="description" rows={2} required maxLength={140} placeholder="What does your product help people do?" value={p.description} onChange={e=>patch({description:e.target.value})}/></label><small className="chars">{p.description.length} / 140</small>
 <details className="branding"><summary>Brand colors, logo & extra details <small>Optional</small></summary>
 <label>Detailed description<textarea maxLength={1500} value={p.details||''} onChange={e=>patch({details:e.target.value})}/></label>
 <div className="grid grid-cols-2 gap-3">{text('date','Launch date',true,10,'date')}
 <label>Logo · local preview only<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const file=e.target.files?.[0];if(!file)return;if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>250000){msg('Choose a logo under 250 KB.');e.target.value='';return}const reader=new FileReader();reader.onload=()=>patch({logo:String(reader.result)});reader.readAsDataURL(file)}}/></label>
 {text('primary','Primary color',true,7,'color')}{text('secondary','Secondary color',true,7,'color')}</div>
 {p.logo&&<button type="button" onClick={()=>patch({logo:undefined})}><Badge p={p}/> Remove logo</button>}
 {text('previewImage','Social preview URL',false,1500,'url')}
 {p.favicon&&text('favicon','Favicon URL',false,1500,'url')}</details>
 </>}
 {pendingMode&&step===0&&<ListingAccess saved={saved.length>0}/>}
 {step===1&&<>
 <div className="estimate" aria-live="polite"><Building2/><div><strong>{styles[t]}</strong><small>{districts[d]} · Tier {t+1}</small></div></div>
 <p className="listingHint">Start with a Wooden hut. A Cottage starts at $100 MRR. Only monthly recurring revenue affects your tier. House and above require verified revenue. Verification isn’t available yet. Shared figures are public and self-reported.</p>
 <details className="tierGuide"><summary>View all 9 building tiers</summary>
 <table><thead><tr><th>Building</th><th>MRR</th></tr></thead>
 <tbody>{styles.map((style,i)=><tr key={style} aria-current={i===t}><th scope="row">{style}{i>manualTierCap&&<span aria-label="verification required"> *</span>}</th><td>&#36;{rules.usd[i].toLocaleString('en-US')}</td></tr>)}</tbody></table>
 <small>* Requires verified MRR. Payment does not verify your numbers.</small></details>
 {(['mrr','users','visitors','registered','growth'] as const).map((k,i)=><label key={k}>{['MRR in USD · exclude one-time payments','Monthly active users · display only','Monthly website visitors','Total registered users','Monthly revenue growth (%)'][i]}<input type="number" name={k} placeholder="Undisclosed" min={k==='growth'?-100:0} step={i===0||i===4?.01:1} value={p[k]??''} onChange={e=>patch({assigned:undefined,[k]:e.target.value===''?undefined:+e.target.value})}/></label>)}
</>}
 {step===2&&<>{text('founder','Founder name',true,50)}{text('social','Social profile URL',false,360,'url')}{text('intro','Founder introduction')}{text('pitch','Product pitch')}<Customize p={p} update={patch}/></>}
 {step===3&&<>
 <div className="preview" style={{height:270}}><Canvas key={t} camera={{position:[info.width*.76,info.height*.66,info.height*1.4+6],fov:44}}>
 <hemisphereLight intensity={2}/><directionalLight position={[5,7,5]} intensity={2}/>
 <Property p={preview}/><Sign p={preview} w={info.width} s={1}/>
 <Founder p={preview} preview="Wave" i={-2} position={[info.npc[0],info.npc[2]]}/>
 <OrbitControls target={[0,info.height*.42,0]} minDistance={3} maxDistance={info.height*3+12}/>
 </Canvas></div>
 <h2>{info.template}</h2><p>{districts[d]} · Tier {t+1} · {info.width} × {info.depth} m · {info.height} m tall</p>
 <div className="poses styles">{templates[d].map((name,i)=><button type="button" key={name} aria-pressed={v===i} onClick={()=>patch({variant:i})}>{name}</button>)}</div>
 <p>{t>=manualTierCap?'Cottage is the highest tier available with self-reported numbers.':t<8?'Next: '+styles[t+1]+' at $'+rules.usd[t+1].toLocaleString()+' MRR.':'Highest tier reached.'}</p>
 <small>Drag to rotate · Scroll or pinch to zoom</small></>}
 {step===4&&<section className="review"><Badge p={p}/><strong>{p.name}</strong><p>{p.description}</p><p>{p.founder} · {p.category}</p><small>{p.url}</small><p>{kind(preview)} · {districts[d]}</p><p>{p.mrr==null?'MRR undisclosed':'USD '+p.mrr+' MRR'} · {p.users==null?'Active users undisclosed':p.users+' MAU'}</p><small>{pendingMode?'You can return to edit from this browser.':readOnly?'Device draft only.':'Publishing shares your profile, branding, avatar and disclosed data. Editing is tied to this browser. No payment is collected.'}</small></section>}
 {step===4&&pendingMode&&hasImages&&<label className="omit"><input type="checkbox" checked={omitImages} onChange={e=>omit(e.target.checked)}/> Submit without images and keep them in my local draft</label>}
 {step===4&&pendingMode&&!draftOnly&&<p className="fine">By submitting, you agree to the Terms of Use and acknowledge the Privacy Policy.</p>}
 <div className="checkout">{error&&<p role="alert">{error}</p>}<div className="flex gap-2">{step>0&&<button type="button" onClick={()=>{next(step-1);msg('');document.querySelector('.listingPanel')?.scrollTo(0,0)}}>Back</button>}<button disabled={loading||importing} className="primary grow">{loading?'Working…':step===4?draftOnly?'Save draft':pendingMode?(live?'Save changes':enabled?'Pay US$19 once':'Save listing'):'Publish listing':step===3?'Review listing':'Continue'}{!loading&&step<4&&<ArrowRight size={16} aria-hidden/>}</button></div><ValleyLinks /></div>
 </form>
}

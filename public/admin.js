'use strict'
;(()=>{
const el=id=>document.getElementById(id)
const node=(tag,text,cls)=>{
 const n=document.createElement(tag)
 if(text!=null)n.textContent=String(text)
 if(cls)n.className=cls
 return n
}
const money=n=>(n/100).toLocaleString('en-US',{style:'currency',currency:'USD'})
const label=s=>s[0].toUpperCase()+s.slice(1)
let key='',tab='overview',offset=0,sequence=0,timeout
function logout(){
 key='';sequence++;clearTimeout(timeout)
 el('key').value='';el('query').value=''
 for(const id of ['details','actions','results','money','chart','tiles','problem'])el(id).replaceChildren()
 el('review').close()
 el('workspace').hidden=el('logout').hidden=el('notice').hidden=true
 el('login').hidden=false
}
function reset(){
 if(!key)return
 clearTimeout(timeout)
 timeout=setTimeout(logout,900000)
}
for(const event of ['pointerdown','keydown'])document.addEventListener(event,reset)
window.addEventListener('pagehide',logout)
el('logout').onclick=logout
function message(text){
 el('notice').textContent=text
 el('notice').hidden=!text
}
async function request(action,data={}){
 const token=key
 const res=await fetch('/api/world',{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',
  headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action,...data})})
 const result=await res.json()
 if(!key||key!==token)throw Error('Session ended.')
 if(res.status===403){logout();throw Error('Access denied. Check your admin key.')}
 if(!res.ok)throw Error(result.error||'Could not load data.')
 return result
}
function summary({stats:s,traffic}){
 const today=new Date(Date.now()+19800000)
 const days=Array.from({length:7},(_,i)=>new Date(today.getTime()-(6-i)*86400000).toISOString().slice(0,10))
 const data=days.map(day=>day<traffic[0]?.started?null:traffic.find(t=>t.day===day)?.sessions??0)
 const peak=Math.max(1,...data)
 el('chart').replaceChildren(...days.map((day,i)=>{
  const box=node('div'),bar=node('meter')
  bar.min=0;bar.max=peak;bar.value=data[i]??0
  bar.setAttribute('aria-label',day+' sessions')
  box.append(node('b',data[i]??'—'),bar,node('small',day.slice(-2)))
  box.title=day
  return box
 }))
 el('tiles').replaceChildren(...[['Online now',s.active,s.visitors.toLocaleString()+' total visitors'],['Sessions today',data[6],'India time'],['Live listings',s.published,s.pending+' private · '+s.changes_count+' edits'],['Paid volume',money(s.gross),'All time · USD']].map(([title,value,caption])=>{
  const card=node('div')
  card.append(node('small',title),node('span',value,'number'),node('small',caption))
  return card
 }))
 el('money').replaceChildren(...[['Paid',s.paid],['Refunded',s.refunded],['Failed',s.failed],['Total listings',s.total]].map(([title,value])=>{
  const line=node('div',null,'row')
  line.append(node('span',title),node('b',value))
  return line
 }))
}
function entry(row){
 const payment=tab==='payments'
 const button=node('button',null,'entry')
 const title=node('span',row.name)
 title.append(node('small',payment?row.reference||row.id:row.founder+' · '+row.category))
 const status=payment?row.payment:row.status
 button.append(title,node('span',label(status), 'pill '+status),node('span',payment?money(row.amount):row.proposed?'Edit requested':row.payment?label(row.payment):'No payment'),node('span','Details →'))
 button.onclick=()=>review(row.listing||row.id,payment?row:null)
 return button
}
async function load(){
 const run=++sequence
 message('')
 el('results').replaceChildren(node('p','Loading…','empty'))
 el('pages').hidden=true
 try{
  const result=await request(tab==='payments'?'adminPayments':'adminList',{query:el('query').value.trim(),filter:el('filter').value||'all',offset})
  if(run!==sequence)return
  el('login').hidden=true;el('logout').hidden=el('workspace').hidden=false
  if(result.checkout)el('mode').textContent='Checkout '+result.checkout
  if(tab==='overview')summary(result)
  const items=tab==='overview'?result.items.slice(0,5):result.items
  el('results').replaceChildren(...(items.length?items.map(entry):[node('p',tab==='overview'?'New submissions will appear here.':'No matching records.','empty')]))
  el('pages').hidden=tab==='overview'||(!offset&&!result.more)
  el('prev').disabled=!offset;el('next').disabled=!result.more
 }catch(e){
  if(run===sequence||!key){el('results').replaceChildren();message(e.message)}
 }
}
function openTab(name){
 tab=name;offset=0
 for(const id of ['overview','listings','payments'])el(id).classList.toggle('selected',name===id)
 el('title').textContent=label(name)
 el('query').value=''
 el('summary').hidden=name!=='overview'
 el('filters').hidden=name==='overview'
 const filters=name==='payments'?['all','paid','pending','failed','refunded']:['all','pending','published','hidden','changes','paid','refunded']
 el('filter').replaceChildren(...filters.map(f=>new Option(label(f),f)))
 load()
}
function describe(title,fields){
 const dl=node('dl')
 for(const [name,value] of Object.entries(fields)){
  if(value==null||value==='')continue
  dl.append(node('dt',name),node('dd',typeof value==='object'?JSON.stringify(value,null,2):value))
 }
 el('details').append(node('h3',title),dl)
}
async function review(id,selected){
 el('details').replaceChildren();el('actions').replaceChildren();el('problem').textContent=''
 el('review').showModal()
 const ticket=++sequence
 try{
  const {state,product,proposal,payments,version}=await request('review',{id})
  if(ticket!==sequence)return
  if(selected)describe('Selected payment',selected)
  describe('Listing · '+state,Object.fromEntries(Object.entries(product).filter(([k])=>!['metrics','location','visits'].includes(k))))
  if(proposal)describe('Requested changes',proposal)
  for(const pay of payments)describe('Payment · '+pay.status,{Amount:money(pay.amount),Reference:pay.reference,Created:pay.created+' UTC'})
  const action=(title,cmd,danger=false)=>{
   const button=node('button',title,danger?'danger':'primary')
   button.onclick=async()=>{
    if(!confirm(title+' for '+product.name+'?'))return
    button.disabled=true
    try{
     await request(cmd,{id,version})
     el('review').close();await load()
    }catch(e){el('problem').textContent=e.message;button.disabled=false}
   }
   el('actions').append(button)
  }
  if(state==='published'&&proposal){action('Apply changes','upgrade');action('Decline changes','decline',true)}
  if(state==='published')action('Hide listing','hide',true)
  if(state==='hidden'&&payments.some(p=>p.status==='paid'))action('Restore listing','unhide')
  if(state==='pending'&&payments.some(p=>p.status==='paid'))action('Retry paid publication','approve')
 }catch(e){el('problem').textContent=e.message}
}
el('close').onclick=()=>el('review').close()
el('login').onsubmit=e=>{e.preventDefault();key=el('key').value.trim();el('key').value='';reset();openTab('overview')}
el('filters').onsubmit=e=>{e.preventDefault();offset=0;load()}
el('filter').onchange=()=>{offset=0;load()}
el('refresh').onclick=load
el('prev').onclick=()=>{offset=Math.max(0,offset-15);load()}
el('next').onclick=()=>{offset+=15;load()}
el('all').onclick=()=>openTab('listings')
for(const name of ['overview','listings','payments'])el(name).onclick=()=>openTab(name)
})()

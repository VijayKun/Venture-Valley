import ipaddr from 'ipaddr.js'
import {Parser} from 'htmlparser2'

const fail=(code='unavailable')=>{throw Object.assign(Error('Public website metadata unavailable'),{code})}
export function publicPage(raw,base){
 if(typeof raw!=='string'||!raw.trim()||raw.length>1500)fail()
 const url=new URL(raw,base)
 const host=url.hostname
 if(url.protocol!=='https:'||url.port||url.username||url.password||
    host.length>253||!/^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(host)||
    /\.(local|internal|localhost|test|invalid|home|lan|arpa|onion|example|corp)$/i.test(host))fail()
 url.hash=''
 return url
}
async function publicDNS(host,signal){
 const records=await Promise.all(['A','AAAA'].map(async type=>{
  const res=await fetch('https://cloudflare-dns.com/dns-query?name='+host+'&type='+type,{
   signal,redirect:'manual',headers:{Accept:'application/dns-json'}})
  if(!res.ok)fail()
  const result=await res.json()
  if(result.Status!==0)fail()
  return (result.Answer||[]).filter(r=>r.type===1||r.type===28)
 }))
 const ips=records.flat()
 if(!ips.length||ips.some(r=>ipaddr.process(r.data).range()!=='unicast'))fail()
}
// Only send an anonymous HTTPS GET. Recheck every redirect and bound the
// decoded stream, including when the site uses compression or chunked transfer.
async function download(url,signal,hosts,image=false){
 for(let hop=0;hop<4;hop++){
  if(!hosts.has(url.hostname)){
   await publicDNS(url.hostname,signal)
   hosts.add(url.hostname)
  }
  const r=await fetch(url.href,{signal,redirect:'manual',headers:{
   Accept:image?'image/png,image/jpeg,image/webp,image/x-icon':'text/html',
   'User-Agent':'VentureValleyMetadata/1.0 (+https://rogor.fun)'
  }})
  const type=r.headers.get('content-type')?.split(';')[0].trim().toLowerCase()||''
  if(r.status!==200){
   await r.body?.cancel()
   if([401,403,429].includes(r.status))fail('restricted')
   if(r.status===404)fail('missing')
   if(![301,302,303,307,308].includes(r.status))fail()
   url=publicPage(r.headers.get('location'),url)
   continue
  }
  if(!r.body||(image?!/^image\/(png|jpeg|webp|x-icon|vnd.microsoft.icon)$/.test(type):type!=='text/html')){
   await r.body?.cancel()
   fail()
  }
  const limit=image?65536:131072,reader=r.body.getReader()
  const bytes=new Uint8Array(limit)
  let used=0
  try{
   while(used<limit){
    const {done,value}=await reader.read()
    if(done)break
    const take=Math.min(value.length,limit-used)
    bytes.set(value.subarray(0,take),used)
    used+=take
   }
  }finally{await reader.cancel()}
  if(image&&used===limit)fail()
  return {url,type,bytes:bytes.subarray(0,used)}
 }
 fail()
}
const topics=[
 ['Developer tools',/\b(api|sdk|developer[s]?|debugging|devops|code editor|github)\b/i],
 ['Design',/\b(design|photo editor|image editor|wireframe|illustration|prototyping|graphic|whiteboard|drawing)\b/i],
 ['Finance',/\b(financ\w*|payments?|invoic\w*|accounting|budget\w*)\b/i],
 ['Education',/\b(education|learn\w*|course[s]?|student[s]?|teaching)\b/i],
 ['Marketing',/\b(marketing|seo|campaigns?|newsletter[s]?|advertising)\b/i],
 ['AI',/\b(ai|llm|artificial intelligence|machine learning)\b/i],
 ['Entertainment',/\b(games?|movies?|music|entertainment)\b/i],
 ['Productivity',/\b(tasks?|notes?|workspace|planner|productivity|project management)\b/i]
]
const controlChars=new RegExp('['+String.fromCharCode(0)+'-'+String.fromCharCode(31)+String.fromCharCode(127)+'\\u202a-\\u202e\\u2066-\\u2069]','g')
export function extractPage(html,url){
 const meta=new Map()
 let title='',inside=false,icon='',score=0,ended=false
 const clean=(s,n)=>s.replace(controlChars,' ').replace(/\s+/g,' ').trim().slice(0,n)
 function asset(s){
  try{const u=publicPage(s,url);return u.href.length<=1500?u.href:''}catch{return ''}
 }
 new Parser({
  onopentag(tag,a){
   if(tag==='body')ended=true
   if(ended)return
   if(tag==='title')inside=true
   if(tag==='meta'&&a.content){
    const key=(a.property||a.name||'').toLowerCase()
    if(key&&!meta.has(key))meta.set(key,clean(a.content,1500))
   }
   if(tag==='link'&&a.href){
    const rel=(a.rel||'').toLowerCase().split(/\s+/)
    const rank=rel.includes('apple-touch-icon')?3:rel.includes('icon')?(/png|webp/i.test(a.type||a.href)?2:1):0
    if(rank>score&&asset(a.href)){icon=asset(a.href);score=rank}
   }
  },
  ontext(t){if(inside&&!ended&&title.length<512)title+=t},
  onclosetag(tag){if(tag==='title')inside=false;if(tag==='head')ended=true}
 }).end(html)
 const pick=(...keys)=>keys.map(k=>meta.get(k)).find(Boolean)||''
 const headline=pick('og:title','twitter:title')||clean(title,512)
 if(/^(just a moment|access denied|attention required|checking your browser|verify you are human|vercel security checkpoint)/i.test(headline))fail('restricted')
 const name=clean(pick('og:site_name','application-name')||headline.split(/\s+[|–—-]\s+|:\s+/)[0],40)
 const details=pick('og:description','description','twitter:description')
 const primary=pick('theme-color','msapplication-tilecolor')
 const category=topics.find(([,re])=>re.test([name,headline,details].join(' ')))?.[0]
 if(!name&&!details)fail('empty')
 const brief=details.slice(0,140)
 const sentence=brief.match(/^(.{35,}?[.!?])(?:\s|$)/)?.[1]
 const description=details.length<=140?details:sentence||brief.slice(0,139).replace(/\s+\S*$/,'').trimEnd()+'…'
 return {name,description,details,category,
  primary:/^#[0-9a-f]{6}$/i.test(primary)?primary:undefined,
  previewImage:asset(pick('og:image:secure_url','og:image','twitter:image','twitter:image:src')),
  favicon:icon||new URL('/favicon.ico',url).href}
}
export async function websiteMetadata(raw){
 const url=publicPage(raw)
 url.search=''
 const hosts=new Set()
 let result
 const signal=AbortSignal.timeout(7500)
 try{
  const page=await download(url,signal,hosts)
  result=extractPage(new TextDecoder().decode(page.bytes),page.url)
 }catch(e){
  if(signal.aborted)fail('timeout')
  if(!['restricted','empty'].includes(e.code))throw e
  // A domain suggestion is never presented as verified page metadata.
  const host=url.hostname.replace(/^www\./,'')
  const label=host.split('.')[0]
  if(label.startsWith('xn--'))throw e
  const name=label.replace(/-+/g,' ').replace(/\b[a-z]/g,ch=>ch.toUpperCase()).slice(0,40).trim()
  return {name,source:'domain',reason:e.code}
 }
 try{
  const icon=await download(publicPage(result.favicon),AbortSignal.timeout(2000),hosts,true)
  let str=''
  for(let i=0;i<icon.bytes.length;i+=4096)str+=String.fromCharCode(...icon.bytes.subarray(i,i+4096))
  if(str)result.iconPreview='data:'+icon.type+';base64,'+btoa(str)
 }catch{/* Missing icons must not block text import. */}
 return result
}

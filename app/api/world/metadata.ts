import {lookup} from 'node:dns/promises'
import * as http from 'node:http'
import * as https from 'node:https'
import ipaddr from 'ipaddr.js'
import {Parser} from 'htmlparser2'
import {Problem} from './store'
export function safeURL(raw:string){
 let u:URL
 try{u=new URL(raw)}catch{throw new Problem('Enter a valid public website.')}
 if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.port||!u.hostname.includes('.')||/([.]local|[.]internal|[.]localhost|[.]home|[.]lan|[.]arpa|[.]onion|[.])$/i.test(u.hostname)||ipaddr.isValid(u.hostname.replace(/[[\]]/g,'')))throw new Problem('Use a public HTTP or HTTPS domain with no embedded credentials.')
 return u
}
async function fetchPublic(url:URL,remaining=3):Promise<{url:URL,body:Buffer,kind:string}>{
 const addresses=await lookup(url.hostname,{all:true,verbatim:false})
 if(!addresses.length||addresses.some(r=>ipaddr.process(r.address).range()!=='unicast'))throw new Problem('Non-public host.')
 const {address,family}=addresses[0]
 return new Promise((resolve,reject)=>{
 const req=(url.protocol==='https:'?https:http).get(url,{agent:false,family,lookup:(_h,_o,cb)=>cb(null,address,family),signal:AbortSignal.timeout(4500),headers:{'User-Agent':'VentureValleyMetadata/1','Accept-Encoding':'identity'}},r=>{
 const status=r.statusCode||0
 if(status>=300&&status<400&&remaining&&r.headers.location){
 r.destroy()
 try{resolve(fetchPublic(safeURL(new URL(r.headers.location,url).href),remaining-1))}catch(e){reject(e)}return}
 if(status!==200){r.destroy();reject(new Problem('Website did not provide metadata.'));return}
 const chunks:Buffer[]=[];let bytes=0
 r.on('error',reject);r.on('data',b=>{
 bytes+=b.length
 if(bytes>512000){resolve({url,body:Buffer.concat(chunks),kind:r.headers['content-type']||''});r.destroy()}
 else chunks.push(b)
 });r.on('end',()=>resolve({url,body:Buffer.concat(chunks),kind:r.headers['content-type']||''}))
 });req.on('error',reject)
 })
}
export async function metadata(raw:string){
 const {url,body,kind}=await fetchPublic(safeURL(raw))
 if(!kind.includes('text/html'))throw new Problem("No HTML metadata.")
 let title='',description='',icon='/favicon.ico',image='',inTitle=false
 const parser=new Parser({onopentag(tag,a){
 if(tag==='title')inTitle=true
 if(tag==='link'&&a.rel?.split(' ').includes('icon')&&a.href)icon=a.href
 if(tag==='meta'&&a.content){
 const k=a.property||a.name
 if(k==='og:title'&&!title)title=a.content
 if(k==='description'||k==='og:description')description=a.content
 if(k==='og:image')image=a.content
 }},ontext(t){if(inTitle&&!title)title=t},onclosetag(tag){if(tag==='title')inTitle=false}})
 parser.end(body.toString())
 const absolute=(s:string)=>{try{return s?safeURL(new URL(s,url).href).href:''}catch{return ''}}
 let logo=''
 try{const r=await fetchPublic(safeURL(absolute(icon)),1);if(/^image\/(png|jpeg|webp)/.test(r.kind)&&r.body.length<180000)logo='data:'+r.kind.split(';')[0]+';base64,'+r.body.toString('base64')}catch{logo=""}
 return {name:title.trim().slice(0,40),description:description.trim().slice(0,140),details:description.slice(0,1500),previewImage:absolute(image),favicon:absolute(icon),logo}
}

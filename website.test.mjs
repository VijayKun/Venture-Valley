import assert from 'node:assert/strict'
import {publicPage,websiteMetadata} from './website.mjs'
for(const url of ['https://localhost/','https://127.0.0.1','https://[::1]','https://foo.internal','https://a:b@example.org','https://example.org:8000','file:///file','http://example.org'])assert.throws(()=>publicPage(url))
const original=globalThis.fetch
try{
 let blocked=false
 let privateAddress=false,redirect=false,requests=0
 globalThis.fetch=async(url,opts)=>{
  if(url.startsWith('https://cloudflare-dns.com/'))return Response.json({Status:0,Answer:[{type:1,data:privateAddress?'10.0.0.1':'1.1.1.1'}]})
  if(blocked)return new Response('Vercel Security Checkpoint',{status:429})
  requests++
  assert.equal(opts.redirect,'manual')
  if(redirect)return Response.redirect('https://127.0.0.1/')
  if(url==='https://example.org/logo.png')return new Response('image',{headers:{'Content-Type':'image/png'}})
  assert.equal(url,'https://example.org/')
  return new Response('<html><head><title>Test</title><meta property="og:site_name" content="Notes &amp; Co"><meta name="description" content="A design tool"><meta name="theme-color" content="#abcdef"><meta property="og:image" content="/cover.jpg"><link rel="icon" href="/logo.png"></head></html>',{headers:{'Content-Type':'text/html'}})
 }
 const data=await websiteMetadata('https://example.org/?discard=1#page')
 assert.equal(data.name,'Notes & Co')
 assert.equal(data.category,'Design')
 assert.equal(data.primary,'#abcdef')
 assert.equal(data.previewImage,'https://example.org/cover.jpg')
 assert.ok(data.iconPreview.startsWith('data:image/png'))
 assert.equal(requests,2)
 blocked=true
 assert.deepEqual(await websiteMetadata('https://outbid.lol/'),{source:'domain',reason:'restricted',name:'Outbid'})
 blocked=false
 redirect=true
 await assert.rejects(websiteMetadata('https://example.org'))
 assert.equal(requests,3)
 privateAddress=true
 await assert.rejects(websiteMetadata('https://example.org'))
 assert.equal(requests,3)
 console.log('Metadata, icon, category, redirect and public address tests passed')
}finally{globalThis.fetch=original}

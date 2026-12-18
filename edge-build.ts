import {createHash} from 'node:crypto'
import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
const base='.world-next'
fs.rmSync(base+'/app',{recursive:true,force:true})
fs.rmSync(base+'/out',{recursive:true,force:true})
fs.mkdirSync(base,{recursive:true})
fs.cpSync('app',base+'/app',{recursive:true,filter:p=>!p.endsWith('api')})
fs.cpSync('public',base+'/public',{recursive:true})
for(const name of ['postcss.config.mjs','package.json'])fs.copyFileSync(name,base+'/'+name)
fs.writeFileSync(base+'/next.config.mjs','export default {output:"export",devIndicators:false,experimental:{cpus:2}}')
fs.writeFileSync(base+'/tsconfig.json',JSON.stringify({...JSON.parse(fs.readFileSync('tsconfig.json','utf8')),include:['next-env.d.ts','.next/types/**/*.ts','**/*.ts','**/*.tsx']}))
// Static snapshots from pre-D1 builds must never enter the upload.
for(let d=0;d<5;d++){
 const generated=base+'/public/world/'+d+'-0.json'
 if(fs.existsSync(generated))fs.unlinkSync(generated)
}
const result=spawnSync(process.execPath,['node_modules/next/dist/bin/next','build',base],{stdio:'inherit',env:{...process.env,NEXT_TELEMETRY_DISABLED:'1'}})
if(result.status!==0)process.exit(1)
// Discover hashed bundles at export time so downloads overlap hydration on / only.
const manifest: Record<string, {files: string[]}> = JSON.parse(
 fs.readFileSync(base+'/.next/react-loadable-manifest.json','utf8')
)
const island = Object.entries(manifest).find(([key])=>key.endsWith(' -> ./island/Island'))?.[1]
const hints = island?.files.map(path =>
 '<link rel="preload" as="'+(path.endsWith('.css')?'style':'script')+'" href="/_next/'+path+'"/>'
).join('')
if(hints){
 const root=base+'/out/index.html'
 fs.writeFileSync(root,fs.readFileSync(root,'utf8').replace('</head>',hints+'</head>'))
}
const hashes=new Set<string>()
function collectHtml(dir:string):string[]{
 return fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>{
  const full=dir+'/'+entry.name
  return entry.isDirectory()?collectHtml(full):entry.name.endsWith('.html')?[full]:[]
 })
}
for(const file of collectHtml(base+'/out').sort()){
 let html=fs.readFileSync(file,'utf8')
 // The field guide uses native links and no client components. Keep structured
 // data but omit hydration, preloads and per-article script hashes on Cloudflare.
 if(html.includes('data-static-guide="true"')){
  html=html.replace(/<script\b(?![^>]*application\/ld\+json)[^>]*>[\s\S]*?<\/script>/gi,'')
   .replace(/<link\b[^>]*as="script"[^>]*>/gi,'')
  fs.writeFileSync(file,html)
  continue
 }
 for(const script of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi))if(script[1])hashes.add("'sha256-"+createHash('sha256').update(script[1]).digest('base64')+"'")
}
const policy="default-src 'self'; script-src 'self' https://static.cloudflareinsights.com/beacon.min.js/ https://static.cloudflareinsights.com/beacon.min.js 'wasm-unsafe-eval' "+[...hashes].join(' ')+"; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' blob: data:; worker-src 'self' blob:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
fs.writeFileSync(base+'/out/_headers',fs.readFileSync('edge-headers','utf8')+'\n  Content-Security-Policy: '+policy+'\n')


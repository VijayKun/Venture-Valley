import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import {demo,region,variant,modelKey,tier,site,chunkKey} from './app/data'
import {metricsFor} from './app/registry'
const base='.world-next'
fs.mkdirSync(base,{recursive:true})
fs.cpSync('app',base+'/app',{recursive:true,filter:p=>!p.endsWith('api')})
fs.cpSync('public',base+'/public',{recursive:true})
for(const name of ['postcss.config.mjs','package.json'])fs.copyFileSync(name,base+'/'+name)
fs.writeFileSync(base+'/next.config.mjs','export default {output:"export",devIndicators:false,experimental:{cpus:2}}')
fs.writeFileSync(base+'/tsconfig.json',JSON.stringify({...JSON.parse(fs.readFileSync('tsconfig.json','utf8')),include:['next-env.d.ts','.next/types/**/*.ts','**/*.ts','**/*.tsx']}))
fs.mkdirSync(base+'/public/world',{recursive:true})
for(let d=0;d<5;d++){
 const chunk=chunkKey(d,0)
 const products=demo.filter(p=>region(p)===d).map(p=>({...p,assigned:tier(p),variant:variant(p),modelId:modelKey(tier(p),variant(p)),plotId:chunk+':'+p.slot,location:site(d,p.slot),metrics:metricsFor(p,p.date+'T00:00:00Z')}))
 fs.writeFileSync(base+'/public/world/'+chunk+'.json',JSON.stringify({chunk,version:1,products}))
}
const result=spawnSync(process.execPath,['node_modules/next/dist/bin/next','build',base],{stdio:'inherit',env:{...process.env,NEXT_TELEMETRY_DISABLED:'1'}})
if(result.status!==0)process.exit(1)
fs.copyFileSync('edge-headers',base+'/out/_headers')

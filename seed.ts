import {demo} from './fixtures'
import fs from 'node:fs'
import {center,site,districts,limits,userLimits,styles,variant,tier,modelKey} from './app/data'
import {library} from './app/registry'
const sql:string[]=[]
function insert(table:string,fields:string,...values:unknown[]){
 const quote=(x:unknown)=>typeof x==='number'?x:"'"+(typeof x==='string'?x:JSON.stringify(x)).replaceAll("'","''")+"'"
 sql.push('INSERT INTO '+table+'('+fields+') VALUES('+values.map(quote).join(',')+') ON CONFLICT(id) DO NOTHING;')
}
districts.forEach((name,d)=>{
 const key=d+'-0',[x,z]=center(d,0)
 insert('districts','id,district_name,district_slug,description,tier_range,world_bounds,expansion_configuration',d,name,name.toLowerCase().replace(/[^a-z]+/g,'-'),name,[d*2,Math.min(8,d*2+1)],[x-34,z-34,x+34,z+34],{size:68,capacity:20,axis:d===4?'-z':d%2?'+x':'-x'})
 insert('world_chunks','id,district_id,seq,chunk_x,chunk_z,manifest_key',key,d,0,x,z,key+'.json')
 for(let i=0;i<20;i++){
 const p=site(d,i)
 insert('world_plots','id,district_id,chunk_id,slot,position_x,position_z,rotation,plot_width,plot_depth,supported_tier',key+':'+i,d,key,i,p.x,p.z,p.yaw,7.6,7.6,Math.min(8,2*d+1))
 }
})
styles.forEach((style,t)=>insert('building_tiers','id,tier_name,minimum_mrr,minimum_active_users,district_id,maximum_building_dimensions,display_order',t,style,limits[t],userLimits[t],Math.floor(t/2),[7.6,7.6],t))
for(const m of library)insert('building_templates','id,template_name,tier_id,architectural_style,asset_key,footprint_width,footprint_depth,building_height,configuration_json,version',m.id,m.template,m.t,m.label,m.asset,m.width,m.depth,m.height,{lod:m.lod,entrance:m.entrance,npc:m.npc,sign:m.sign},3)
fs.writeFileSync('migrations/0002_layout.sql',sql.join('\n')+'\n');sql.length=0
insert('users','id,role','demo','demo')
for(const p of demo){
 const id=p.id!,v=variant(p),t=tier(p)
 insert('founders','id,user_id,founder_name',id,'demo',p.founder)
 insert('products','id,founder_id,name,slug,website_url,canonical,short_description,category,status,launch_date,configuration_json',id,id,p.name,id,p.url,id,p.description,p.category,'demo',p.date,{variant:v})
 sql.push("INSERT INTO product_metrics(product_id,monthly_recurring_revenue,monthly_active_users,verification_status,verification_source) VALUES('"+id+"',"+p.mrr+","+p.users+",'Demo','sample') ON CONFLICT(product_id) DO NOTHING;")
 insert('product_buildings','id,product_id,plot_id,building_template_id,building_tier_id,appearance_seed,customization_json',id,id,p.chunk+':'+p.slot,modelKey(t,v),t,id,{variant:v})
 insert('founder_npcs','id,founder_id,product_id,building_id,character_template,dialogue_json,appearance_json',id,id,id,id,'scout',{},{})
}
sql.push("UPDATE world_state SET total=(SELECT count(*) FROM products WHERE status IN ('demo','published')) WHERE id=1;")
fs.writeFileSync('test-demos.sql',sql.join('\n')+'\n')

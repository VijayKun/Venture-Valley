import {plot,modelKey,Product,styles,variant,tier,limits} from './data'
export const templates=[
 ['Timber teahouse','Turret cottage','Stone cottage','Farmhouse','Workshop','Garden porch'],
 ['Minimal house','Townhouse','Japanese shop','Corner patisserie','Balcony house','Roof garden'],
 ['Clock loft','Brick works','Terraces','Warehouse','Courtyard','Tech HQ'],
 ['Curved glass','Steps','Twin wings','Corporate','Sky terraces','Offset tower'],
 ['Future HQ','Skybridge','Rotunda','Megatower','Crown','Campus']
]
export const facadeScale=1.24
export const assetVersion='?v=6'
export const library=styles.flatMap((label,t)=>[0,1,2,3,4,5].map(v=>{
 const id=modelKey(t,v),{w,h}=plot({assigned:t,variant:v,slot:v} as Product)
 const height=t<2?[5.4,6.6,6.4,6.2,5,5.4][v]:t<4?(t===2?4.4:6.4)+[1.12,2.1,.95,1.49,.92,1.52][v]:h+(t===8?6.4:t===7||t===6?4.2:2)
 return {id,template:templates[Math.floor(t/2)][v],label,t,v,asset:'/buildings/'+id+'.glb',width:w,height:Math.round(height*facadeScale*100)/100,depth:w,collision:[w,Math.round(height*facadeScale*100)/100,w],entrance:[0,0,w/2],npc:[1.52,0,w/2+1.13],sign:[0,facadeScale*(t>=4?4.25:t===3?5.68:3.22),w/2+.47],slots:['roof','wall','glass','trim'],lod:['near','far']}
}))
export const assetFor=(p:Partial<Product>)=>library[tier(p)*6+variant(p)]
export type MetricName='mrr'|'users'|'registered'|'visitors'|'growth'
export type Metric={value:number|null,status:'Self-reported'|'Verified'|'Estimated'|'Undisclosed'|'Demo',source:string,period:string,synced:string,currency?:string}
export const metricKeys:MetricName[]=['mrr','users','registered','visitors','growth']
export const metricsFor=(p:Partial<Product>,now=new Date().toISOString())=>Object.fromEntries(metricKeys.map(key=>[key,{value:p[key]??null,status:p[key]==null?'Undisclosed':p.status==='Demo'?'Demo':'Self-reported',source:p.status==='Demo'?'sample':'manual',period:key==='registered'?'as of '+now.slice(0,10):now.slice(0,7),synced:now,...key==='mrr'?{currency:'USD'}:{}}])) as Record<MetricName,Metric>
export const manualTierCap=1
export function classify(metrics:Record<MetricName,Metric>,usd=limits){
 const rank=(m:Metric,steps:number[])=>m.value==null||m.status==='Estimated'||m.status==='Undisclosed'?-1:steps.reduce((t,v,i)=>m.value!>=v?i:t,-1)
 const revenue=rank(metrics.mrr,usd)
 const trusted=metrics.mrr.status==='Verified'||metrics.mrr.status==='Demo'
 const eligible=Math.max(0,trusted?revenue:Math.min(revenue,manualTierCap))
 return {revenue,eligible,neutral:revenue<0}
}

import {plot,modelKey,Product,styles,variant,tier,limits,userLimits} from './data'
export const library=styles.flatMap((label,t)=>[0,1,2].map(v=>{
 const id=modelKey(t,v),{w,h}=plot({assigned:t,variant:v,slot:v} as Product)
 const height=h+(t===8?13.5:t===7?7:3)
 return {id,label,t,v,asset:'/buildings/'+id+'.glb',width:w,height,depth:w,collision:[w,height,w],entrance:[0,0,w/2],npc:[1.52,0,w/2+1.13],sign:[0,t>=4?4.25:t===3?5.68:3.22,w/2+.47],slots:['roof','wall','glass','trim'],lod:['near','far']}
}))
export const assetFor=(p:Partial<Product>)=>library[tier(p)*3+variant(p)]
export type MetricName='mrr'|'users'|'registered'|'visitors'|'growth'
export type Metric={value:number|null,status:'Self-reported'|'Verified'|'Estimated'|'Undisclosed'|'Demo',source:string,period:string,synced:string,currency?:string}
export const metricKeys:MetricName[]=['mrr','users','registered','visitors','growth']
export const metricsFor=(p:Partial<Product>,now=new Date().toISOString())=>Object.fromEntries(metricKeys.map(key=>[key,{value:p[key]??null,status:p[key]==null?'Undisclosed':p.status==='Demo'?'Demo':'Self-reported',source:p.status==='Demo'?'sample':'manual',period:key==='registered'?'as of '+now.slice(0,10):now.slice(0,7),synced:now,...key==='mrr'?{currency:'USD'}:{}}])) as Record<MetricName,Metric>
export function classify(metrics:Record<MetricName,Metric>,usd=limits,mau=userLimits){
 const rank=(m:Metric,steps:number[])=>m.value==null||m.status==='Estimated'||m.status==='Undisclosed'?-1:steps.reduce((t,v,i)=>m.value!>=v?i:t,-1)
 const revenue=rank(metrics.mrr,usd),active=rank(metrics.users,mau)
 return {revenue,active,eligible:Math.max(0,revenue,active),neutral:Math.max(revenue,active)<0}
}

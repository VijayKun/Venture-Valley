import type {Metric,MetricName} from '../../registry'
import type {DB} from './store'
// Adapters live on the server. Only opaque secret references may be stored.
export const capabilities={
 stripe:['mrr'],paddle:['mrr'],lemonSqueezy:['mrr'],
 googleAnalytics:['users','visitors'],plausible:['visitors'],similarweb:['visitors']
} as const
export type Provider=keyof typeof capabilities
export interface Connector{
 provider:Provider
 read(productId:string,credentialRef:string):Promise<Partial<Record<MetricName,Metric>>>
}
export function recurringUSD(rows:{active:boolean;kind:'subscription'|'one-time';price:number;months:number;usdRate:number}[]){
 return rows.filter(row=>row.active&&row.kind==='subscription').reduce((total,row)=>{
 if(!Number.isFinite(row.price)||row.price<0||!Number.isFinite(row.usdRate)||row.usdRate<=0||!Number.isInteger(row.months)||row.months<=0)throw Error('Invalid subscription')
 return total+row.price*row.usdRate/row.months
 },0)
}
export async function syncDue(db:DB,adapters:Partial<Record<Provider,Connector>>,apply:(id:string,metrics:Partial<Record<MetricName,Metric>>)=>Promise<void>){
 const {rows}=await db.query("select * from integrations where next_sync<=now() order by next_sync limit 25 for update skip locked")
 for(const row of rows){
 const provider=row.provider as Provider,adapter=adapters[provider]
 if(!adapter||adapter.provider!==provider)continue
 const metrics=await adapter.read(row.product_id,row.credential_ref)
 for(const [k,m] of Object.entries(metrics)){
 if(!(capabilities[provider] as readonly string[]).includes(k)||m.source!==provider||m.value==null||!Number.isFinite(m.value)||m.value<0||k==='mrr'&&m.currency!=='USD'||provider==='similarweb'&&m.status!=='Estimated')throw Error('Invalid observation')
 }
 await apply(row.product_id,metrics)
 await db.query("update integrations set next_sync=now()+interval '24 hours' where product_id=$1 and provider=$2",[row.product_id,provider])
 }
}

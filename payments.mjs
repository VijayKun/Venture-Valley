import { Webhook } from 'standardwebhooks'

export function mode(env,host){
 if(!env.DODO_API_KEY||!env.DODO_WEBHOOK_SECRET||!env.DODO_PRODUCT_ID)return 'off'
 if(env.DODO_MODE==='test'&&['localhost','127.0.0.1'].includes(host))return 'test'
 if(env.DODO_MODE==='live'&&['rogor.fun','www.rogor.fun'].includes(host))return 'live'
 return 'off'
}
const stmt=(db,sql,...args)=>db.prepare(sql).bind(...args)
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
const error=(message,status)=>reply({error:message},status)
async function provider(env,which,path,data){
 const res=await fetch('https://'+which+'.dodopayments.com'+path,{
 method:data?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(9000),
 headers:{'Content-Type':'application/json',Authorization:'Bearer '+env.DODO_API_KEY},
 body:data?JSON.stringify(data):undefined})
 if(!res.ok)throw Error('Provider unavailable')
 return res.json()
}
export async function checkout(env,url,id,owner){
 const which=mode(env,url.hostname),db=env.DB
 if(which==='off')return error('Checkout is not available yet. Your listing is saved.',503)
 const row=await stmt(db,"SELECT revision FROM listing WHERE id=? AND owner=? AND state='pending'",id,owner).first()
 if(!row)return error('Only the owner of an unpaid listing can check out.',403)
 const now=Math.floor(Date.now()/1000)
 await stmt(db,"UPDATE payments SET payment_status='failed',checkout_url=NULL WHERE product_id=? AND payment_status='pending' AND expires_at<?",id,now).run()
 const active=await stmt(db,"SELECT checkout_url FROM payments WHERE product_id=? AND payment_status IN ('pending','paid')",id).first()
 if(active)return active.checkout_url?reply({checkout:active.checkout_url}):error('Payment is processing. Do not pay again.',409)
 const key=crypto.randomUUID()
 const result=await provider(env,which,'/checkouts',{
 product_cart:[{product_id:env.DODO_PRODUCT_ID,quantity:1}],
 billing_currency:'USD',feature_flags:{allow_currency_selection:false,allow_discount_code:false},
 metadata:{valley_order:key},return_url:url.origin+'/?order='+id,cancel_url:url.origin+'/?cancelled='+id
 })
 const target=new URL(result.checkout_url)
 if(!result.session_id||target.protocol!=='https:'||!target.hostname.endsWith('.dodopayments.com'))throw Error('Invalid checkout response')
 // Only the winning insertion returns a checkout URL. Concurrent calls cannot create two payable links.
 await stmt(db,"INSERT INTO payments(id,product_id,user_id,provider_checkout_id,amount_minor_units,currency,payment_status,checkout_url,listing_revision,expires_at) VALUES(?,?,?,?,1900,'USD','pending',?,?,?)",key,id,owner,result.session_id,target.href,row.revision,now+86400).run()
 return reply({checkout:target.href})
}
export async function webhook(request,env,publish){
 const which=mode(env,new URL(request.url).hostname),db=env.DB
 if(which==='off'||request.method!=='POST')return error('Not found',404)
 if(Number(request.headers.get('content-length')||Infinity)>131072)return error('Invalid event size',413)
 const payload=await request.text(),eventId=request.headers.get('webhook-id')
 let event
 try{event=await new Webhook(env.DODO_WEBHOOK_SECRET).verify(payload,Object.fromEntries(request.headers))}
 catch{return error('Invalid signature',401)}
 const type=event.type,paymentId=event.data?.payment_id
 if(!['payment.succeeded','payment.failed','refund.succeeded'].includes(type))return reply({ignored:true})
 if(!eventId||typeof paymentId!=='string'||!/^pay_[a-z0-9_-]{1,125}$/i.test(paymentId))return error('Invalid event',400)
 const seen=await stmt(db,'SELECT processing_status FROM payment_webhook_events WHERE provider_event_id=?',eventId).first()
 if(seen?.processing_status==='processed')return reply({received:true})
 const pay=await provider(env,which,'/payments/'+paymentId)
 if(pay.payment_id!==paymentId||!pay.checkout_session_id)return error('Unmatched payment',409)
 const order=await stmt(db,'SELECT * FROM payments WHERE provider_checkout_id=?',pay.checkout_session_id).first()
 if(!order)return reply({ignored:true})
 if(pay.metadata?.valley_order!==order.id)return error('Order mismatch',409)
 const id=order.product_id
 const q=(sql,...args)=>stmt(db,sql,...args)
 const record=q("INSERT INTO payment_webhook_events(provider_event_id,event_type,processing_status) VALUES(?,?,'verified') ON CONFLICT(provider_event_id) DO NOTHING",eventId,type)
 const done=q("UPDATE payment_webhook_events SET processing_status='processed',processed_at=CURRENT_TIMESTAMP WHERE provider_event_id=?",eventId)
 if(type==='refund.succeeded'){
 if(!pay.refunds?.some(x=>x.status==='succeeded')||order.provider_payment_id!==paymentId)return error('Refund not confirmed',409)
 const listing=await q("SELECT chunk FROM visible WHERE id=?",id).first()
 const ops=[record,q("UPDATE payments SET payment_status='refunded',refunded_at=CURRENT_TIMESTAMP WHERE id=?",order.id)]
 if(listing)ops.push(q("UPDATE world_state SET total=total-1,revision=revision+1 WHERE id=1 AND EXISTS(SELECT 1 FROM products WHERE id=? AND status='published')",id),q("UPDATE products SET status='hidden' WHERE id=? AND status='published'",id),q('UPDATE world_chunks SET manifest_version=manifest_version+1 WHERE id=?',listing.chunk))
 await db.batch([...ops,done]);return reply({received:true})
 }
 if(type==='payment.failed'){
 if(['failed','cancelled'].includes(pay.status))await db.batch([record,q("UPDATE payments SET payment_status='failed',checkout_url=NULL WHERE id=? AND payment_status='pending'",order.id),done])
 return reply({received:true})
 }
 const item=pay.product_cart?.[0]
 if(pay.status!=='succeeded'||pay.currency!=='USD'||pay.total_amount!==1900||
 pay.product_cart?.length!==1||item.product_id!==env.DODO_PRODUCT_ID||item.quantity!==1||
 pay.refunds?.some(r=>r.status==='succeeded')||order.payment_status==='refunded')return error('Payment details do not match',409)
 if(order.payment_status==='pending'){
 await db.batch([record,
 q("INSERT INTO publication_guard VALUES(EXISTS(SELECT 1 FROM products WHERE id=? AND status='pending' AND revision=?))",id,order.listing_revision),
 q("UPDATE payments SET payment_status='paid',provider_payment_id=?,event_id=?,paid_at=CURRENT_TIMESTAMP,checkout_url=NULL WHERE id=? AND payment_status='pending'",paymentId,eventId,order.id)])
 }else if(order.payment_status!=='paid'||order.provider_payment_id!==paymentId)return error('Payment needs reconciliation',409)
 else await record.run()
 // A retry can resume between the payment transaction and the allocation transaction.
 const current=await q('SELECT status FROM products WHERE id=?',id).first()
 if(current.status==='pending')await publish(db,id)
 await done.run()
 return reply({received:true})
}

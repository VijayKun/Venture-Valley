import {useState} from 'react'
import {api} from './stream'
export function ListingAccess({saved}:{saved:boolean}){
 const [code,change]=useState(''),[message,report]=useState(''),[busy,lock]=useState(false)
 async function run(){
  if(busy)return
  lock(true)
  try{
   if(saved){
    const result=await api('backup',{})
    change(result.code)
    report('Store this code privately. It expires in 90 days.')
   }else{
    await api('restore',{code:code.trim()})
    location.reload()
   }
  }catch(e){report((e as Error).message)}finally{lock(false)}
 }
 return <details className="recovery"><summary>{saved?'Protect your listings':'Have a recovery code?'}</summary>
 <p>{saved?'This one-use code moves all your listings to a new browser. Creating a new code replaces the previous one. Never share it.':'Restoring signs out the previous browser and reloads this page. Unsaved edits and local images do not transfer.'}</p>
 {saved?code&&<code>{code}</code>:<input aria-label="Recovery code" type="password" autoComplete="off" value={code} onChange={e=>change(e.target.value)}/>}
 <div role="status">{message}</div>
 {saved&&code?<button type="button" onClick={()=>{change('');report('')}}>Hide code</button>:<button type="button" disabled={busy||(!saved&&!code)} onClick={run}>{saved?'Generate new code':'Restore listings'}</button>}
 </details>
}

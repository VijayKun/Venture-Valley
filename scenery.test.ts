import assert from 'node:assert/strict'
import {batch,townScenery} from './app/models'
import {Product,site} from './app/data'
for(let d=0;d<5;d++){
 const all=Array.from({length:20},(_,slot)=>({slot} as Product))
 const build=(products:Product[])=>{
  const a=batch()
  townScenery(a,d,products)
  return a.finish()
 }
 const empty=build([])
 assert.equal(empty.solids.length,d===4?5:3)
 assert.equal(build(all).group.children.length,0)
 for(const p of all){
  const {x,z}=site(d,p.slot)
  assert.ok(build([p]).solids.every(([u,v])=>Math.abs(u-x)>6||Math.abs(v-z)>6))
 }
}
console.log('Checked scenery clearance at all 100 initial product plots.')

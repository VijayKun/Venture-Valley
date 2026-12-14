import {strict as assert} from 'node:assert'
import {type Product,plot,doorstep,starts,region,district,bridges,streets} from './app/data'
import {town,type Solid} from './app/models'
const products=Array.from({length:100},(_,i)=>({
 id:String(i),assigned:Math.floor(i/20)*2,slot:i%20,chunk:Math.floor(i/20)+'-0'
} as Product))
const plots=products.map(plot)
const townWalls=town(products).solids
const solids:Solid[]=[...townWalls,...plots.map(({x,z,w,yaw}):Solid=>[x,z,w,w,10,yaw])]
function free(x:number,z:number,label:string){
 for(const [cx,cz,w,d,,a=0] of solids){
  const u=(x-cx)*Math.cos(a)-(z-cz)*Math.sin(a)
  const v=(x-cx)*Math.sin(a)+(z-cz)*Math.cos(a)
  assert.ok(Math.abs(u)>w/2+.35||Math.abs(v)>d/2+.35,label+' blocked at '+[cx,cz])
 }
}
for(const [i,p] of products.entries()){
 const {x,z,nx,nz,w}=plots[i],d=region(p)
 assert.equal(district(x,z),d)
 for(const road of streets)for(const [u,v] of road.points){
  const across=Math.abs((u-x)*nx+(v-z)*nz),along=Math.abs((u-x)*nz-(v-z)*nx)
  assert.ok(Math.max(across,along)>=(w+road.width)/2,'street overlaps plot '+i)
 }
 const ax=x+nx*(w/2+2.5),az=z+nz*(w/2+2.5)
 free(ax,az,'visitor at '+i)
 assert.equal(district(ax,az),d)
 const [fx,fz]=doorstep(p)
 free(fx,fz,'founder at '+i)
 for(const other of plots.slice(0,i)){
  const dx=other.x-x,dz=other.z-z
  // Separating axis test for oriented lot footprints.
  assert.ok([plots[i],other].some(a=>{
   const x1=Math.abs(dx*a.nx+dz*a.nz),z1=Math.abs(dx*a.nz-dz*a.nx)
   const b=a===other?plots[i]:other
   const reach=(a.w+b.w*(Math.abs(a.nx*b.nx+a.nz*b.nz)+Math.abs(a.nz*b.nx-a.nx*b.nz)))/2
   return Math.max(x1,z1)>reach
  }), 'overlap at '+i)
 }
}
const means=starts.map((_,d)=>plots.slice(20*d,20*d+20).reduce((sum,p)=>sum+Math.hypot(p.x,p.z),0)/20)
for(let d=1;d<5;d++)assert.ok(means[d]<means[d-1],means.join(','))
for(const x of bridges)for(let z=-4;z<=4;z++)free(x,z,'bridge')
for(const [d,[x,z]] of starts.entries()){
 free(x,z,'fast travel '+d)
 assert.equal(district(x,z),d)
}
console.log('100 plot footprints, visitor spawns, NPCs and district arrivals passed')

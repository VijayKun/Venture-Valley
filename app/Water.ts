import {bridges,edge} from './data'

// Depth is shared by movement, pose and the camera. Bridges and the island stay dry.
export function depth(x:number,z:number,westOpen:boolean){
 const clamp=(v:number)=>Math.max(0,Math.min(1,v))
 if(z>edge)return clamp((z-edge)*.86)
 if(Math.abs(x)>edge){
  if(!westOpen||x>0)return 0
  const u=clamp((-x-edge)/28)
  return clamp((2.8+9.2*u*u*(3-2*u)-Math.abs(z))*1.45)
 }
 const bank=Math.max(2.8-Math.abs(z),9.5*(1-Math.hypot(x/15.5,z/9.5)))
 const dry=Math.min(Math.hypot(x,z)-11.45,...bridges.map(u=>Math.abs(u-x)-2.64))
 return clamp(Math.min(bank,dry)*1.45)
}

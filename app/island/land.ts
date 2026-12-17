// World units are also the atlas coordinates. Positive Z is south.
export type Point=[number,number]
export const destinations=[
 {name:'Welcome Village',x:0,z:10.4,yaw:0,hint:'Fountain & flowering trees',color:'#bf6238'},
 {name:'Sunset Beach',x:0,z:94,yaw:Math.PI,hint:'Lighthouse & pier',color:'#a25d25'},
 {name:'Whispering Forest',x:-49,z:-8,yaw:Math.PI/2,hint:'Pond & hidden cabin',color:'#24745a'},
 {name:'Moonlight Hills',x:0,z:-76,yaw:Math.PI,hint:'Lookout & campfire',color:'#69609a'},
]
export const regionAt=(x:number,z:number)=>z>68?1:z< -42&&x<43?3:x< -31?2:0
export const trails:Point[][]=[
 [[0,10],[0,20],[-9,32],[-6,43],[8,54],[9,66],[0,78],[0,96]],
 [[-8,5],[-23,7],[-36,3],[-48,-8],[-72,-8],[-85,-17],[-83,-28],[-70,-37],[-46,-36],[-32,-50],[-20,-65],[0,-76]],
 [[0,-10],[0,-26],[9,-40],[4,-49],[-9,-58],[-10,-68],[0,-76],[19,-69],[32,-49],[48,-30],[48,4],[34,7],[17,6],[8,5]],
 [[-48,-8],[-40,12],[-56,28],[-59,43],[-43,59],[-18,68],[0,78],[25,73],[42,57],[47,32],[48,4]],
 [[-18,68],[-29,83],[-26,92]],[[0,-76],[10,-76],[15,-69]],[[0,20],[17,23],[34,15],[34,7]],[[48,4],[53,12]]
]
const smooth=(x:number)=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t)}
export function radius(a:number){
 return 110+7*Math.sin(3*a+.4)+5*Math.sin(7*a-1)+2*Math.sin(13*a)+6*Math.max(0,Math.cos(a))**4
}
export function outline(r=0):Point[]{
 return Array.from({length:180},(_,i)=>{const a=i*Math.PI/90,s=radius(a)+r;return [1.08*s*Math.cos(a),s*Math.sin(a)]})
}
export function shore(x:number,z:number){
 const dx=x/1.08
 return radius(Math.atan2(z,dx))-Math.hypot(dx,z)
}
export const pond=(x:number,z:number)=>Math.hypot((x+60)*.85,z+8)-8
export const lake=(x:number,z:number)=>Math.hypot((x-71)*.82,z-12+Math.sin((x-71)*.13)*2.3)-14
export const rise=(x:number,z:number)=>21*smooth((59-Math.hypot(x,(z+76)*1.09))/42)+5*smooth((29-Math.hypot(x+66,z+49))/26)
export function ground(x:number,z:number){
 const coast=shore(x,z),water=Math.min(pond(x,z),lake(x,z))
 return rise(x,z)*smooth(coast/15)-1.8*smooth(-Math.min(coast,water)/3)
}
export function deck(x:number,z:number){
 return (Math.abs(x)<1.8&&z>=92&&z<=119)||(Math.abs(z+8)<1.65&&x> -72&&x< -48)||(Math.abs(z-12)<1.55&&x>=51.5&&x<=62.5)
}
export function elevation(x:number,z:number){return deck(x,z) ? .16 :Math.max(0,ground(x,z))}
export function immersion(x:number,z:number){
 if(deck(x,z))return 0
 return smooth((-Math.min(shore(x,z),pond(x,z),lake(x,z))-.55)/1.7)
}

export const homes=[
 {x:-14,z:-12,yaw:.74,asset:'property-1-1',color:'#2e807d',name:'Teahouse'},
 {x:14,z:-12,yaw:-.74,asset:'property-1-2',color:'#bc5a43',name:'Library'},
 {x:-19,z:-1,yaw:1.22,asset:'property-1-4',color:'#507aa0',name:'Bakery'},
 {x:19,z:-1,yaw:-1.22,asset:'property-1-1',color:'#bd713b',name:'Post office'},
 {x:-12,z:20,yaw:Math.PI*.75,asset:'property-1-2',color:'#497b73',name:'Cottage'},
 {x:13,z:16,yaw:-Math.PI*.75,asset:'property-1-4',color:'#ac5146',name:'Cottage'},
 {x:-81,z:-27,yaw:.11,asset:'property-1-4',color:'#75372a',name:'Hideaway'}
]
export const paths=trails.flatMap(points=>points.slice(1).map(([x,z],i)=>{
 const [a,b]=points[i],dx=x-a,dz=z-b
 return {a,b,dx,dz,r:1/(dx*dx+dz*dz)}
}))
export function pathDistance(x:number,z:number){
 let best=1e6
 for(const {a,b,dx,dz,r} of paths){
  const u=x-a,v=z-b,t=Math.max(0,Math.min(1,(u*dx+v*dz)*r))
  best=Math.min(best,(u-dx*t)**2+(v-dz*t)**2)
 }
 return Math.sqrt(best)
}

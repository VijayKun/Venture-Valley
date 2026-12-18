import { create } from "zustand";
export const districts = [
  "Founder's Village",
  "Indie Outskirts",
  "Startup Town",
  "SaaS City","Unicorn District",
];
export const categories = [
  "Productivity",
  "Design",
  "Developer tools",
  "AI",
  "Marketing",
  "Finance",
  "Education",
  "Entertainment",
];
export const limits = [0, 100, 500, 2000, 5000, 10000, 50000, 100000,1000000];
export const styles = [
  "Wooden hut",
  "Cottage",
  "House",
  "Villa",
  "Small office",
  "Commercial building",
  "High-rise",
  "Skyscraper","Mega tower",
];

export type Persona = {
  face?: string;
  photoConsent?: boolean;
  outfit?: string;
  skin?: string;
  hair?: string;
  cut?: string;
  shirt?: string;
  accessory?: string;
  pitch?: string;
  audience?: string;
  explanation?: string;
  faq?: { q: string; a: string }[];
};
export type Product = Persona & {favicon?:string;id?:string;chunk?:string;plotId?:string;modelId?:string;variant?:number;primary?:string;secondary?:string;details?:string;intro?:string;visitors?:number;registered?:number;growth?:number;assigned?:number;previewImage?:string;metrics?:Record<string,unknown>;location?:{x:number;z:number;nx:number;nz:number;yaw:number};
  name: string;
  founder: string;
  url: string;
  category: string;
  description: string;
  date: string;
  mrr?: number;
  users?: number;
  logo?: string;
  social?: string;
  status: "Editorial pick" | "Demo" | "Self-reported" | "Verified" | "Undisclosed";
  slot: number;
  visits: number;
};
export const userLimits = [...limits];
export const qualify = (p: Partial<Product>) =>
  limits.reduce(
    (t, l, i) =>
      (p.mrr ?? -1) >= l ? i : t,
    0,
  );
export const tier=(p:Partial<Product>)=>p.assigned??qualify(p); export const region = (p: Partial<Product>) => Math.floor(tier(p) / 2);

// Each lane has two junctions and five addresses with plots on both sides.
export const edge=102
type Point=[number,number]
const lanes:Point[][][]=[
 [
  [[0,61],[-14,65],[-32,79],[-51,83],[-70,72],[-89,78],[-99,89]],
  [[0,61],[15,62],[32,74],[52,82],[72,79],[88,63],[98,59]]
 ],[
  [[0,-54],[-14,-60],[-32,-66],[-49,-69],[-67,-60],[-85,-63],[-97,-76]],
  [[0,-54],[14,-59],[30,-60],[48,-56],[66,-63],[83,-76],[97,-79]]
 ],[
  [[-21,-17],[-42,-17],[-52,-20],[-67,-20],[-78,-16],[-90,-16],[-98,-21]],
  [[-22,19],[-42,20],[-54,17],[-66,16],[-78,20],[-90,23],[-100,21]]
 ],[
  [[21,-17],[39,-17],[51,-16],[63,-17],[75,-22],[87,-21],[97,-16]],
  [[22,19],[39,16],[49,18],[65,22],[75,21],[87,18],[97,16]]
 ],[
  [[-24,-43],[-23,-35],[-22,-25],[-21,-11],[-21,11],[-24,28],[-26,37]],
  [[25,-43],[24,-35],[22,-25],[21,-11],[21,11],[23,28],[24,38]]
 ]
]
export const bridges=[-60,-21,21,57]
// Sample a Catmull-Rom curve once for both the road mesh and the maps.
function curve(path:Point[]){
 const points:Point[]=[]
 for(let i=0;i<path.length-1;i++){
  const a=path[i-1]??path[i],b=path[i],c=path[i+1],e=path[i+2]??c
  for(let j=0;j<8;j++){
   const t=j/8
   const coord=(k:number)=>b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-e[k]+t*(3*(b[k]-c[k])+e[k]-a[k])))
   points.push([coord(0),coord(1)])
  }
 }
 return points.concat([path[path.length-1]])
}
const road=(path:Point[],width=3.5,d=-1)=>({points:curve(path),width,d})
export const streets=[
 road([[0,-102],[0,-54],[0,61],[0,102]],5),
 road([[-24,-43],[0,-47],[25,-43]],4),
 road([[-26,37],[0,48],[24,38]],4),
 road([[-97,-76],[-95,-52],[-85,-37],[-98,-21],[-100,21],[-92,44],[-99,68],[-99,89]]),
 road([[97,-79],[95,-55],[95,-40],[97,-16],[97,16],[98,39],[98,59]]),
 road([[-60,-21],[-60,-12],[-60,0],[-60,17]]),road([[57,-17],[57,0],[57,11],[57,21]]),
 road([[-102,-4.6],[102,-4.6]],3.4),road([[-102,4.6],[102,4.6]],3.4),
 ...lanes.flatMap((pair,d)=>pair.map(path=>road(path,d===4?5:4,d)))
]
const lots=lanes.map((pair,d)=>Array.from({length:20},(_,i)=>{
 const path=pair[Math.floor(i/10)],k=1+(d===4?[1,2,3,0,4][i%5]:i%5)
 const [x,z]=path[k],dx=path[k+1][0]-path[k-1][0],dz=path[k+1][1]-path[k-1][1]
 const scale=(i%10<5?-1:1)/Math.hypot(dx,dz),nx=dz*scale,nz=-dx*scale
 return {x:x-6.6*nx,z:z-6.6*nz,nx,nz,yaw:Math.atan2(nx,nz)}
}))
export const district=(x:number,z:number)=>{
 if(z< -edge)return 4
 if(Math.abs(x)>edge)return (x>0?1:0)+(z<0?2:0)
 let nearest=Infinity,id=4
 for(let d=0;d<5;d++)for(const p of lots[d]){
  const dist=(p.x-x)**2+(p.z-z)**2
  if(dist<nearest){nearest=dist;id=d}
 }
 return id
}
export const starts=lots.map((plots,d)=>{
 const target=plots[[4,2,4,4,5][d]]
 const [x,z]=d===4?lanes[4][0][3]:[target.x+target.nx*8,target.z+target.nz*8]
 return [x,z,Math.atan2(x-target.x,z-target.z)]
})
export const tierColors = [
  "#975231",
  "#de7234",
  "#88a132",
  "#21855e",
  "#b54964",
  "#8753c1",
  "#2683c9",
  "#283e86","#9d6020",
];
export const kind = (p: Product) =>
  p.status === "Undisclosed" ? "Neutral lodge" : styles[tier(p)];
export function center(d:number,n:number){
 if(!n)return [0,0]
 if(d===4)return [34,-edge+34-68*n]
 return [(d%2?1:-1)*(edge-34+n*68),d<2?34:-34]
}
export const chunkKey=(d:number,n:number)=>d+'-'+n
export function site(d:number,i:number,n=0){
 if(n){
  const [X,Z]=center(d,n),row=Math.floor(i/5),nx=row%2?-1:1
  const x=X+[-25,-9,9,25][row],z=Z+[-28,-18,-8,10,24][i%5]
  return {x,z,nx,nz:0,yaw:nx*Math.PI/2}
 }
 return lots[d][i]
}
export const colors = [
  "#ee6434",
  "#7651db",
  "#0a9578",
  "#297de7",
  "#d74472",
  "#cb880d",
];
export const marks = Array.from("✿◈✦◒♥✸▲◩✤✪⬢☀◆✜♫✥⚡✧◉❖⌘♦✱★");
export const mark = (p: Product) =>
  p.status === "Demo" ? marks[(region(p) * 6 + p.slot)%marks.length] : (p.name[0]||'V').toUpperCase();
export const variant=(p:Partial<Product>)=>p.variant??(/^demo-\d+$/.test(p.id||"")?Number(p.id!.slice(5))%6:Array.from(p.id||p.name||"").reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0)%6)
export const modelKey=(t:number,v:number)=>"property-"+(t+1)+"-"+(v+1)
export const plot = (p: Product) => {
  const d = region(p),
    i = p.slot % 6,
    r = Math.floor(p.slot / 6),
    s = i % 2 ? 1 : -1,
    t = tier(p);
  return {
    d,
    t,
    s,
    ...site(d,p.slot,Number(p.chunk?.split("-")[1]||0)),
    h: [3, 3.6, 4, 6, 9, 14, 18 + (variant(p)%3)*2, 30 + (variant(p)%3)*5,54+(variant(p)%3)*5][t],
    w: 5 + d * 0.6,
  };
};
export const useWorld = create(() => ({
  products: [] as Product[],featured: [] as Product[],staticMode:false,checkoutMode:"off",pendingMode:false,readOnly:false,owned:[] as string[],total:0,loaded:[] as string[],extent:[0,0,0,0,0],notice:"",
  swimming:false,ride:false,sit:false,seat:null as number[]|null,
  place:"",panel: "",
  near: -1,
  speaking: false,
  travelling: "",
  target: -1,
  cape: -1,
  zone: 5, // Welcome Plaza, before the first physics frame
  quality: "Auto",
  minutes: 0,
  night: false,
  sound: false,
  volume: 0.52,
  iso: false,
}));
export const set = useWorld.setState;
export const spawn=[0,10.4,0];export const control = { brake:false,intro:0,
  keys: new Set<string>(),
  joy: [0, 0],
  angle: 0,
  pitch: 0.32,
  zoom: 8.4,
  x: spawn[0], z:spawn[1],
  warp: null as number[] | null,
  view: null as { pos: [number, number, number]; look: [number, number, number]; hidePlayer?: boolean } | null,
  opening: -1,
};
export function visits(){
 try{const stored=JSON.parse(localStorage.getItem('valley-visits')||'{}')
 return Object.fromEntries(Object.entries(stored).filter(([k,v])=>/^(?:[a-f0-9-]{36}|pick-[a-z]+)$/.test(k)&&Number.isSafeInteger(v))) as Record<string,number>}catch{return {}}
}
export function save(products: Product[]) {
  localStorage.setItem("valley-visits",JSON.stringify({...visits(),...Object.fromEntries(products.filter(p=>p.visits).map(p=>[p.id,p.visits]))}));
  set({ products });
}
export function locate(i: number) {
  const { nx, nz, yaw, x, z, w } = plot(useWorld.getState().products[i]);
  control.intro=0;control.keys.clear();control.joy=[0,0];
  control.warp = [x + nx * (w / 2 + 2.5), z + nz * (w / 2 + 2.5), yaw];
  set({ target: i, panel: "" });
}
export function visit() {
  const { products, near, panel } = useWorld.getState();
  if ((panel && panel !== "Conversation") || near < 0 || control.opening >= 0)
    return;
  const p = products[near],
    a = window.open("about:blank", "_blank");
  if (!a) {
    alert("Allow pop-ups to enter this building.");
    return;
  }
  set({ panel: "", speaking: false });
  a.opener = null;
  control.opening = near;
  setTimeout(() => {
    a.location.replace(p.url);
  }, 320);
  setTimeout(() => (control.opening = -1), 1100);
  save(
    products.map((v, i) => (i === near ? { ...v, visits: v.visits + 1 } : v)),
  );
}

export function startTalk() {
  const state = useWorld.getState();
  if (state.panel || state.near < 0 || control.opening >= 0) return;
  control.keys.clear();
  control.joy = [0, 0];
  set({ panel: "Conversation" });
}
export function doorstep(p: Product) {
  const { x, z, w, nx, nz } = plot(p);
  return [
    x + nx * (w / 2 + 1.13) + nz * 1.52,
    z + nz * (w / 2 + 1.13) - nx * 1.52,
  ];
}

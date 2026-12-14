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

// The five original chunks share a single town. District IDs and slot IDs stay stable.
export const radius=[94,80,66,52,38]
export const edge=102
export const ringRoad=(d:number)=>radius[d]-6
export const district=(x:number,z:number)=>{
 if(z< -edge)return 4
 if(Math.abs(x)>edge)return (x>0?1:0)+(z<0?2:0)
 return Math.max(0,Math.min(4,Math.floor((101-Math.hypot(x,z))/14)))
}
// Arrive on the promenade facing the district landmark, clear of its entrance.
export const starts=radius.map((_,d)=>{
 const target=site(d,[4,2,4,4,5][d])
 const road=ringRoad(d),a=Math.atan2(target.x,-target.z)+(d>=3?16:9)/road
 const x=road*Math.sin(a),z=-road*Math.cos(a)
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
 // Alternate which avenues receive the first bookings. The north vista stays open.
 const order=[2,17,6,13,7,18,8,12,3,16,1,11,4,15,9,10,0,19,5,14]
 const k=(order[i]+5*d)%20
 const angle=(Math.floor(k/5)*90+[11,28,45,62,79][k%5])*Math.PI/180
 const nx=-Math.sin(angle),nz=Math.cos(angle)
 return {x:-nx*radius[d],z:-nz*radius[d],nx,nz,yaw:Math.atan2(nx,nz)}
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
  place:"",panel: "",
  near: -1,
  speaking: false,
  travelling: "",
  target: -1,
  zone: 5, // Welcome Plaza, before the first physics frame
  quality: "Auto",
  minutes: 0,
  night: false,
  sound: false,
  volume: 0.52,
  iso: false,
}));
export const set = useWorld.setState;
export const spawn=[0,10.4,0];export const control = { intro:0,
  keys: new Set<string>(),
  joy: [0, 0],
  angle: 0,
  pitch: 0.32,
  zoom: 8.4,
  x: spawn[0], z:spawn[1],
  warp: null as number[] | null,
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

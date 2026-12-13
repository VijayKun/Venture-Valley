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
  status: "Demo" | "Self-reported" | "Verified" | "Undisclosed";
  slot: number;
  visits: number;
};
export const userLimits = [...limits];
export const qualify = (p: Partial<Product>) =>
  limits.reduce(
    (t, l, i) =>
      (p.mrr ?? -1) >= l || (p.users ?? -1) >= userLimits[i] ? i : t,
    0,
  );
export const tier=(p:Partial<Product>)=>p.assigned??qualify(p); export const region = (p: Partial<Product>) => Math.floor(tier(p) / 2);

export const district = (x: number, z: number) =>
  z < -68 ? 4 : (x > 0 ? 1 : 0) + (z < 0 ? 2 : 0);
export const hubs = [
  [-28, 28],
  [28, 28],
  [-28, -28],
  [28, -28],[34,-102],
];
export const starts = [
  [-28, 45, 0],
  [28, 40, 0],
  [-28, -16, 0],
  [28, -16, 0],[34,-91,0],
];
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
// Local coordinates and outward door normals, independent of the road mesh.
const sites = [
  [
    [-8, 11, 1, 0],
    [8, 10, -1, 0],
    [-17, 1, 1, 0],
    [17, -4, -1, 0],
    [-8, -14, 0, 1],
    [9, -15, 0, 1],
  ],
  [
    [-16, 8, 1, 0],
    [9, 16, 0, -1],
    [-8, -16, 0, 1],
    [17, -7, -1, 0],
    [-6, 15, 0, -1],
    [6, -15, 0, 1],
  ],
  [
    [-15, 7, 1, 0],
    [14, -7, -1, 0],
    [-7, 15, 0, -1],
    [8, 15, 0, -1],
    [-7, -15, 0, 1],
    [7, -15, 0, 1],
  ],
  [
    [-17, -8, 1, 0],
    [17, 8, -1, 0],
    [-17, 8, 1, 0],
    [17, -8, -1, 0],
    [-7, -17, 0, 1],
    [7, -17, 0, 1],
  ],
];

export function center(d:number,n:number){
 if(d===4)return [34,-102-68*n]
 return [(d%2?1:-1)*(34+n*68),d<2?34:-34]
}
export const chunkKey=(d:number,n:number)=>d+"-"+n
export function site(d:number,i:number,n=0){
 if(d===4||n>0){
 const [X,Z]=center(d,n),row=Math.floor(i/5),nx=row%2?-1:1
 const x=X+[-25,-9,9,25][row],z=Z+[-28,-18,-8,10,24][i%5]
 return {x,z,nx,nz:0,yaw:nx*Math.PI/2}
 }
 if(i>=18){const [X,Z]=hubs[d],nx=-Math.sign(X);return {x:Math.sign(X)*62,z:Math.sign(Z)*(i===18?54:63),nx,nz:0,yaw:nx*Math.PI/2}}

  const [X, Z] = hubs[d],
    sx = Math.sign(X),
    sz = Math.sign(Z);
  const [a, b, nx, nz] =
    i < 6
      ? sites[d][i]
      : i < 12
        ? [sx * 34, (i - 8.5) * 8.4, -sx, 0]
        : [(i - 14.5) * 8.4, sz * 34, 0, -sz];
  return { x: X + a, z: Z + b, nx, nz, yaw: Math.atan2(nx, nz) };
}
export type Route = { pts: number[][]; width: number; d: number };
export function paths(d: number, products: Product[]) {
  const [X, Z] = hubs[d],
    sx = Math.sign(X),
    sz = Math.sign(Z),
    roads: Route[] = [];
  const add = (width: number, ...pairs: number[][]) =>
    roads.push({ d, width, pts: pairs.map(([a, b]) => [X + a, Z + b]) });
  if(d===4)return roads; if (!d) {
    add(
      4,
      [0, 20],
      [0, 12],
      [-1, 8],
      [-6, 5],
      [-10, 2],
      [-10, -4],
      [-6, -8],
      [0, -9],
      [5, -8],
      [10, -5],
      [10, 1],
      [6, 5],
      [1, 8],
      [0, 12],
    );
    add(4, [0, -9], [2, -14], [0, -20], [0, -28]);
    add(3.5, [10, 1], [16, 4], [22, 3], [28, 0]);
  } else if (d === 1) {
    add(
      4,
      [-10, 0],
      [-10, 7],
      [-5, 9],
      [8, 9],
      [11, 4],
      [11, -7],
      [6, -9],
      [-7, -9],
      [-10, -6],
      [-10, 0],
    );
    add(4, [-28, 0], [-20, -2], [-10, 0], [0, 1], [11, 0]);
    add(4, [0, 14], [0, 1], [0, -9], [-2, -18], [0, -23], [0, -28]);
  } else {
    const r = d === 2 ? 8 : 10,
      w = d === 2 ? 4 : 5;
    add(w, [-r, -r], [r, -r], [r, r], [-r, r], [-r, -r]);
    add(w, [0, 28], [0, r]);
    add(w, [0, r], [0, 5]);
    add(w, [-sx * 28, 0], [-sx * r, 0], [-sx * 5, 0]);
    if (d === 3) {add(4,[0,-10],[0,-30],[6,-38],[6,-40]);
      add(w, [0, -r], [0, -5]);
      add(w, [r, 0], [5, 0]);
    }
  }
  for (const p of products.filter((v) => region(v) === d&&(!v.chunk||v.chunk===chunkKey(d,0)))) {
    const { x, z, nx, nz, w } = plot(p),
      a = x - X,
      b = z - Z;
    let best = Infinity,
      end = [0, 0];
    for (const route of roads.filter((v) => v.width >= 3.5))
      for (let j = 1; j < route.pts.length; j++) {
        const [xx, zz] = route.pts[j - 1],
          dx = route.pts[j][0] - xx,
          dz = route.pts[j][1] - zz;
        const u = Math.max(
          0,
          Math.min(
            1,
            ((x + nx * 6 - xx) * dx + (z + nz * 6 - zz) * dz) /
              (dx * dx + dz * dz),
          ),
        );
        const ex = xx + u * dx,
          ez = zz + u * dz,
          dist = Math.hypot(ex - x - nx * 6, ez - z - nz * 6);
        if (dist < best) {
          best = dist;
          end = [ex - X, ez - Z];
        }
      }
    if (p.slot >= 6) {
      if (p.slot < 12||p.slot>=18)
        add(2.5, [a, b], [sx * 27, b], [sx * 27, 0], [sx * 10, 0]);
      else add(2.5, [a, b], [a, sz * 27], [0, sz * 27], [0, sz * 9]);
    } else add(2.3, [a + nx * w * 0.45, b + nz * w * 0.45], end);
  }

  const edge = sz * 6.6 - Z;
  add(
    3,
    [0, edge],
    [-sx * 10, edge],
    [-sx * 16, sz * 10.7 - Z],
    [-sx * 22, sz * 13 - Z],
    [-sx * 28, sz * 13 - Z],
  );
  return roads;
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
  p.status === "Demo" ? marks[(region(p) * 6 + p.slot)%marks.length] : p.name[0].toUpperCase();
export const variant=(p:Partial<Product>)=>p.variant??(Array.from(p.id||p.name||"").reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0)%3)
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
    ...(p.location??site(d, p.slot,Number(p.chunk?.split("-")[1]||0))),
    h: [3, 3.6, 4, 6, 9, 14, 18 + variant(p)*2, 30 + variant(p)*5,54+variant(p)*5][t],
    w: 5 + d * 0.6,
  };
};
const names =
  "Bloomly Pixelnest Sprig Quillio Honeybee Mintly Tutorly Loopdeck Flowkit Prismly Stackfox Musebox Reachly Coinleaf Studyfox Reelhub Daymark Vectra Dockwise OrbitIQ Signalbay Ledgerly Learnwell Playwave Lumino Arcadia Alpenglow Leafline Circuitry Skyfold".split(
    " ",
  );
export const demo: Product[] = names.map((name, i) => {
  const mrr = [
    48, 240, 75, 320, 180, 450, 660, 2300, 940, 3800, 1200, 4800, 5200, 13000,
    8300, 26000, 9050, 44000, 54000, 122000, 92000, 312000, 78000, 890000,1200000,1350000,2500000,3800000,4500000,6700000,
  ][i];
  return {
    name,id:"demo-"+i,chunk:chunkKey(Math.floor(i/6),0),
    mrr,
    users: Math.floor(mrr * 0.73),
    slot: i % 6,
    visits: 0,
    url: "https://example.com/?product=" + name,
    status: "Demo",
    category: categories[i % 8],
    date: new Date(Date.UTC(2026, 10, 30 - i * 9)).toISOString().slice(0, 10),
    founder:
      "Mia Leo Kai Arun Ana Noah Sara Eli June Finn".split(" ")[i % 10] +
      " " +
      "Park Roy Chen".split(" ")[i % 3],
    description: [
      "Plan your day with focused task lists.",
      "A shared canvas for design teams.",
      "Preview code changes in one click.",
      "Turn meeting notes into action items.",
      "Send newsletters your readers love.",
      "Track cash flow across accounts.",
      "Build skills with daily micro-lessons.",
      "Create and share short video loops.",
    ][i % 8],
  };
});
export const useWorld = create(() => ({
  products: [] as Product[],staticMode:false,readOnly:false,owned:[] as string[],total:0,loaded:[] as string[],extent:[0,0,0,0,0],notice:"",
  place:"",panel: "",
  near: -1,
  speaking: false,
  target: -1,
  zone: 0,
  quality: "Auto",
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
export function save(products: Product[]) {
  localStorage.setItem("valley-visits",JSON.stringify({...JSON.parse(localStorage.getItem("valley-visits")||"{}"),...Object.fromEntries(products.filter(p=>p.visits).map(p=>[p.id,p.visits]))}));
  set({ products });
}
export function locate(i: number) {
  const { nx, nz, yaw, x, z, w } = plot(useWorld.getState().products[i]);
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

import {canopy} from './Canopy'
import {finishSurface} from './Surfaces'
import {dusk} from './Lighting'
import * as T from "three";
import { Product, plot, colors, hubs, paths, site } from "./data";
export const wood = "#90512e",
  cream = "#fff1cc",
  trim = "#563937",
  glass = "#407798";
const geometries = [
  new T.BoxGeometry(),
  new T.DodecahedronGeometry(0.5),
  new T.CylinderGeometry(0.5, 0.5, 1, 9),
  new T.ConeGeometry(0.5, 1, 8),
  new T.IcosahedronGeometry(0.55),new T.ConeGeometry(.5,1,4,1,true),new T.IcosahedronGeometry(.5),
];
export type Solid = [number, number, number, number, number];
export function batch() {
  const group = new T.Group(),
    solids: Solid[] = [];
  const glow = geometries.map(() => [] as [T.Matrix4, T.Color][]);
  const data = geometries.map(() => [] as [T.Matrix4, T.Color][]);
  const origin = new T.Object3D(),
    obj = new T.Object3D();
  function at(x = 0, z = 0, a = 0) {
    origin.position.set(x, 0, z);
    origin.rotation.y = a;
    origin.updateMatrix();
  }
  function b(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    k = 0,
    rz = 0,
    ry = 0,
    rx = 0,
  ) {
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    obj.rotation.set(rx, ry, rz);
    obj.updateMatrix();
    if(k===3&&h<.5)k=5;if(k===1&&h<.85)k=6;
    (c === "#ffcd66" || c === "#f7bd6a" || c === "#ffc43c" ? glow : data)[
      k
    ].push([origin.matrix.clone().multiply(obj.matrix), new T.Color(c)]);
  }
  function solid(x: number, z: number, w: number, d: number, h = 2) {
    solids.push([x, z, w, d, h]);
  }
  function finish(wind = false) {
    data.forEach((list, i) => {
      if (!list.length) return;
      const mesh = new T.InstancedMesh(
        geometries[i],
        new T.MeshStandardMaterial({ flatShading: true, roughness: 1 }),
        list.length,
      );
      list.forEach(([m, c], j) => {
        mesh.setMatrixAt(j, m);
        mesh.setColorAt(j, c);
      });
      if(i===0||i===2)finishSurface(mesh.material,'terrain')
      if (wind && i === 1) {
        const breeze = { value: 0 };
        mesh.material.onBeforeCompile = (shader) => {
          shader.uniforms.breeze = breeze;
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <clipping_planes_fragment>",
            "#include <clipping_planes_fragment>\n if(gl_FragCoord.w > 0.58) discard;",
          );
          shader.vertexShader =
            "uniform float breeze;\n" +
            shader.vertexShader.replace(
              "#include <begin_vertex>",
              `
 #include <begin_vertex>
 if(instanceMatrix[3].y>1.) transformed.x+=.023*sin(breeze+instanceMatrix[3].x+position.y);
 `,
            );
        };
        mesh.onBeforeRender = () => {
          breeze.value = performance.now() * 0.0016;
        };
      }
      if(i===1)canopy(mesh.material,wind)
      mesh.castShadow=i<5;mesh.receiveShadow=true;
      group.add(mesh);
    });
    glow.forEach((list, i) => {
      if (!list.length) return;
      const mesh = new T.InstancedMesh(
        geometries[i],
        new T.MeshStandardMaterial({emissive:0xffb256}),
        list.length,
      );
      list.forEach(([m, c], j) => {
        mesh.setMatrixAt(j, m);
        mesh.setColorAt(j, c);
      });
      mesh.onBeforeRender=()=>{mesh.material.emissiveIntensity=dusk.value*1.2}
      group.add(mesh);
    });
    return { group, solids };
  }
  return { at, b, solid, finish };
}
// Only the five original districts have temporary scenery. No new assets or per-frame work.
export function townScenery(a:ReturnType<typeof batch>, d:number, products:Product[]){
 const {at,b,solid}=a
 // The two skyline landmarks use vacant northern plots in the first Unicorn block.
 if(d===4)for(const slot of [5,10]){
  if(products.some(p=>p.slot===slot))continue
  const {x,z,yaw}=site(d,slot)
  const tall=slot===5, floors=tall?8:7, height=floors*2.32
  const frame=tall?'#446589':'#456f77',body=tall?'#9dbcd5':'#99cbc2'
  solid(x,z,6.2,6.2,height+2.5)
  at(x,z,yaw)
  b(0,height/2,0,6,height,6,body)
  b(0,.18,0,6.45,.36,6.45,frame)
  for(let side=0;side<4;side++){
   at(x,z,yaw+side*Math.PI/2)
   b(-2.88,height/2,3,.23,height,.21,frame)
   for(let level=0;level<floors;level++){
    const y=1.32+level*2.32
    if(level===0&&side===0){
     b(0,1.32,3.08,2.6,2.2,.15,frame)
     for(const sign of [-1,1])b(sign*.56,1.34,3.17,1.04,1.98,.07,glass)
     b(0,2.59,3.37,4,.19,1.17,cream)
     continue
    }
    for(let col=-1;col<=1;col++){
     const lit=(level*7+side*3+col*2+slot)%5<2
     b(col*1.75,y,3.04,1.37,1.48,.09,lit?'#f7bd6a':frame)
    }
   }
  }
  at(x,z,yaw)
  b(0,height,0,6.42,.36,6.42,cream)
  b(0,height+.92,0,4.5,1.54,4.5,frame)
  b(0,height+1.78,0,4.78,.21,4.78,body)
  if(tall){
   b(0,height+2.3,0,2.82,1,2.82,cream)
   b(0,height+3.91,0,.17,2.4,.17,frame)
   b(0,height+5.15,0,.29,.29,.29,'#ffcd66',1)
  }else for(const y of [4.7,9.3,13.94])b(0,y,0,6.34,.19,6.34,cream)
 }
 const slots=[[4,5,1],[2,5,3],[4,5,1],[4,5,0],[7,12,8]][d]
 slots.forEach((slot,i)=>{
  if(products.some(p=>p.slot===slot))return
  const {x,z,yaw}=site(d,slot)
  at(x,z,yaw)
  if(i===2){
   // Open plot frame and a raised green plus on a wooden stake.
   for(const side of [-1,1]){
    b(side*2,.09,0,.14,.14,4,wood)
    b(0,.09,side*2,3.86,.14,.14,wood)
   }
   b(0,.67,0,.18,1.34,.18,wood)
   b(0,1.55,0,1.52,1.24,.22,cream)
   b(0,1.55,0,1.34,1.06,.25,'#248069')
   b(0,1.55,0,.18,.74,.28,cream)
   b(0,1.55,0,.74,.18,.29,cream)
   solid(x,z,1.5,1.5,2)
   return
  }
  const accent=[['#b94d32','#457564'],['#298780','#cc723e'],['#365976','#bf6038'],['#446079','#34706a'],['#49516c','#336976']][d][i]
  const levels=[[1,1],[1,2],[2,1],[3,2],[4,3]][d][i],h=levels*2.65
  solid(x,z,5.2,5.2,h+1)
  b(0,.12,0,5.5,.22,5.5,'#ae9582')
  b(0,h/2+.12,0,5,h,5,i?'#ffdfaf':'#f9ecd1')
  b(0,1.21,2.53,1.03,2,.15,accent)
  b(0,1.54,2.62,.69,.85,.06,'#ffcd66')
  for(let floor=0;floor<levels;floor++){
   const y=1.46+floor*2.65
   b(0,y+1.15,0,5.26,.19,5.26,accent)
   for(const side of [-1,1]){
    b(side*1.55,y,2.54,1.39,1.43,.15,trim)
    b(side*1.55,y,2.63,1.2,1.23,.06,'#f7bd6a')
    b(side*1.55,y,2.68,.09,1.27,.05,trim)
    b(side*2.52,y,0,.13,1.23,3.7,accent)
    for(const j of [-1,0,1])b(side*2.6,y,j*1.18,.06,1,1,'#ffcd66')
    b(side*1.3,y,-2.53,1.55,1.12,.09,'#f7bd6a')
   }
  }
  if(d<3){
   for(let j=-4;j<=4;j++)b(j*.55,2.42,2.83,.55,.16,.93,j%2?cream:accent,0,0,0,.29)
   b(0,h+.29,0,5.6,.26,5.6,accent)
   b(0,h+1.2,0,7.85,1.76,7.85,accent,5,0,Math.PI/4)
   b(-1.57,h+1.17,-1,.57,2,.57,'#a56042')
   if(d===2&&!i){
    b(0,h+1.42,0,2,2.9,2,cream)
    b(0,h+3.62,0,3.8,1.6,3.8,accent,5,0,Math.PI/4)
    b(0,h+2,1.04,1.28,.14,1.28,trim,2,0,0,Math.PI/2)
    b(0,h+2,1.13,1.1,.08,1.1,'#ffcd66',2,0,0,Math.PI/2)
    b(0,h+2.19,1.2,.08,.42,.06,trim)
    b(.14,h+2,1.2,.34,.08,.06,trim)
   }
  }else{
   b(0,h+.59,0,3.8,.96,3.8,accent)
   b(0,h+1.13,0,4,.16,4,cream)
   b(0,2.46,2.82,2.5,.21,1.08,accent)
  }
 })
 at()
}

export function landscape(d: number, night: boolean, products: Product[], scenery=true) {
  const a = batch(),
    { b, solid } = a,
    [X, Z] = hubs[d],
    sx = Math.sign(X),
    sz = Math.sign(Z);
  let seed = 71 + d;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  if (!d) {
    b(0,-.32,0,136,.6,136,"#94c754");
    b(0, 0.036, 0, 136, 0.04, 7, "#58c8db");
    b(0, 0.042, 0, 36, 0.05, 22, "#42b6d4", 2);
    for(const side of [-1,1]){
 solid(side*21,0,9,7,2);solid(side*50,0,39,7,2)
 for(let i=-8;i<=8;i++){
 const start=Math.sqrt(121-i*i),end=17.6*Math.sqrt(1-i*i/115)
 if(end>start)solid(side*(start+end)/2,i,end-start,1,2)
 }
 }
    for (const x of [-28, 28]) {
      for (let j = -9; j <= 9; j++)
        b(x, 0.099, j * 0.46, 5, 0.12, 0.43, "#bb7440");
      for (const side of [-1, 1]) {
        solid(x + side * 2.42, 0, 0.2, 8, 1.1);
        b(x + side * 2.42, 1, 0, 0.19, 0.2, 8.7, wood);
        for (let j = -4; j <= 4; j += 2)
          b(x + side * 2.42, 0.65, j, 0.26, 1.35, 0.26, wood);
      }
    }
    // Preserve the original scatter seed after moving peaks to Coast.
    for (let i=0;i<10;i++) rand();
  }
  const segments: number[][] = [];
  const caps=new Set<string>()
  for (const { width, pts } of paths(d, products)) {
    const c =
      width < 3
        ? "#edcd95"
        : d === 0
          ? "#ecc489"
          : d === 1
            ? "#b4a695"
            : "#858d96";
    for (let i = 1; i < pts.length; i++) {
      const [x, z] = pts[i - 1],
        [u, v] = pts[i],
        dx = u - x,
        dz = v - z,
        len = Math.hypot(dx, dz),
        rot = Math.atan2(dx, dz);
      if (len < 0.01) continue;
      segments.push([x, z, dx, dz, width]);
      for (const rim of [true, false]) {
        const w = width + (rim ? (d ? 1.2 : 0.28) : 0),
          y = rim ? -0.009 : width < 3 ? 0.004 : 0.012;
        const col = rim ? (d ? "#dfd7c3" : "#d3b77c") : c;
        b(x + dx / 2, y, z + dz / 2, w, 0.04, len, col, 0, 0, rot);
        for (const [xx, zz] of [
          [x, z],
          [u, v],
        ])
          {const id=[xx,zz,w,y].join();if(!caps.has(id)){caps.add(id);b(xx,y,zz,w,.04,w,col,2)}}
      }
      if (d > 1 && width > 3)
        for (let k = 2; k < len - 1; k += 3)
          b(
            x + (dx * k) / len,
            0.04,
            z + (dz * k) / len,
            0.11,
            0.016,
            1.4,
            cream,
            0,
            0,
            rot,
          );
      if (!d)
        for (let k = 0; k < len * 6; k++) {
          const t = rand(),
            r = (rand() - 0.5) * width;
          b(
            x + t * dx + (r * dz) / len,
            0.036,
            z + t * dz - (r * dx) / len,
            0.05 + rand() * 0.14,
            0.014,
            0.09,
            k % 2 ? "#e2b476" : "#f7dc9e",
            2,
          );
        }
    }
  }
  function tree(x: number, z: number, h: number, c: string, pine = false) {
    solid(x, z, 0.66, 0.66, h);
    b(x, h * 0.24, z, 0.54, h * 0.5, 0.54, wood, 2);
    if (pine) {
      for (let i = 0; i < 3; i++)
        b(
          x,
          h * (0.46 + i * 0.18),
          z,
          h * (0.58 - 0.09 * i),
          h * 0.56,
          h * (0.58 - 0.09 * i),
          "#2c825d",
          3,
        );
    } else
      for (let i = 0; i < 4; i++)
        b(
          x + Math.sin(i * 2) * h * 0.18,
          h * (i === 0 ? 0.91 : 0.66),
          z + Math.cos(i * 2) * h * 0.15,
          h * 0.59,
          h * 0.52,
          h * 0.58,
          c,
          1,
        );
  }
  const sites = Array.from({ length: 20 }, (_, i) => site(d, i));
  function clear(x: number, z: number, r: number) {
    if (
      Math.abs(z) < 5 ||
      Math.hypot(x / 1.55, z) < 14 ||
      Math.hypot(x - X, z - Z) < (d ? 7 : 4)
    )
      return false;
    if (
      sites.some(
        (q) => Math.abs(q.x - x) < 4.5 + r && Math.abs(q.z - z) < 4.5 + r,
      )
    )
      return false;
    if (Math.abs(x - X) < 5.8 && Math.abs(z - Z) < 26) return false;
    return !segments.some(([u, v, dx, dz, w]) => {
      const t = Math.max(
        0,
        Math.min(1, ((x - u) * dx + (z - v) * dz) / (dx * dx + dz * dz)),
      );
      return Math.hypot(x - u - t * dx, z - v - t * dz) < w / 2 + r;
    });
  }
  for (let j = 0; j < 170; j++) {
    const x = sx * (2 + rand() * 63),
      z = sz * (3 + rand() * 62);
    if (clear(x, z, 1.55))
      tree(
        x,
        z,
        4 + rand() * 5,
        ["#ffadb5", "#77ad38", "#96c541", "#439456", "#f3a344"][j % 5],
        j % 4 === 1,
      );
  }
  for (let j = 0; j < 1700; j++) {
    const x = X + rand() * 46 - 23,
      z = Z + rand() * 46 - 23;
    if (!clear(x, z, 0.12)) continue;
    if (j % 14 === 0) b(x, 0.36, z, 1.5, 1.15, 1.26, "#72a831", 1);
    else {
      b(x, 0.16, z, 0.1, 0.37, 0.1, "#629c32", 3, rand() - 0.5);
      if (j % 3 === 0)
        b(
          x,
          0.36,
          z,
          0.23,
          0.22,
          0.23,
          ["#fffbe4", "#ffb229", "#ff776b", "#ffabc0"][j % 4],
          1,
        );
    }
  }
  if (!d) {
    tree(X, Z, 7.8, "#ffabbb");
    b(X, 0.16, Z, 5, 0.35, 5, "#cba473", 2);
    b(X, 0.35, Z, 4.6, 0.15, 4.6, "#82b942", 2);
    solid(X, Z, 4.5, 4.5, 0.48);
    for (let j = 0; j < 28; j++)
      b(
        X + Math.cos(j) * 1.97,
        0.61,
        Z + Math.sin(j) * 1.97,
        0.61,
        0.62,
        0.63,
        j % 2 ? "#fff1a5" : "#fa8056",
        1,
      );
    for (const side of [-1, 1]) {
      tree(X + side * 5.6, Z + 15.5, 6.4, side === 1 ? "#ffabb2" : "#92bd3d");
      for (let i = 0; i < 6; i++)
        b(X + side * (3 + i * 0.94), 0.53, Z + 14, 0.17, 1.08, 0.19, wood);
      for (const y of [0.32, 0.81])
        b(X + side * 5.35, y, Z + 14, 5, 0.16, 0.16, "#cf8a43");
      solid(X + side * 5.35, Z + 14, 5, 0.18, 1);
    }
  } else if (d === 1) {
    for (let i = -2; i <= 2; i++) tree(X + i * 2.1, Z - 5, 4.5, "#79b64b");
  } else {
    b(X, 0.001, Z, 15, 0.04, 15, "#dfcfae", 2);
    if (d === 2) {
      b(X, 0.36, Z, 6, 0.72, 6, cream, 2);
      b(X, 0.74, Z, 5.65, 0.08, 5.65, "#42bada", 2);
      b(X, 1.17, Z, 0.74, 1.52, 0.74, cream, 2);
      b(X, 1.85, Z, 2.6, 0.31, 2.6, cream, 2);
    } else {
      b(X, 0.42, Z, 6, 0.84, 6, "#39495a", 2);
      for (let j = 0; j < 3; j++)
        b(
          X + Math.sin(j * 2),
          3,
          Z + Math.cos(j * 2),
          1,
          6 + j,
          1,
          ["#e7a041", "#e3763d", "#ffd88d"][j],
          0,
          0.24,
          j,
        );
    }
    solid(X, Z, 5.6, 5.6, 2);
    for (const u of [-1, 1])
      for (const v of [-1, 1]) {
        const x = X + u * (d===3?3.85:5),
          z = Z + v * 5;
        b(x, 2, z, 0.14, 4, 0.14, trim, 2);
        b(x, 4, z, 0.61, 0.83, 0.61, night ? "#ffc43c" : cream);
        b(x, 4.59, z, 0.94, 0.4, 0.94, trim, 3);
        solid(x, z, 0.22, 0.22, 4);
      }
  }
  if(scenery)townScenery(a,d,products)
  return a.finish(true);
}

export function neighborhood(X:number,Z:number,d:number,night:boolean,initial?:Product[]){
 const a=batch(),{b,solid}=a
 b(X,-.16,Z,68,.28,68,d===4?'#82ae83':'#91c95a')
 const road=d<2?'#e8c18b':'#748894'
 for(const side of [-1,1]){
 const x=X+side*17
 b(x,-.011,Z,7,.04,68,'#e7d5b2')
 b(x,.014,Z,5,.04,68,road)
 for(let j=-32;j<34;j+=4)b(x,.04,Z+j,.12,.02,1.6,cream)
 for(const z of [-28,-18,-8,10,24]){
 b(x,-.001,Z+z,16,.04,2.4,'#efcb9d')
 for(const sign of [-1,1]){
 const u=x+sign*3.4
 b(u,1.8,Z+z+2,.15,3.6,.15,trim,2)
 b(u,3.7,Z+z+2,.55,.66,.55,night?'#ffc43c':cream)
 solid(u,Z+z+2,.22,.22,4)
 }
 }
 }
 b(X,.021,Z,68,.04,5,road)
 b(X,.014,Z,5,.04,68,road)
 for(const z of [-28,-21,-14,-7,7,14,21,28])for(const side of [-1,1]){
 const x=X+side*3.9
 b(x,1.5,Z+z,.36,3,.36,wood,2);b(x,3.8,Z+z,3.3,4,3.3,z>0?'#549969':'#a5c453',1);solid(x,Z+z,.4,.4,5)
 }
 if(initial)townScenery(a,d,initial)
 return a.finish(true)
}

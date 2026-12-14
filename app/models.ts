import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {canopy} from './Canopy'
import {finishSurface} from './Surfaces'
import {dusk} from './Lighting'
import * as T from "three";
import { Product, region, colors, edge, ringRoad, site } from "./data";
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
export type Solid = [number, number, number, number, number, number?];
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
  function solid(x: number, z: number, w: number, d: number, h = 2, yaw=0) {
    solids.push([x, z, w, d, h,yaw]);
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
  solid(x,z,6.2,6.2,height+2.5,yaw)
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
  solid(x,z,5.2,5.2,h+1,yaw)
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

// The starting districts share a continuous park, with one boulevard per MRR band.
export function town(products:Product[]){
 const a=batch(),{b,solid,at}=a
 b(0,-.32,0,edge*2,.6,edge*2,'#94c85f')
 const roads:T.BufferGeometry[]=[]
 const street=['#e6bc82','#e8cb99','#cfb89c','#90a1a6','#788c96']
 function band(inner:number,outer:number,y:number,color:string){
  const g=new T.RingGeometry(inner,outer,128).rotateX(-Math.PI/2).translate(0,y,0)
  const rgb=new T.Color(color),arr=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<arr.length;i+=3)rgb.toArray(arr,i)
  g.setAttribute('color',new T.BufferAttribute(arr,3))
  roads.push(g)
 }
 for(const side of [-1,1]){
  b(0,.012,side*56,5,.04,92,'#efd49e')
  for(const bank of [-1,1])b(side*56,.009,bank*4.57,92,.04,3.42,'#efd49e')
 }
 b(0,.046,0,edge*2,.04,5.6,'#52c4d5')
 b(0,.047,0,31,.055,19,'#45bed6',2)
 const occupied=new Set(products.filter(p=>!p.chunk||p.chunk.endsWith('-0')).map(p=>region(p)+':'+p.slot))
 for(let d=0;d<5;d++){
  const r=ringRoad(d),wide=d>2?2.15:1.94
  band(r-wide-.45,r+wide+.45,.037,'#fff0c9')
  band(r-wide,r+wide,.05,street[d])
  if(d>=3){
   for(const line of [-.09,.09])band(r+line-.037,r+line+.037,.058,'#f3cc7a')
  }
  for(const side of [-1,1]){
   const x=side*r
   for(let j=-7;j<=7;j++)b(x,.072,j*.45,5.3,.09,.423,j%2?'#b87649':'#ce8852')
   for(const dx of [-2.57,2.57]){
    b(x+dx,.88,0,.13,.14,6.7,trim)
    for(let j=-3;j<=3;j+=2)b(x+dx,.48,j,.2,.96,.2,wood)
    solid(x+dx,0,.2,6.3,1)
   }
   for(const z of [-1,1]){
    const u=side*(r-3.5)
    b(u,1.68,z*6.8,.13,3.36,.13,trim,2)
    b(u,3.59,z*6.8,.49,.69,.49,'#ffc43c')
    b(u,4,z*6.8,.75,.29,.75,trim,3)
    solid(u,z*6.8,.22,.22,4)
   }
  }
  for(let i=0;i<20;i++){
   const {x,z,yaw}=site(d,i)
   const busy=occupied.has(d+':'+i)||[[4,5,1],[2,5,3],[4,5,1],[4,5,0],[5,10,7,12,8]][d].includes(i)
   at(x,z,yaw)
   if(busy){
    b(0,.004,0,8.6,.04,8.3,d>=3?'#cbbda8':'#d8c38d')
    b(0,.03,3.9,3,.035,1.8,'#f6e1b7')
   }else{
    // Vacant parcels stay green until a listing takes the lot.
    const h=3.1+1.4*Math.sin(i*8+d)+d*.16
    b(0,h*.4,0,.42,h*.8,.42,wood,2)
    solid(x,z,.48,.48,h)
    const tint=['#7db94e','#ef9e92','#4d9d62','#f4b643','#75af41'][(i*3+d)%5]
    for(let j=0;j<3;j++)b(Math.sin(j*3.7)*.84,h+j*.44,Math.cos(j*3.7)*.83,3.6,3.52,3.5,tint,1)
    for(let k=-2;k<=2;k++){
     b(k*.73,.33,1.8,.95,.71,.92,'#649c44',1)
     b(k*.73,.72,1.84,.34,.29,.3,k%2?'#ffbf45':'#fff4bf',1)
    }
    if(i%3===0){
     b(0,.55,2.89,2.48,.16,.68,wood)
     b(0,.96,2.6,2.48,.63,.14,wood)
     for(const k of [-1,1])b(k,.28,2.89,.14,.56,.56,trim)
     solid(x+Math.sin(yaw)*2.89,z+Math.cos(yaw)*2.89,2.48,.68,1.18,yaw)
    }
   }
  }
  at()
  townScenery(a,d,products.filter(p=>p.chunk===d+'-0'))
 }
 // Formal tree avenues, with short hedges between intersections.
 for(const s of [-1,1])for(const side of [-1,1]){
  for(const r of [26,43,56,70,84,98]){
   const x=s*4.8,z=side*r
   b(x,1.44,z,.38,2.87,.38,wood,2)
   solid(x,z,.43,.43,4)
   for(let k=0;k<3;k++)b(x,2.75+k*.92,z,3.32-.59*k,2.76,3.32-.59*k,k===0?'#307257':k===1?'#418c60':'#73b453',3)
   b(x,.38,z,1.78,.72,1.78,'#b39067',2)
   b(x,.8,z,1.71,.27,1.71,'#6ba039',2)
  }
  for(let k=0;k<14;k++){
   const x=side*(49+(k*31)%50),z=s*(64+(k*13)%35)
   if(Math.hypot(x,z)<103)continue
   b(x,1.38,z,.49,2.76,.49,wood,2)
   b(x,4,z,4.8,5.5,4.8,k%3?'#63a741':'#f1ad59',1)
   solid(x,z,.48,.48,4)
  }
 }
 // Keep the canal passable at all five bridges and around the plaza island.
 for(const sign of [-1,1]){
  let from=10.7
  for(const to of [32,46,60,74,88,edge+2.65]){
   const end=to-2.65
   solid(sign*(from+end)/2,0,end-from,5.6,1)
   from=to+2.65
  }
  for(let i=-2;i<=2;i++){
   const z=i*1.6,start=Math.sqrt(119-z*z),end=15.2*Math.sqrt(1-z*z/90)
   solid(sign*(start+end)/2,z,end-start,1.6,1)
  }
 }
 // Gardens between the gate and the inner promenade.
 for(let i=0;i<16;i++){
  const t=i*Math.PI/8
  if(i%4===0)continue
  const x=21*Math.sin(t),z=21*Math.cos(t)
  b(x,.22,z,4.8,.42,4.8,'#c89569',2)
  b(x,.52,z,4.5,.26,4.5,'#69a946',2)
  solid(x,z,3.8,3.8,.86)
  for(let k=0;k<12;k++)b(x+1.77*Math.sin(k*.524),.89,z+1.77*Math.cos(k*.524),.64,.58,.64,k%2?'#f6b845':'#fff6dd',1)
  if(i%2===0){
   b(x,1.92,z,.52,3.28,.52,wood,2)
   for(let j=0;j<3;j++)b(x+Math.sin(j*2),4+j*.58,z+Math.cos(j*2),4.3,4.2,4.3,'#ffaeb0',1)
   solid(x,z,.68,.68,5)
  }else b(x,1.15,z,2.7,1.67,2.7,'#448960',1)
 }
 const result=a.finish(true)
 const mesh=new T.Mesh(mergeGeometries(roads),new T.MeshStandardMaterial({vertexColors:true}))
 roads.forEach(g=>g.dispose())
 mesh.receiveShadow=true
 result.group.add(mesh)
 return result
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

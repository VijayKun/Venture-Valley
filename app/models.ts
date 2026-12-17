import {tree,foliage} from './Grove'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {canopy} from './Canopy'
import {finishSurface} from './Surfaces'
import {dusk} from './Lighting'
import * as T from "three";
import { Product, region, colors, edge, streets, bridges, site } from "./data";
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
  new T.PlaneGeometry(),new T.CylinderGeometry(.25,.52,1,6,1,true),new T.PlaneGeometry(),
];
export type Solid = [number, number, number, number, number, number?];
export function batch() {
  const seats:number[][]=[],lamps:number[][]=[]
  const group = new T.Group(),
    solids: Solid[] = [];
  const glow = geometries.map(() => [] as [T.Matrix4, T.Color][]);
  const data = geometries.map(() => [] as [T.Matrix4, T.Color][]);
  const origin = new T.Object3D(),
    obj = new T.Object3D();
  function at(x = 0, z = 0, a = 0, vertical = 1) {
    origin.scale.y=vertical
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
    if(c==="#ffc43c"&&y>3&&h>.5)lamps.push([x,y,z])
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    obj.rotation.set(rx, ry, rz, k===8||k===7||k===9?'YXZ':'XYZ');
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
      if(i>=7)foliage(mesh,i)
      mesh.castShadow=i<5||i>=7;mesh.receiveShadow=true;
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
    return { group, solids, seats, lamps };
  }
  return { at, b, solid, finish, seats };
}
// Only the five original districts have temporary scenery. No new assets or per-frame work.
export function townScenery(a:ReturnType<typeof batch>, d:number, products:Product[]){
 const {at,b,solid}=a
 // The two skyline landmarks use vacant northern plots in the first Unicorn block.
 if(d===4)for(const slot of [5,10]){
  if(products.some(p=>p.slot===slot))continue
  const {x,z,yaw}=site(d,slot)
  const tall=slot===5, floors=tall?8:7, height=floors*3.74
  const frame=tall?'#446589':'#456f77',body=tall?'#9dbcd5':'#99cbc2'
  solid(x,z,6.2,6.2,height+2.5,yaw)
  at(x,z,yaw)
  b(0,height/2,0,6,height,6,body)
  b(0,.18,0,6.45,.36,6.45,frame)
  for(let side=0;side<4;side++){
   at(x,z,yaw+side*Math.PI/2)
   b(-2.88,height/2,3,.23,height,.21,frame)
   for(let level=0;level<floors;level++){
    const y=1.9+level*3.74
    b(0,y+1.67,3.08,6.18,.18,.26,cream)
    if(level===0&&side===0){
     b(0,1.68,3.08,2.6,3.05,.15,frame)
     for(const sign of [-1,1])b(sign*.56,1.66,3.17,1.04,2.82,.07,glass)
     b(0,3.34,3.37,4,.24,1.17,cream)
     continue
    }
    for(let col=-1;col<=1;col++){
     const lit=(level*7+side*3+col*2+slot)%5<2
     b(col*1.75,y,3.04,1.52,2.45,.11,trim)
     b(col*1.75,y+.49,3.21,1.46,.095,.09,cream)
     b(col*1.75,y-1.26,3.13,1.61,.14,.32,cream)
     b(col*1.75,y,3.117,1.32,2.23,.07,lit?'#f7bd6a':frame)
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
  }else for(const y of [7.48,14.96,22.44])b(0,y,0,6.34,.19,6.34,cream)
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
  at(x,z,yaw,1.38)
  solid(x,z,5.2,5.2,(h+2)*1.38,yaw)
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
  for(const s of [-1,1]){
   b(s*2.37,h/2,2.54,.18,h,.21,accent)
   b(s*1.55,.64,2.72,1.62,.17,.39,wood)
   b(s*1.55,.78,2.78,1.55,.25,.38,'#508353',1)
   for(let j=-2;j<=2;j++)b(s*1.55+j*.28,.95,2.85,.19,.18,.2,j%2?'#f6bb43':'#f48e85',1)
   for(let k=0;k<levels;k++){
    b(s*1.55,1.79+k*2.65,2.7,1.22,.065,.07,cream)
    b(s*2.64,1.46+k*2.65,0,.115,.07,3.55,cream)
   }
  }
  b(0,.09,2.78,1.7,.18,.69,cream)
  b(.34,1.1,2.66,.1,.11,.115,'#ffcd66',1)
  if(d<4){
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
// Vacant business lots become street frontage until a listing takes the space.
function cityBlock(a:ReturnType<typeof batch>,d:number,i:number){
 const {b,solid}=a,{x,z,yaw}=site(d,i)
 const steel='#34495a',stone='#efddbe',accent=['#127c80','#bd613f','#496f9c','#bc4951'][(i+d)%4]
 if(i%2===0){
  b(2.54,1.85,3.37,.13,3.7,.13,steel,2)
  b(2.54,3.7,3.58,.23,.18,.72,steel)
  b(2.54,3.52,3.82,.5,.18,.49,'#ffcd66')
  b(2.54,2.7,3.37,.91,1.28,.09,accent)
  b(2.54,2.78,3.43,.46,.46,.05,stone,0,.785)
  solid(x+2.54*Math.cos(yaw)+3.37*Math.sin(yaw),z-2.54*Math.sin(yaw)+3.37*Math.cos(yaw),.18,.18,3.7)
 }
 if(i%3===0){
  b(0,.28,-.53,4.85,.56,2.45,stone)
  b(0,.59,-.53,4.58,.14,2.18,'#547851')
  solid(x-.53*Math.sin(yaw),z-.53*Math.cos(yaw),4.85,2.45,.73,yaw)
  for(const s of [-1,1]){
   tree(b,s*1.52,-.55,3.55,1.12,s<0?'#659b62':'#81b557',s+i)
   b(s*1.09,.32,2.76,.13,.56,.55,steel)
  }
  for(const j of [-1,0,1]){
   b(0,.55,2.76+j*.21,2.7,.13,.18,wood)
   b(0,.99+j*.2,2.46,2.7,.16,.09,wood)
  }
  a.seats.push([x+Math.sin(yaw)*2.87,z+Math.cos(yaw)*2.87,yaw,.21])
  solid(x+Math.sin(yaw)*2.76,z+Math.cos(yaw)*2.76,2.7,.68,1.12,yaw)
  return
 }
 const floors=d-1+i%3,height=floors*3.7
 solid(x,z,5.9,5.5,height+1,yaw)
 b(0,height/2,0,5.9,height,5.5,['#ae6249','#ddbd99','#88a6af','#f1d7af'][(i*3+d)%4])
 b(0,1.7,0,6,3.4,5.58,steel)
 for(const s of [-1,1]){
  b(s*1.86,1.65,2.82,1.81,2.63,.08,'#f7bd6a')
  b(s*1.86,2.43,2.89,1.84,.095,.09,steel)
  b(s*1.86,1.63,2.89,.09,2.64,.09,steel)
  b(s*.37,1.4,2.82,.67,2.7,.09,'#6295aa')
  b(s*.12,1.24,2.93,.06,.64,.12,stone)
 }
 b(0,3.22,3.06,6.27,.28,1.17,accent)
 b(0,3.05,3.54,6.18,.065,.12,'#ffcd66')
 for(let side=0;side<4;side++){
  a.at(x,z,yaw+side*Math.PI/2)
  const r=side%2?2.95:2.75
  for(let j=1;j<floors;j++){
   const y=j*3.7+1.72
   b(0,y,r+.04,5.04,2.38,.13,steel)
   for(const k of [-1,0,1])b(k*1.6,y,r+.13,1.43,2.1,.07,(i+j+k+side)%5?'#618394':'#ffcd66')
   b(0,y+.5,r+.2,5.05,.09,.1,steel)
   b(0,y-1.27,r+.13,5.34,.14,.42,stone)
  }
 }
 a.at(x,z,yaw)
 b(0,height,0,6.22,.34,5.89,stone)
 b(-.8,height+.65,-.55,3.32,1.17,2.62,steel)
 b(-.8,height+1.27,-.55,3.56,.15,2.82,stone)
 for(const j of [-1,0,1])b(1.7,height+.42,j*.99,1.05,.68,.79,stone)
}
export function town(products:Product[]){
 const a=batch(),{b,solid,at}=a
 b(0,-.32,0,edge*2,.6,edge*2,'#94c85f')
 const roads:T.BufferGeometry[]=[]
 const street=['#e2b879','#e8cb99','#d8a887','#6a7786','#586879']
 // Shared, indexed strips follow the same samples as the atlas.
 function strip(points:number[][],width:number,y:number,color:string){
  const vertices:number[]=[],indices:number[]=[],rgb:number[]=[],tint=new T.Color(color)
  points.forEach(([x,z],i)=>{
   const prev=points[i-1]??points[i],next=points[i+1]??points[i]
   const dx=next[0]-prev[0],dz=next[1]-prev[1],r=width/(2*Math.hypot(dx,dz))
   for(const s of [r,-r]){
    vertices.push(x+s*dz,y,z-s*dx)
    rgb.push(tint.r,tint.g,tint.b)
   }
   const k=i*2
   if(i)indices.push(k-2,k-1,k,k,k-1,k+1)
  })
  const g=new T.BufferGeometry()
  g.setIndex(indices)
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.computeVertexNormals()
  roads.push(g)
 }
 streets.forEach(({points,width,d},i)=>{
  if(d>=3)strip(points,21,-.013+i*.00085,d===4?'#c3c7c6':'#d5c6ae')
  strip(points,width+.65,.008+i*.0012,'#fff0c9')
  strip(points,width,.035+i*.0012,street[d]??'#ebcd99')
  if(d>=3){
   strip(points,.11,.061,'#f8d886')
   for(const k of [12,28,36]){
    const [x,z]=points[k],angle=Math.atan2(points[k+1][0]-x,points[k+1][1]-z)
    at(x,z,angle)
    for(let j=-3;j<=3;j++)b(j*width/8,.065,0,width/13,.005,1.58,'#fff5df')
    at()
   }
  }
 })


 for(const x of bridges){
  for(let j=-7;j<=7;j++)b(x,.072,j*.45,5.3,.09,.423,j%2?'#b87649':'#ce8852')
  for(const dx of [-2.57,2.57]){
   for(const side of [-1,1])b(x+dx,.88,side*2.14,.13,.14,2.35,trim)
   for(let j=-3;j<=3;j+=2)b(x+dx,.48,j,.2,.96,.2,wood)
   for(const side of [-1,1])solid(x+dx,side*2.14,.2,2.35,1)
   for(const z of [-3,3]){
    b(x+dx,1.68,z,.13,3.36,.13,trim,2)
    b(x+dx,3.59,z,.49,.69,.49,'#ffc43c')
    b(x+dx,4,z,.75,.29,.75,trim,3)
   }
  }
 }
 // Lanterns along both banks and the road out of the plaza.
 for(const side of [-1,1])for(const r of [16,31,44,73,89]){
  const x=side*r,z=side*3.16
  b(x,1.68,z,.14,3.36,.14,trim,2)
  b(x,.35,z,.34,.7,.34,trim,2)
  b(x,3.58,z,.55,.66,.55,'#ffc43c')
  b(x,4,z,.85,.34,.85,trim,3)
  solid(x,z,.24,.24,4)
 }
 const occupied=new Set(products.filter(p=>!p.chunk||p.chunk.endsWith('-0')).map(p=>region(p)+':'+p.slot))
 for(let d=0;d<5;d++){
  for(let i=0;i<20;i++){
   const {x,z,yaw}=site(d,i)
   const busy=occupied.has(d+':'+i)||[[4,5,1],[2,5,3],[4,5,1],[4,5,0],[5,10,7,12,8]][d].includes(i)
   at(x,z,yaw)
   if(!busy&&d>=3){cityBlock(a,d,i);continue}
   if(busy){
    b(0,.004,0,8.6,.04,8.3,d>=3?'#cbbda8':'#d8c38d')
    b(0,.03,3.9,3,.035,1.8,'#f6e1b7')
   }else{
    // Vacant parcels stay green until a listing takes the lot.
    const h=3.1+1.4*Math.sin(i*8+d)+d*.16

    solid(x,z,.48,.48,h)
    const tint=['#7db94e','#ef9e92','#4d9d62','#f4b643','#75af41'][(i*3+d)%5]
    tree(b,0,0,Math.max(3.2,h+.72),2.16,tint==='#ef9e92'?'blossom':tint,i+d*17)
    for(let k=-2;k<=2;k++){
     b(k*.73,.33,1.8,.95,.71,.92,'#649c44',1)
     b(k*.73,.72,1.84,.34,.29,.3,k%2?'#ffbf45':'#fff4bf',1)
    }
    if(i%3===0){
     b(0,.55,2.89,2.48,.16,.68,wood)
     b(0,.96,2.6,2.48,.63,.14,wood)
     for(const k of [-1,1])b(k,.28,2.89,.14,.56,.56,trim)
     a.seats.push([x+Math.sin(yaw)*3,z+Math.cos(yaw)*3,yaw,.22])
     solid(x+Math.sin(yaw)*2.89,z+Math.cos(yaw)*2.89,2.48,.68,1.18,yaw)
    }
   }
  }
  at()
  townScenery(a,d,products.filter(p=>p.chunk===d+'-0'))
 }
 // Keep the central sightline open. Cluster trees in the meadows between lanes.
 const parcels=Array.from({length:100},(_,i)=>site(Math.floor(i/20),i%20))
 for(let i=0;i<270;i++){
  const x=96*Math.sin(i*8.43),z=96*Math.cos(i*1.27)
  if(Math.abs(x)<9||Math.abs(z)<11||Math.hypot(x,z)<22)continue
  if(parcels.some(p=>(x-p.x)**2+(z-p.z)**2<64))continue
  if(streets.some(r=>r.points.some(([u,v])=>(x-u)**2+(z-v)**2<32)))continue
  const h=2.5+.7*Math.cos(i)
  if(z<0)b(x,h/2,z,.43,h,.43,wood,2)
  solid(x,z,.43,.43,4)
  if(z<0)for(let k=0;k<3;k++)b(x,h+k*.92,z,3.32-.59*k,2.76,3.32-.59*k,['#307257','#418c60','#73b453'][k],3)
  else tree(b,x,z,h+1.18,2.16,i%3?'#75af53':'blossom',i)
  for(let k=-1;k<=1;k++)b(x+k*.7,.28,z+1,.75,.64,.78,k?'#649c44':'#ffcf72',1)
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
 for(const side of [-1,1]){
  const x=X+side*5,z=Z+3.6
  b(x,.55,z,2.48,.16,.68,wood)
  b(x,.96,z+.3,2.48,.63,.14,wood)
  for(const k of [-1,1])b(x+k,.28,z,.14,.56,.56,trim)
  solid(x,z,2.48,.68,1.18)
  a.seats.push([x,z-.11,Math.PI,.22])
 }
 b(X,.021,Z,68,.04,5,road)
 b(X,.014,Z,5,.04,68,road)
 for(const z of [-28,-21,-14,-7,7,14,21,28])for(const side of [-1,1]){
 const x=X+side*3.9
 tree(b,x,Z+z,3.9,1.7,z>0?'#549969':'#a5c453',z);solid(x,Z+z,.4,.4,5)
 }
 if(initial)townScenery(a,d,initial)
 return a.finish(true)
}

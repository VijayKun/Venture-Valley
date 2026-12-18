import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {look} from './founders'
import type {Product} from './data'

// Shared primitives, grouped by joint. Clothing and skin are instance colors.
const shapes=[
 new RoundedBoxGeometry(1,1,1,1,.15),
 new T.SphereGeometry(.5,12,8),
 new T.CylinderGeometry(.44,.5,1,14),
 new T.BoxGeometry(),
 new T.SphereGeometry(.5,8,5)
]
const cloth=new T.MeshStandardMaterial({roughness:.92,metalness:0})
cloth.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <color_vertex>',`
 #include <color_vertex>
 vColor.rgb *= mix(.80,1.08,clamp(position.y+.5,0.,1.));
 `)
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
 outgoingLight+=diffuseColor.rgb*vec3(.13,.095,.075);
 #include <opaque_fragment>
 `)
}
const cream='#fff0ca',ink='#302035',leather='#784039',gold='#ffc55e'
const shade=(hex:string,n:number)=>'#'+new T.Color(hex).multiplyScalar(n).getHexString()
type Piece=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,shape?:number,roll?:number,yaw?:number,tilt?:number)=>void
export function trailRig(p:Partial<Product>,hero=false,winter=false){
 const {skin,hair,shirt,cut,accessory,outfit}=look(p)
 const guide=p.id==='guide',cap=hero||accessory==='Cap'
 const trim=shade(shirt,.58),light=shade(shirt,1.28),hairLight=shade(hair,1.43)
 const root=new T.Group(),stamp=new T.Object3D()
 const flex:((angle:number)=>void)[]=[]
 function joint(parent:T.Group,x:number,y:number,z:number,draw:(piece:Piece)=>void,hinge=0){
  const lower:{mesh:T.InstancedMesh,index:number,base:T.Matrix4}[]=[]
  const group=new T.Group()
  const bins=shapes.map(()=>[] as [T.Matrix4,T.Color][])
  const piece:Piece=(x,y,z,w,h,d,color,shape=0,roll=0,yaw=0,tilt=0)=>{
   stamp.position.set(x,y,z);stamp.scale.set(w,h,d);stamp.rotation.set(tilt,yaw,roll)
   stamp.updateMatrix()
   bins[shape].push([stamp.matrix.clone(),new T.Color(color)])
  }
  draw(piece)
  bins.forEach((items,k)=>{
   if(!items.length)return
   const mesh=new T.InstancedMesh(shapes[k],cloth,items.length)
   items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
   if(hero&&hinge){
    mesh.frustumCulled=false
    items.forEach(([base],index)=>{
     if(base.elements[13]<hinge)lower.push({mesh,index,base})
    })
   }
   mesh.castShadow=hero||parent===root
   group.add(mesh)
  })
  // Bend the lower instances about their local pivot without new draws.
  if(hero&&hinge){
   let previous=0
   const bend=new T.Matrix4(),output=new T.Matrix4()
   flex.push(angle=>{
    if(angle===previous)return
    previous=angle
    bend.makeRotationX(angle)
    bend.setPosition(0,hinge*(1-Math.cos(angle)),-hinge*Math.sin(angle))
    for(const piece of lower){
     piece.mesh.setMatrixAt(piece.index,output.multiplyMatrices(bend,piece.base))
     piece.mesh.instanceMatrix.needsUpdate=true
    }
   })
  }
  group.position.set(x,y,z);parent.add(group)
  return group
 }
 const sides=[-1,1]
 const head=joint(root,0,1.46,0,b=>{
  b(0,0,0,.96,.91,.84,skin,1)
  b(0,.10,-.111,1.025,.935,.91,hair,1)
  b(0,.31,.055,.958,.505,.76,hair,1)
  for(const side of sides){
   b(.46*side,-.027,.013,.166,.21,.165,skin,1)
   b(.485*side,-.024,.076,.066,.105,.038,shade(skin,.65),1)
   b(.393*side,.114,.138,.16,.39,.29,hair,1,side*.13)
   if(!p.face){
    b(.24*side,-.111,.344,.128,.056,.039,'#ed876b',1,0,side*.51)
    b(.167*side,.125,.389,.119,.024,.029,hair,1,-side*.105,side*.27)
   }
   if(cut==='Bob'){
    b(side*.414,-.055,-.106,.257,.744,.613,hair,1,-side*.075)
    b(side*.423,-.314,.032,.225,.196,.375,hairLight,1)
   }
  }
  // Overlapping locks frame the face and leave a scalloped hairline at the back.
  for(let j=-3;j<=3;j++){
   const a=j*.425
   b(Math.sin(a)*.382,-.108+.025*Math.sin(j*4),-.107-.343*Math.cos(a),.29,.369,.241,j%2?hair:hairLight,1,-.12,a)
  }
  b(-.14,.269,.318,.59,.233,.244,hair,1,.32)
  b(.236,.243,.295,.34,.21,.22,hairLight,1,-.48)
  if(!winter&&cut==='Bun'){
   b(.035,.511,-.19,.49,.47,.49,hair,1)
   b(.035,.405,-.19,.465,.092,.47,guide?gold:shirt,1)
   b(.098,.618,-.155,.30,.203,.32,hairLight,1)
  }
  if(cut==='Curls')for(let j=0;j<11;j++)
   b(.36*Math.cos(j*.571),.31+.065*Math.cos(j*4),.315*Math.sin(j*.571),.345,.35,.317,j%3?hair:hairLight,1)
  if(guide&&!winter){
   for(let j=0;j<5;j++)b(.356+.084*Math.cos(j*1.257),.23+.084*Math.sin(j*1.257),.336,.13,.13,.064,cream,1)
   b(.356,.23,.38,.09,.09,.057,gold,1)
  }
  if(accessory==='Glasses'){
   for(const side of sides)for(const k of sides){
    b(side*.171,-.018+k*.103,.439,.262,.024,.032,ink,3)
    b(side*.171+k*.122,-.018,.439,.023,.205,.032,ink,3)
   }
   b(0,0,.444,.096,.025,.035,ink,3)
  }
  if(winter){
   const wool=hero?'#ba2038':'#156d65'
   b(0,.413,-.034,1.137,.796,1.108,wool,1)
   b(0,.295,-.03,1.18,.212,1.156,cream,2)
   for(let j=0;j<28;j++){
    const a=j*Math.PI/14
    b(.551*Math.sin(a),.296,.536*Math.cos(a)-.03,.096,.18,.088,cream,1)
    b(.538*Math.sin(a),.472,.527*Math.cos(a)-.03,.066,.066,.056,j%2?cream:gold,3,.785,a)
   }
   b(0,.855,-.046,.317,.293,.316,cream,1)
  }else if(cap){
   const red=hero?'#cf482a':shirt
   b(0,.385,-.04,1.145,.561,1.121,red,1)
   b(0,.274,-.028,1.069,.137,1.018,shade(red,.57),2)
   b(0,.218,.352,1.06,.098,.694,red,1)
   b(0,.654,-.04,.136,.088,.133,gold,1)
   if(hero){
    b(0,.247,-.022,1.075,.034,1.035,'#f3a645',2)
    b(0,.376,.517,.232,.205,.04,cream,1)
    for(const side of sides)b(side*.041,.38,.541,.052,.126,.02,shirt,3,side*-.64)
    for(const side of sides)b(side*.205,.382,-.551,.042,.042,.035,gold,1)
    b(0,.376,-.578,.308,.083,.029,leather,3)
    b(.054,.376,-.597,.067,.085,.018,gold,3)
   }
  }
 })
 const eyes=joint(head,0,-.024,0,b=>{
  for(const side of sides){
   b(side*.165,0,.39,.092,.146,.059,ink,1)
   b(side*.165-.013,.03,.418,.027,.032,.012,'#ffffff',1)
  }
 })
 const mouth=joint(head,0,-.145,.398,b=>{
  b(0,-.006,.001,.077,.026,.023,ink,4)
  for(const side of sides)b(side*.043,.006,0,.046,.02,.02,ink,4,side*.58)
 })
 mouth.visible=eyes.visible=!p.face
 const torso=joint(root,0,0,0,b=>{
  b(0,.79,0,.68,.656,.528,shirt,2)
  b(0,.50,0,.69,.095,.532,trim,2)
  b(0,.553,0,.68,.024,.532,light,2)
  b(0,1.094,0,.478,.14,.46,cream,2)
  if(winter){
   for(let i=0;i<4;i++){
    b(0,.584+.135*i,0,.769-i*.012,.233,.615,shirt,2)
    b(0,.584+.135*i,.308,.055,.055,.046,gold,1)
   }
   b(0,.501,0,.76,.089,.616,cream,2)
   b(0,1.04,0,.896,.222,.77,hero?'#bf263b':'#e28530',2)
   b(0,1.056,0,.905,.041,.785,cream,2)
   b(-.242,.883,-.34,.174,.437,.1,hero?'#bf263b':'#e28530',0,-.35)
   b(-.295,.731,-.34,.18,.046,.108,cream,0,-.35)
  }else if(outfit==='Hoodie'){
   b(0,.98,-.18,.732,.48,.49,trim,1)
   b(0,.677,.243,.397,.16,.055,light)
   for(const k of sides)b(k*.084,.935,.25,.025,.215,.024,cream,0,k*.115)
  }else{
   b(0,.8,.254,.045,.48,.023,trim)
   for(let i=0;i<3;i++)b(0,.655+i*.12,.276,.038,.038,.024,gold,1)
   if(outfit==='Jacket'||outfit==='Suit'){
    b(0,.932,.248,.182,.308,.029,cream)
    for(const k of sides)b(k*.112,.952,.257,.093,.335,.04,trim,0,-k*.4)
    if(outfit==='Suit')b(0,.92,.278,.068,.264,.038,'#ae444c')
   }
  }
  if(hero||accessory==='Scarf'){
   const yarn=winter&&hero?'#bf263b':hero?'#ffc34b':'#f7943e'
   b(0,1.081,0,.715,.19,.60,yarn,1)
   b(.18,.918,.26,.155,.36,.074,yarn,0,.22)
   b(.214,.797,.30,.158,.038,.017,cream,0,.22)
  }
  if(accessory==='Backpack'){
   for(const k of sides)b(.215*k,.888,0,.078,.41,.525,leather)
   b(0,.786,-.315,.602,.517,.288,leather)
   b(0,.774,-.373,.551,.447,.223,'#c36b37')
   b(0,.854,-.476,.521,.176,.058,'#e79949')
   for(const k of sides){
    b(k*.167,.78,-.512,.061,.289,.03,leather)
    b(k*.167,.762,-.532,.075,.064,.023,gold)
   }
   b(0,.697,-.501,.11,.11,.024,cream,0,Math.PI/4)
   b(0,.697,-.52,.056,.056,.025,shirt,0,Math.PI/4)
   if(hero){
    b(0,1.013,-.384,.704,.161,.167,'#9ad4be',2,Math.PI/2)
    for(const k of sides)b(k*.171,1.013,-.384,.18,.058,.188,leather,2,Math.PI/2)
   }
  }
 })
 const legs=sides.map(side=>joint(root,side*.151,.51,0,b=>{
  if(hero){
   b(0,-.108,0,.245,.29,.272,'#334467',2)
   b(0,-.267,0,.245,.194,.272,'#334467',2)
  }else b(0,-.179,0,.245,.395,.272,'#334467',2)
  b(0,-.298,0,winter?.29:.25,winter?.105:.07,winter?.32:.28,cream,2)
  b(0,-.402,.042,.269,.19,.401,hero?leather:ink)
  b(0,-.477,.042,.281,.065,.414,'#523338')
  b(0,-.343,-.085,.258,.048,.135,hero?gold:shirt)
 },-.218))
 const [left,right]=sides.map(side=>joint(root,side*.351,1.014,0,b=>{
  if(hero){
   const w=winter?.292:.239
   b(0,-.074,0,w,.274,w+.02,shirt,2)
   b(0,-.242,0,w,.197,w+.02,shirt,2)
  }else b(0,-.14,0,.239,.399,.257,shirt,2)
  b(0,-.305,0,.245,.081,.257,trim,2)
  b(0,-.277,0,.246,.026,.26,hero?gold:light,2)
  if(winter){
   const mitten=hero?'#bc2239':'#e29232'
   if(!hero)b(0,-.15,0,.292,.409,.313,shirt,2)
   b(0,-.311,0,.305,.108,.32,cream,2)
   b(0,-.427,.012,.264,.276,.269,mitten,1)
   b(-side*.084,-.39,.102,.123,.154,.134,mitten,1)
   return
  }
  b(0,-.401,.008,.216,.221,.222,skin,1)
  b(-side*.056,-.387,.087,.093,.118,.086,skin,1)
 },-.182))
 function blink(t:number){
  const cycle=(t+32)%4.13
  eyes.scale.y=.1+.9*Math.min(1,Math.abs(cycle-2.58)/.075)
 }
 function dispose(){root.traverse(m=>{if(m instanceof T.InstancedMesh)m.dispose()})}
 return {root,torso,head,eyes,mouth,left,right,legs,flex,blink,dispose}
}

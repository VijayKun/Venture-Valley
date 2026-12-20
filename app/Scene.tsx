import {elevation,immersion,regionAt,capeAt} from './island/land'
import {swimmer} from './Swimmer'
import {depth} from './Water'
import {transport} from './TravelTools'
import {StreetLife} from './StreetLife'
import {pose} from './Emotes'
import {Coast} from './Coast'
import {walker,roomY,walkRoom} from './island/rooms'
import {motion,useMoment} from './island/moments'
import {winter} from './island/season'
import {locomotion, walkSpeed, sprintSpeed} from './island/locomotion'
import {trailRig} from './TrailRig'
import {assetFor,facadeScale} from './registry'
import {ValleyDetails} from './ValleyDetails'
import {Atmosphere,dusk} from './Lighting'
import {spawn} from "./data";import {places,Plaza,plazaGround} from "./Plaza";
import {Property} from "./Property";import {center} from "./data";import {neighborhood} from "./models";import Founder from "./Founder";
import { doorstep } from "./data";
import { memo,useEffect, useMemo, useRef } from "react";
import * as T from "three";
const UP = new T.Vector3(0, 1, 0),
  FLAT_SHADOW_ROT = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0));
import { Canvas, useFrame } from "@react-three/fiber";

import {
  Physics,
  RigidBody,
  CapsuleCollider,
  CuboidCollider,
  RapierRigidBody,
} from "@react-three/rapier";
import {
  control as c,
  useWorld,
  set,
  plot,
  Product,
  district,
  colors,
  mark,
  locate,
} from "./data";
import { town, Solid, batch } from "./models";
export function Badge({ p }: { p: Product }) {
  return p.logo ? (
    <img className="badge" src={p.logo} alt="" />
  ) : (
    <span className="badge" style={{ background: colors[p.slot % 6] }}>
      {mark(p)}
    </span>
  );
}
export function Sign({ p, w, s }: { p: Product; w: number; s: number }) {
  const map = useMemo(() => {
    const el = document.createElement("canvas");
    el.width = 512;
    el.height = 144;
    const ctx = el.getContext("2d")!;
    ctx.fillStyle = "#fff1c8";
    ctx.fillRect(0, 0, 512, 144);
    ctx.fillStyle = colors[p.slot % 6];
    ctx.beginPath();
    ctx.arc(70, 72, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    ctx.font = "bold 64px Georgia";
    ctx.fillText(mark(p), 70, 74);
    ctx.fillStyle = "#4a3127";
    ctx.font = "bold 78px Trebuchet MS, sans-serif";
    const fontSize=Math.floor(Math.min(78,78*350/ctx.measureText(p.name).width))
    ctx.font = "bold "+fontSize+"px Trebuchet MS, sans-serif";
    ctx.fillText(p.name, 309, 74, 354);
    const tex = new T.CanvasTexture(el);
    tex.colorSpace = T.SRGBColorSpace;
    if (p.logo) {
      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = "#fff1c8";
        ctx.fillRect(0, 0, 125, 144);
        ctx.save();ctx.beginPath();ctx.roundRect(16,18,108,108,23);ctx.clip();ctx.drawImage(img,16,18,108,108);ctx.restore();
        tex.needsUpdate = true;
      };
      img.src = p.logo;
    }
    return tex;
  }, [p.name, p.slot, p.logo, p.status]);
  useEffect(() => () => map.dispose(), [map]);
  const { t } = plot(p),
    size = t < 4 ? 3.08 : t < 6 ? 4.7 : 6.4;
  return (
    <group position={[0,assetFor(p).sign[1],w/2+.47]}>
      <mesh>
        <boxGeometry args={[size + 0.15, size * 0.281 + 0.15, 0.15]} />
        <meshStandardMaterial color="#59382c" />
      </mesh>
      <mesh position-z={0.08}>
        <planeGeometry args={[size, size * 0.281]} />
        <meshBasicMaterial map={map} />
      </mesh>
    </group>
  );
}
function House({ p, i }: { p: Product; i: number }) {
  const { x, z, s, w, h, nx, nz, yaw } = plot(p),

    target = useWorld((v) => v.target === i);
  const sign=useRef<T.Group>(null!)
  const pane=useRef<T.MeshStandardMaterial>(null!)
  const detail=useRef<T.Group>(null!)
  const door = useRef<T.Group>(null!);
  useFrame(({ camera }, dt) => {
    const distance=camera.position.distanceToSquared(detail.current.parent!.position)
    const limit=useWorld.getState().quality==='Low'?40:58
    detail.current.visible=distance<(limit+(detail.current.visible?5:0))**2
    if(!detail.current.visible)return
    sign.current.rotation.z=.025*Math.sin(performance.now()*.002+x)
    pane.current.emissiveIntensity=dusk.value*.86
    door.current.rotation.y = T.MathUtils.damp(
      door.current.rotation.y,
      c.opening === i ? -1.53 : 0,
      13,
      dt,
    );
  });
  return (
    <group position={[x, 0, z]} rotation-y={yaw}>
      <Property p={p}/>
      <group ref={detail}><group ref={sign}><Sign p={p} w={w} s={s} /></group>
      <group scale-y={facadeScale}><mesh position={[0, 1.15, w / 2 + 0.248]}>
        <planeGeometry args={[1.32, 2.24]} />
        <meshBasicMaterial color="#ffdf91" />
      </mesh>
      <group ref={door} position={[-0.65, 0, w / 2 + 0.26]}>
        <mesh position={[0.65, 1.12, 0]}>
          <boxGeometry args={[1.3, 2.22, 0.09]} />
          <meshStandardMaterial color={target ? "#ed932a" : "#994626"} />
        </mesh>
        <mesh position={[0.65, 1.59, 0.07]}>
          <boxGeometry args={[0.8, 0.68, 0.06]} />
          <meshStandardMaterial
            emissive="#ffb94f" emissiveIntensity={0} color="#84cddd" ref={pane}
          />
        </mesh>
        <mesh position={[1.12, 1, 0.11]}>
          <sphereGeometry args={[0.086,8,6]} />
          <meshStandardMaterial color="gold" />
        </mesh>
      </group></group></group>
    </group>
  );
}
export function Player({ walls,seats,island=false }: { walls: Solid[],seats:number[][],island?:boolean }) {
  const body = useRef<RapierRigidBody>(null!),
    scout = useMemo(()=>trailRig({hair:'#422534',skin:'#ffbf88',outfit:'Jacket',cut:'Crop',accessory:island?'None':'Backpack',shirt:'#177f80'},true,island&&winter),[island])
  const model=useMemo(()=>{
    const pivot=new T.Group()
    scout.root.rotation.set(0,Math.PI,0,'YXZ')
    pivot.add(scout.root)
    return pivot
  },[scout])
  useEffect(()=>()=>scout.dispose(),[scout])
  const gait=useMemo(()=>locomotion(scout),[scout])
  const gear=useMemo(()=>transport(scout),[scout])
  useEffect(()=>()=>gear.dispose(),[gear])
  const limbs=useMemo(()=>[...scout.legs,scout.right,scout.left],[scout])
  const boxes = useMemo(
    () =>
      walls
        .filter((v) => v[4] > 2)
        .map(
          ([x, z, w, d, h]) =>
            new T.Box3(
              new T.Vector3(x - w / 2 - 0.3, 0, z - d / 2 - 0.3),
              new T.Vector3(x + w / 2 + 0.3, h + 0.6 + (island?elevation(x,z):0), z + d / 2 + 0.3),
            ),
        ),
    [walls,island],
  );
  const q=useWorld(s=>s.quality)
 const mobile=useMemo(()=>window.matchMedia('(pointer:coarse)').matches,[])
 const shadowTime=useRef(-1),swim=useMemo(()=>swimmer(scout),[scout]),spray=useRef<T.InstancedMesh>(null!),wake=useRef<T.Mesh<T.RingGeometry,T.MeshBasicMaterial>>(null!)
 const size=q==='Low'||mobile?512:q==='High'?2048:1024
 const followPitch = 0.165, followRange = 5.25, focusHeight = 1.84
 const scratch=useMemo(()=>({dir:new T.Vector3(),ray:new T.Ray(),pt:new T.Vector3(),dest:new T.Vector3(),prev:new T.Vector3(),normal:new T.Vector3(0,1,0),rotation:new T.Quaternion(),zoom:c.zoom,pitch:c.pitch,range:c.zoom,mix:0,lastX:c.x,lastY:island?elevation(c.x,c.z):0,lastZ:c.z,}),[island])
 const points=useMemo(()=>useWorld.getState().products.map(p=>({...plot(p),foot:doorstep(p)})),[walls])
 const focus = useMemo(() => new T.Vector3(c.x, 1.55, c.z), []),
    phase = useRef(0),
    sun = useRef<T.DirectionalLight>(null!),
    shadow = useRef<T.Mesh>(null!);
useEffect(()=>{const sh=sun.current.shadow
 if(sh.map&&sh.map.width!==size){sh.map.dispose();sh.map=null;sh.needsUpdate=true}
 },[size])
   useFrame(({ camera, clock, size: screen }, delta) => {
    // Preserve horizontal breathing room on portrait displays.
    const portrait = 1 - T.MathUtils.smoothstep(screen.width / screen.height, .48, 1.05)
    const dt = Math.min(delta, 0.06),
      rb = body.current,
      state = useWorld.getState(),
      k = c.keys;
    if (!rb) return;
    const warped=!!c.warp
    if (c.warp) {
      const [x, z, a] = c.warp;
      rb.setTranslation({ x, y: 0.88, z }, true);
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
      if (state.iso) set({ iso: false });
      c.angle = a;
      c.pitch = followPitch;
      c.zoom = followRange;
      Object.assign(scratch,{lastX:x,lastY:island?elevation(x,z):0,lastZ:z,range:c.zoom+portrait*2.05,pitch:c.pitch,zoom:c.zoom+portrait*2.05,mix:0})
      focus.set(x, focusHeight + (island?elevation(x,z):0), z);
      model.rotation.y = a;
      c.warp = null;
    }
    const pos = rb.translation(),
      v = rb.linvel();
    if(pos.y< -6||!Number.isFinite(pos.x+pos.z)||Math.abs(pos.x)>680000||Math.abs(pos.z)>680000){if(island)c.warp=spawn.slice();else location.assign('/?spawn=1');return}
    if(state.loaded.length&&!c.warp&&walls.some(([x,z,w,d,h,a=0])=>h>1&&pos.y<1&&Math.abs((x-pos.x)*Math.cos(a)-(z-pos.z)*Math.sin(a))<w/2-.08&&Math.abs((z-pos.z)*Math.cos(a)+(x-pos.x)*Math.sin(a))<d/2-.08)){c.warp=spawn.slice();return}
    c.x = pos.x;
    c.z = pos.z;
    // Keep horizontal collision in a flat plane and project the rig onto the island.
    const lift=island?elevation(c.x,c.z):0
    const wet=island?immersion(c.x,c.z):depth(c.x,c.z,!state.extent[0]&&!state.extent[2])
    const swimming=wet>0
    const offshore=island||c.z>102
    if(swimming!==state.swimming)set({swimming})
    const down = (...keys: string[]) => Number(keys.some((key) => k.has(key)));
    let u = down("d", "arrowright") - down("a", "arrowleft") + c.joy[0],
      f = down("s", "arrowdown") - down("w", "arrowup") + c.joy[1];
    if(state.ride&&Math.hypot(...c.joy)>0){
     const strength=T.MathUtils.smoothstep(Math.hypot(u,f),.12,1)/Math.max(.001,Math.hypot(u,f))
     u*=strength;f*=strength
    }
    const gx = island ? (elevation(c.x + 0.35, c.z) - elevation(c.x - 0.35, c.z)) / 0.7 : 0,
      gz = island ? (elevation(c.x, c.z + 0.35) - elevation(c.x, c.z - 0.35)) / 0.7 : 0;
    const len = Math.hypot(u, f),
      baseSpeed = state.panel ? 0 : (swimming ? 3.35 : state.ride ? (k.has("shift")?15:12) : island ? (k.has("shift") ? sprintSpeed : walkSpeed) : k.has("shift") ? 9 : 4.8) / Math.max(len, 1);
    const ux = u * Math.cos(c.angle) + f * Math.sin(c.angle),
      uz = f * Math.cos(c.angle) - u * Math.sin(c.angle);
    const moveSlope = len && !swimming && !state.ride && island ? (ux * gx + uz * gz) / Math.max(len, 1) : 0;
    const climbScale = island && !swimming && !state.ride ? Math.max(0.62, 1 / Math.hypot(1, moveSlope * 0.72)) : 1;
    const speed = baseSpeed * climbScale;
    const dx = ux * speed,
      dz = uz * speed;
    const damp = (a: number, b: number) => T.MathUtils.damp(a, b, 14, dt);
    const cycling=state.ride&&!warped&&!swimming
    const braking=cycling&&(c.brake||k.has(" "))
    let turn=0,vx=damp(v.x,dx),vz=damp(v.z,dz)
    if(cycling&&!state.panel){
     // Steer into the requested direction, slowing on sharp turns.
     const error=len?Math.atan2(-dx,-dz)-model.rotation.y:0
     const angle=Math.atan2(Math.sin(error),Math.cos(error))
     const rate=dt*T.MathUtils.lerp(12,6.8,T.MathUtils.smoothstep(Math.hypot(v.x,v.z),1,12))
     const yaw=T.MathUtils.clamp(T.MathUtils.damp(0,angle,17,dt),-rate,rate)
     model.rotation.y+=yaw
     turn=yaw/Math.max(dt,.001)
     const target=braking?0:Math.hypot(dx,dz)*Math.max(0,Math.cos(angle-yaw))
     const current=Math.hypot(v.x,v.z)
     const pace=T.MathUtils.damp(current,target,braking?30:target>current?4.4:Math.abs(angle)>1.7?16:9,dt)
     vx=-Math.sin(model.rotation.y)*pace
     vz=-Math.cos(model.rotation.y)*pace
    }
    const launch=!cycling && !swimming && !state.sit && !state.panel && k.has(" ") && pos.y < 0.91 && Math.abs(v.y) < 0.2
    rb.setLinvel(
      {
        x: state.panel ? 0 : vx,
        z: state.panel ? 0 : vz,
        y: launch ? 6 : v.y,
      },
      true,
    );
    const jumping=launch||pos.y>.91||Math.abs(v.y)>.5
    const seat=swimming||warped||state.place||state.near>=0?null:seats.find(([x,z,yaw])=>{
     const dx=c.x-x,dz=c.z-z
     return dx*dx+dz*dz<4.84&&dx*Math.sin(yaw)+dz*Math.cos(yaw)>.28
    })??null
    const sitting=state.sit&&!!seat&&!len&&!jumping
    const riding=state.ride&&!warped&&!swimming
    if(seat!==state.seat||sitting!==state.sit||riding!==state.ride)set({seat,sit:sitting,ride:riding})
    if(!cycling)k.delete(" ");
    if (len && speed && !cycling) {
      let da = Math.atan2(-dx, -dz) - model.rotation.y;
      model.rotation.y += damp(0, Math.atan2(Math.sin(da), Math.cos(da)));
    }
    const dLift=island&&!warped?lift-scratch.lastY:0
    const indoors=island && state.panel==='Interact' && useMoment.getState().room>=0
    const step=indoors?walkRoom(u,f,dt):Math.hypot(c.x-scratch.lastX,dLift*.85,c.z-scratch.lastZ)
    if(indoors&&len>.01){
      const diff=Math.atan2(-u,-f)-model.rotation.y
      model.rotation.y+=damp(0,Math.atan2(Math.sin(diff),Math.cos(diff)))
    }
 scratch.lastX=c.x;scratch.lastY=lift;scratch.lastZ=c.z
 const onSwing=island&&state.panel==='Interact'&&useMoment.getState().id==='forest-swing'
 if(island){
  const sin=Math.sin(model.rotation.y),cos=Math.cos(model.rotation.y)
  scout.blink(clock.elapsedTime)
  gait(dt,clock.elapsedTime,step,model.rotation.y,v.y,launch,jumping,
   swimming||sitting||riding||onSwing,warped,-gx*sin-gz*cos,-gx*cos+gz*sin)
  const pitch=scout.head.rotation.x
  pose(scout,swimming||sitting||riding||warped||jumping||len>0||!!state.panel,c.angle,model.rotation.y)
  if(!scout.head.rotation.x)scout.head.rotation.x=pitch
  const paving=.115*(1-T.MathUtils.smoothstep(Math.hypot(c.x,c.z),11.1,11.8))
  model.position.set(c.x,lift+pos.y-.86+(swimming||sitting||onSwing?0:paving),c.z)
 }else{
    const run=swimming||riding||pos.y>1.08?0:Math.min(1,Math.hypot(v.x,v.z)*.16)
    const swing=.86*run
    phase.current+=Math.min(step,.62)*2.57;
    limbs.forEach(
      (l, i) =>
        (l.rotation.x =
          Math.sin(phase.current) * (i % 2 ? 1 : -1) * swing),
    );
    scout.blink(clock.elapsedTime)
    scout.head.rotation.y=.07*Math.sin(clock.elapsedTime*1.32)*(1-run)
    scout.head.rotation.z=.035*Math.sin(phase.current)*run
    scout.torso.rotation.z=.03*Math.sin(phase.current)*run
    scout.left.rotation.y=scout.right.rotation.y=0
    scout.left.rotation.z=-.12
    scout.right.rotation.z=.12
    pose(scout,swimming||sitting||riding||warped||jumping||len>0||!!state.panel,c.angle,model.rotation.y)
    model.position.set(
      c.x,
      lift + pos.y - 0.86 +  0.035 * Math.abs(Math.sin(phase.current)) * run,
      c.z,
    );
    model.scale.y = riding?1:1 + 0.014 * Math.sin(clock.elapsedTime * 3);
    }
    gear.update(model,warped?0:Math.min(step,1),warped?1:dt,onSwing?motion.seat:sitting?seat:null,riding,Math.hypot(v.x,v.z),turn,!!len&&!jumping&&!state.panel)
    swim(model,dt,wet,island?-.24:offshore?-.44:.071,Math.hypot(v.x,v.z),warped,wake.current,spray.current)
    gear.group.visible=gear.group.visible&&state.panel!=="Conversation"
    if(island){
      scratch.normal.set(-gx,1,-gz).normalize()
      const offset=Math.hypot(c.x,c.z)<11.6?.121:.075
      shadow.current.position.set(c.x+scratch.normal.x*offset,lift+scratch.normal.y*offset,c.z+scratch.normal.z*offset)
      shadow.current.quaternion.setFromUnitVectors(UP,scratch.normal).multiply(FLAT_SHADOW_ROT)
    }else{
      shadow.current.position.set(model.position.x, lift+(Math.hypot(c.x,c.z)<11.6?.121:.072), model.position.z)
      shadow.current.quaternion.copy(FLAT_SHADOW_ROT)
    }
    const grid=42/size
    const sx=Math.round(c.x/grid)*grid,sz=Math.round(c.z/grid)*grid
    const light=sun.current
    light.shadow.autoUpdate=false
    if(warped||light.target.position.x!==sx||light.target.position.z!==sz||clock.elapsedTime-shadowTime.current>(mobile ? .20 : .125)){
      light.shadow.needsUpdate=true
      shadowTime.current=clock.elapsedTime
    }
    sun.current.position.set(sx+17,24+lift,sz+12)
    sun.current.target.position.set(sx,lift,sz)
    sun.current.target.updateMatrixWorld();
    focus.lerp(
      scratch.dest.set(c.x, focusHeight + lift - wet*(offshore?1.19:.78) + (riding ? .32:0) + (pos.y - 0.86) * (island?.35:.45), c.z),
      1 - Math.exp(-12 * dt),
    );
    if(c.intro>0){
     if(len||state.panel||c.warp){c.intro=0;c.pitch=followPitch;c.zoom=followRange}
     else {c.intro=Math.max(0,c.intro-dt);const t=c.intro/2.55;c.pitch=followPitch+t*t*.18;c.zoom=followRange+t*t*3.15}
    }
    const {dir,ray,pt}=scratch
    scratch.prev.copy(camera.position);scratch.rotation.copy(camera.quaternion)
    scratch.zoom=T.MathUtils.damp(scratch.zoom,state.iso?22:c.zoom+(riding ? .54:0)+portrait*2.05*T.MathUtils.smoothstep(c.zoom,3,followRange),11,dt)
    const zoom=scratch.zoom
    const desiredPitch = state.iso
        ? 0.87
        : Math.max(
            c.pitch,
            T.MathUtils.lerp(
              -1.54,
              1.42,
              T.MathUtils.smoothstep(zoom, 15, 65),
            ),
          ),
      viewPitch=scratch.pitch=T.MathUtils.damp(scratch.pitch,desiredPitch,21,dt),
      // Stop lowering the orbit near ground level, but keep tilting the lens.
      pitch = Math.max(viewPitch, -Math.asin(Math.min(0.95, (swimming ? .43:1.45) / zoom))),
      a = c.angle;
    dir.set(
        Math.sin(a) * Math.cos(pitch),
        Math.sin(pitch),
        Math.cos(a) * Math.cos(pitch),
      );ray.set(focus,dir);let dist=zoom;
    if (dist < 55)
      for (const box of boxes)
        if (ray.intersectBox(box, pt))
          dist = Math.min(dist, pt.distanceTo(focus) - 0.18);
    scratch.range=Math.min(dist,T.MathUtils.damp(scratch.range,dist,9,dt))
    camera.position.copy(focus).addScaledVector(dir, Math.max(0.38,scratch.range));
    let aimPitch=viewPitch
    if(island){
      const floor=elevation(camera.position.x,camera.position.z)
      // A narrow gap behind the camera lets the uphill foreground hide the player's boots.
      const minY=floor+.36+Math.min(1.85,Math.max(0,floor-lift)*.62)
      if(camera.position.y<minY){
        camera.position.y=minY
        aimPitch=Math.max(viewPitch,Math.atan2(minY-focus.y,Math.max(.1,Math.hypot(camera.position.x-focus.x,camera.position.z-focus.z))))
      }
    }
    camera.rotation.set(-aimPitch, a, 0, "YXZ");
    const inConversation = state.panel === "Conversation" && state.near >= 0;
    model.visible = !inConversation;shadow.current.visible=!inConversation&&!swimming;
    if (inConversation) {
      const product = state.products[state.near];
      const [x, z] = doorstep(product),
        { yaw } = plot(product);
      const angle = yaw - 0.38,
        range = 3.25 + portrait * .55;
      camera.position.set(
        x + Math.sin(angle) * range,
        1.52,
        z + Math.cos(angle) * range,
      );
      camera.rotation.set(-0.20, angle, 0, "YXZ");
    }
    if(state.panel==='Guide'){
     model.visible=shadow.current.visible=false
     camera.position.set(2,1.54,6.6);camera.rotation.set(-.23,-.32,0,"YXZ")
    }
    const inView=island&&!!c.view
    const magnification = inView ? motion.zoom : 1
    if (camera.zoom !== magnification) {
      camera.zoom = magnification
      camera.updateProjectionMatrix()
    }
    if(inView&&c.view){
     if(c.view.hidePlayer)model.visible=shadow.current.visible=false
     camera.position.set(...c.view.pos)
     camera.lookAt(...c.view.look)
    }
    if(inConversation||state.panel==='Guide'||inView)scratch.mix=1
    if(scratch.mix&&!warped){
      const blend=Math.exp(-dt*12)
      camera.position.lerp(scratch.prev,blend)
      camera.quaternion.slerp(scratch.rotation,blend)
      if(!inConversation&&state.panel!=='Guide'&&!inView&&(scratch.mix*=blend)<.002)scratch.mix=0
    }
    if(indoors){
      // Keep the exterior body and orbit untouched. Portrait tracks the walker.
      scratch.mix=0
      model.visible=shadow.current.visible=true
      model.position.set(walker.x,roomY+.065,walker.z)
      shadow.current.position.set(walker.x,roomY+.098,walker.z)
      shadow.current.quaternion.copy(FLAT_SHADOW_ROT)
      const aspect=screen.width/screen.height
      const track=1-T.MathUtils.smoothstep(aspect,.52,1.36)
      const cx=walker.x*track*.87,cz=walker.z*track*.63
      camera.position.set(cx,roomY+7.8,cz+8.35)
      camera.lookAt(cx,roomY+1.04,cz)
    }
    let near = -1,
      best = 3.2;
    points.forEach(({x,z,w,nx,nz,foot:[fx,fz]},i)=>{
      const dist = Math.min(
        Math.hypot(fx - c.x, fz - c.z),
        Math.hypot(x + (nx * w) / 2 - c.x, z + (nz * w) / 2 - c.z),
      );
      if (dist < best && (c.x - x) * nx + (c.z - z) * nz > w / 2) {
        near = i;
        best = dist;
      }
    });
    if (state.target >= 0 && near === -1) set({ target: -1 });
    const zone = island?regionAt(c.x,c.z):Math.hypot(c.x,c.z)<13?5:district(c.x,c.z);const place=island?'':places.find(([name,x,z])=>Math.hypot(c.x-x,c.z-z)<(name==="Guide"?2.5:2.75))?.[0]||"";if(place!==state.place)set({place});
    const cape = island ? capeAt(c.x,c.z) : -1;
    if (zone !== state.zone || near !== state.near || cape !== state.cape) set({ zone, near, cape });
  });
  return (
    <>
      <directionalLight
        ref={sun}
        name="mainSun" intensity={2.1}
        color="#fff0d0"
        castShadow
        shadow-mapSize-width={size} shadow-mapSize-height={size}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-radius={island?2:1} shadow-bias={-0.00015} shadow-camera-far={78}
        shadow-normalBias={0.045}
      />
      <RigidBody
        ref={body}
        position={[spawn[0], 0.88, spawn[1]]}
        colliders={false}
        enabledRotations={[false, false, false]}
        friction={0}
        canSleep={false}
        ccd
      >
        <CapsuleCollider args={[0.49, 0.37]} />
      </RigidBody>
      <primitive object={model} /><primitive object={gear.group}/>
      <instancedMesh ref={spray} args={[undefined,undefined,14]} frustumCulled={false} visible={false}>
       <icosahedronGeometry args={[1,0]}/><meshStandardMaterial color="#d7fcff" flatShading/>
      </instancedMesh>
      <mesh ref={wake} rotation-x={-Math.PI/2} visible={false}>
       <ringGeometry args={[.95,1,32]}/><meshBasicMaterial transparent depthWrite={false} color="#d3ffff"/>
      </mesh>
      <mesh ref={shadow} rotation-x={-Math.PI / 2} scale={[0.58, 0.39, 1]}>
        <circleGeometry />
        <meshBasicMaterial color="#49301d" transparent opacity={0.26} />
      </mesh>
    </>
  );
}
function Life() {
  const ceiling = useWorld((v) =>
    Math.max(78,...v.products.map((p) => plot(p).h + 14)),
  );
  const clouds = useMemo(() => {
    const { b, finish } = batch();
    for (let j = 0; j < 80; j++)
      for (let i = 0; i < 5; i++)
        b(
          Math.sin(j * 73) * 145 + i * 4,
          ceiling + 15 + (j % 9) + Math.sin(i * 0.8) * 2,
          150 - j * 4,
          16,
          6 + (i % 3),
          13,
          "#fffafa",
          1,
        );
    return finish().group;
  }, [ceiling]);
  useEffect(()=>()=>{clouds.traverse(o=>{if(o instanceof T.InstancedMesh){o.dispose();o.material.dispose()}})},[clouds])
  useFrame(({clock})=>{
    clouds.visible=c.zoom<(clouds.visible?50:46)
    clouds.position.x=Math.sin(clock.elapsedTime*.034)*14
  })
  return <><primitive object={clouds}/><ValleyDetails/></>
}
function Petals() {
  const mesh = useRef<T.InstancedMesh>(null!),
    o = useMemo(() => new T.Object3D(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    mesh.current.visible=Math.abs(c.x)<36&&Math.abs(c.z)<36
    if(!mesh.current.visible)return
    mesh.current.count=useWorld.getState().night?24:68;
    for (let i = 0; i < mesh.current.count; i++) {
      o.position.set(
        Math.sin(i * 4) * 9 + Math.sin(t + i),
        6 - ((i * 1.71 + t * 0.51) % 6),
        13 - (i % 23) + Math.cos(i + t * 0.6),
      );
      o.rotation.set(t + i, i, t * 0.4);
      o.updateMatrix();
      mesh.current.setMatrixAt(i, o.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, 105]}
      frustumCulled={false}
    >
      <boxGeometry args={[0.095, 0.02, 0.052]} />
      <meshBasicMaterial color="#ffe0da" />
    </instancedMesh>
  );
}
const World=memo(function World() {
  const products=useWorld(s=>s.products),loaded=useWorld(s=>s.loaded)
 const westOpen=useWorld(s=>!s.extent[0]&&!s.extent[2])
 const layout=products.map(p=>p.chunk+':'+p.slot).join()
 const regions=useMemo(()=>{
 const sets=loaded.map(key=>{
 const [d,n]=key.split('-').map(Number)
 const [x,z]=center(d,n)
 return {key,d,n,x,z}
 })
 const main=!loaded.length||sets.some(q=>!q.n)
 const extra=sets.filter(q=>q.n>0)
 const active=extra.map(({x,z,d})=>neighborhood(x,z,d,true))
 if(main)active.push(town(products),plazaGround(true))
 // Only exposed edges block the player. Expansion streets meet the central square in 34-unit sections.
 const cells=new Set<string>()
 if(main)for(let i=-3;i<3;i++)for(let j=-3;j<3;j++)cells.add(i+','+j)
 for(const {x,z} of extra)for(const i of [-1,0])for(const j of [-1,0])cells.add((x/34+i)+','+(z/34+j))
 for(const key of cells){
  const [i,j]=key.split(',').map(Number)
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   if(main&&j===2&&dz===1&&i>=-3&&i<3)continue
   if(main&&westOpen&&i===-3&&dx===-1&&(j===-1||j===0)){
    active[0].solids.push([-102,(j+.5)*46,.4,22,2])
    continue
   }
   if(!cells.has((i+dx)+','+(j+dz)))active[0].solids.push([(i+.5)*34+dx*17,(j+.5)*34+dz*17,dx?.4:34,dz?.4:34,2])
  }
 }
 if(main){
  const bounds=active[0].solids
  bounds.push([0,132,205,.5,2])
  for(const side of [-1,1]){
   bounds.push([side*102,117,.5,31,2])
   if(westOpen)bounds.push([-119,side*12,34,.5,2])
  }
  if(westOpen)bounds.push([-136,0,.5,25,2])
 }
 return active
 },[layout,loaded,westOpen])
 useEffect(()=>()=>{for(const r of regions)r.group.traverse(o=>{if(o instanceof T.InstancedMesh){o.dispose();o.material.dispose()}else if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}})},[regions])
 const seats=useMemo(()=>regions.flatMap(r=>r.seats),[regions])
 const lamps=useMemo(()=>regions.flatMap(r=>r.lamps),[regions])
 const walls = useMemo<Solid[]>(
    () => [
      ...regions.flatMap((a) => a.solids),
      ...products.flatMap((p) => {
        const { x, z, w, h, s, nx, nz } = plot(p);
        const [fx, fz] = doorstep(p);
        return [
          [x, z, w, w, assetFor(p).height,plot(p).yaw],
          [fx, fz, 0.61, 0.61, 1.9],
        ] as Solid[];
      }),

    ],
    [regions, products],
  );
  return (
    <>
      <Atmosphere/><Coast/><StreetLife lamps={lamps} products={products}/>
      {regions.map(({ group }, i) => (
        <primitive key={group.uuid} object={group} />
      ))}
      {products.map((p, i) => (
        <House key={p.id} p={p} i={i} />
      ))}
      {products.map((p, i) => (
        <Founder key={p.id} p={p} i={i} />
      ))}
      {(!loaded.length||loaded.some(key=>/^[0-3]-0$/.test(key)))&&<Plaza/>}<Life />
      
      <Petals />
      <Physics gravity={[0, -16, 0]}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[700000, 0.5, 700000]} position={[0, -0.5, 0]} />
          {walls.map(([x, z, w, d, h, yaw=0], i) => (
            <CuboidCollider
              key={i}
              args={[w / 2, h / 2, d / 2]}
              position={[x, h / 2, z]} rotation={[0,yaw,0]}
            />
          ))}
        </RigidBody>
        <Player walls={walls} seats={seats}/>
      </Physics>
    </>
  );
})
// Resizing a WebGL buffer clears it. Hold its size through menus and isolated
// stalls, and step only after several seconds of consistent frame timings.
function StableResolution({ceiling}:{ceiling:number}) {
  const sample=useRef({elapsed:0,frames:0,cooldown:2})
  useFrame(({viewport,setDpr},dt)=>{
    const s=sample.current
    if(useWorld.getState().panel||document.hidden||dt>.5){
      s.frames=s.elapsed=0
      s.cooldown=1
      return
    }
    if(s.cooldown>0){s.cooldown-=dt;return}
    s.elapsed+=dt
    s.frames++
    if(s.elapsed<3)return
    const fps=s.frames/s.elapsed
    s.elapsed=s.frames=0
    const dpr=viewport.dpr
    const next=fps<29?Math.max(.75,dpr-.25):fps>54?Math.min(ceiling,dpr+.25):dpr
    if(next!==dpr){setDpr(next);s.cooldown=8}
  })
  return null
}
export default memo(function Scene({children}:{children?:React.ReactNode}) {
  const q = useWorld(v=>v.quality);
  const ceiling=useMemo(()=>{
    const touch=window.matchMedia('(pointer:coarse)').matches
    const pixels=window.innerWidth*window.innerHeight
    return touch||pixels>2100000?1:1.25
  },[])
  const drag = useRef<number[] | null>(null);
  return (
    <div
      className="scene"
      style={{
        background:"#a2dff8",
      }}
      onPointerDown={(e) => {
        if (useWorld.getState().panel) return;
        if (useWorld.getState().panel==='Interact')return
        if ((e.target as HTMLElement).tagName === "CANVAS") {
          e.currentTarget.setPointerCapture(e.pointerId);
          c.intro=0;drag.current = [e.clientX, e.clientY];
        }
      }}
      onPointerMove={(e) => {
        if (drag.current) {
          c.angle -= (e.clientX - drag.current[0]) * 0.006;
          c.pitch = T.MathUtils.clamp(
            c.pitch + (e.clientY - drag.current[1]) * 0.004,
            -1.54,
            1.4,
          );
          drag.current = [e.clientX, e.clientY];
        }
      }}
      onLostPointerCapture={() => (drag.current = null)}
      onWheel={(e) => {
        if(useWorld.getState().panel || e.ctrlKey) return
        const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?window.innerHeight:1)
        c.intro=0
        c.zoom=T.MathUtils.clamp(c.zoom*Math.exp(T.MathUtils.clamp(pixels*.001,-.18,.18)),3,10)
        set({ iso: false });
      }}
    >
      <Canvas
        shadows="percentage"
        dpr={q === "Low" ? 0.8 : q === "High" ? 1.65 : q==="Medium"?1.1:ceiling}
        camera={{ fov: 56, near:.19, far: 440 }}
        gl={{ alpha: true, antialias: true }}
      >
        {children??<World />}
        {q === "Auto" && <StableResolution ceiling={ceiling}/>}
      </Canvas>
    </div>
  );
})

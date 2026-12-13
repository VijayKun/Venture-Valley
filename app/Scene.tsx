import {spawn} from "./data";import {places,Plaza,plazaGround} from "./Plaza";
import {Property} from "./Property";import {center} from "./data";import {neighborhood} from "./models";import Founder from "./Founder";
import { doorstep } from "./data";
import { useEffect, useMemo, useRef } from "react";
import * as T from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, Detailed, AdaptiveDpr } from "@react-three/drei";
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
import { building, landscape, Solid, batch } from "./models";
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
    ctx.font = "bold 78px Georgia";
    ctx.fillText(p.name, 309, 74, 354);
    const tex = new T.CanvasTexture(el);
    tex.colorSpace = T.SRGBColorSpace;
    if (p.logo) {
      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = "#fff1c8";
        ctx.fillRect(0, 0, 125, 144);
        ctx.drawImage(img, 10, 16, 108, 108);
        tex.needsUpdate = true;
      };
      img.src = p.logo;
    }
    return tex;
  }, [p.name, p.slot, p.logo, p.status]);
  useEffect(() => () => map.dispose(), [map]);
  const { t } = plot(p),
    size = t < 4 ? 2.45 : t < 6 ? 4.7 : 6.4;
  return (
    <group position={[0, t >= 4 ? 4.25 : t === 3 ? 5.68 : 3.22, w / 2 + 0.47]}>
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
function NightGlow() {
  const products = useWorld((s) => s.products);
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 96;
    const g = canvas.getContext("2d")!,
      r = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    r.addColorStop(0, "#ffdd8aa8");
    r.addColorStop(0.35, "#ffad4f55");
    r.addColorStop(1, "#ff983000");
    g.fillStyle = r;
    g.fillRect(0, 0, 96, 96);
    return new T.CanvasTexture(canvas);
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  const lights = useMemo(() => {
    const group = new T.Group(),
      mat = new T.SpriteMaterial({
        map: texture,
        opacity: 0.43,
        blending: T.AdditiveBlending,
        depthWrite: false,
        transparent: true,
      });
    function light(x: number, y: number, z: number, size: number) {
      const star = new T.Sprite(mat);
      star.position.set(x, y, z);
      star.scale.setScalar(size);
      group.add(star);
    }
    for (const p of products) {
      const { x, z, nx, nz, w, h, t } = plot(p);
      for (const side of [-1, 1])
        for (let i = 0; i < (t === 3 ? 2 : 1); i++)
          light(
            x + nx * (w / 2 + 0.54) + nz * side * w * 0.31,
            1.54 + i * 2.8,
            z + nz * (w / 2 + 0.54) - nx * side * w * 0.31,
            3.7,
          );
      light(x + nx * (w / 2 + 0.59), 1.7, z + nz * (w / 2 + 0.59), 2.5);
    }
    for (const u of [-1, 1])
      for (const v of [-1, 1])
        for (const m of [-28, 28]) light(m + u * 5, 4.35, -28 + v * 5, 5.5);
    return group;
  }, [products, texture]);
  return <primitive object={lights} />;
}
function House({ p, i }: { p: Product; i: number }) {
  const { x, z, s, w, h, nx, nz, yaw } = plot(p),
    night = useWorld((v) => v.night),
    target = useWorld((v) => v.target === i);
  const door = useRef<T.Group>(null!);
  useFrame(({ camera }, dt) => {
    door.current.rotation.y = T.MathUtils.damp(
      door.current.rotation.y,
      c.opening === i ? -1.53 : 0,
      13,
      dt,
    );
  });
  return (
    <group position={[x, 0, z]} rotation-y={yaw}>
      <Sign p={p} w={w} s={s} />
      <Property p={p} night={night}/>
      <mesh position={[0, 1.15, w / 2 + 0.248]}>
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
            emissive={night ? "#ffba46" : "black"}
            color={night ? "#ffe386" : "#84cddd"}
          />
        </mesh>
        <mesh position={[1.12, 1, 0.11]}>
          <sphereGeometry args={[0.086]} />
          <meshStandardMaterial color="gold" />
        </mesh>
      </group>
    </group>
  );
}
function Player({ walls }: { walls: Solid[] }) {
  const body = useRef<RapierRigidBody>(null!),
    model = useGLTF("/scout.glb").scene;
  const limbs = useMemo(() => {
    model.traverse((m) => (m.castShadow = true));
    return ["leg0", "leg2", "arm2", "arm0"].map((n) =>
      model.getObjectByName(n)!,
    );
  }, [model]);
  const boxes = useMemo(
    () =>
      walls
        .filter((v) => v[4] > 2)
        .map(
          ([x, z, w, d, h]) =>
            new T.Box3(
              new T.Vector3(x - w / 2 - 0.3, 0, z - d / 2 - 0.3),
              new T.Vector3(x + w / 2 + 0.3, h + 0.6, z + d / 2 + 0.3),
            ),
        ),
    [walls],
  );
  const focus = useMemo(() => new T.Vector3(c.x, 1.55, c.z), []),
    phase = useRef(0),
    sun = useRef<T.DirectionalLight>(null!),
    shadow = useRef<T.Mesh>(null!);
  useFrame(({ camera, clock, performance }, delta) => {
    const dt = Math.min(delta, 0.06),
      rb = body.current,
      state = useWorld.getState(),
      k = c.keys;
    if (!rb) return;
    if (c.warp) {
      const [x, z, a] = c.warp;
      rb.setTranslation({ x, y: 0.88, z }, true);
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
      if (state.iso) set({ iso: false });
      c.angle = a;
      c.pitch = 0.24;
      c.zoom = 7.4;
      focus.set(x, 2.13, z);
      model.rotation.y = a;
      c.warp = null;
    }
    const pos = rb.translation(),
      v = rb.linvel();
    if(pos.y< -6||!Number.isFinite(pos.x+pos.z)||Math.abs(pos.x)>680000||Math.abs(pos.z)>680000){location.assign('/?spawn=1');return}
    if(state.loaded.length&&!c.warp&&walls.some(([x,z,w,d,h])=>Math.abs(x-pos.x)<w/2-.08&&Math.abs(z-pos.z)<d/2-.08&&h>1&&pos.y<1)){c.warp=spawn.slice();return}
    c.x = pos.x;
    c.z = pos.z;
    const down = (...keys: string[]) => Number(keys.some((key) => k.has(key)));
    let u = down("d", "arrowright") - down("a", "arrowleft") + c.joy[0],
      f = down("s", "arrowdown") - down("w", "arrowup") + c.joy[1];
    const len = Math.hypot(u, f),
      speed = state.panel ? 0 : (k.has("shift") ? 9 : 4.8) / Math.max(len, 1);
    const dx = (u * Math.cos(c.angle) + f * Math.sin(c.angle)) * speed,
      dz = (f * Math.cos(c.angle) - u * Math.sin(c.angle)) * speed;
    const damp = (a: number, b: number) => T.MathUtils.damp(a, b, 14, dt);
    rb.setLinvel(
      {
        x: state.panel ? 0 : damp(v.x, dx),
        z: state.panel ? 0 : damp(v.z, dz),
        y: k.has(" ") && pos.y < 0.91 && Math.abs(v.y) < 0.2 ? 6 : v.y,
      },
      true,
    );
    k.delete(" ");
    if (len && speed) {
      let da = Math.atan2(-dx, -dz) - model.rotation.y;
      model.rotation.y += damp(0, Math.atan2(Math.sin(da), Math.cos(da)));
    }
    const run = Math.min(1, Math.hypot(v.x, v.z) * 0.15);
    phase.current += dt * (7 + run * 7);
    limbs.forEach(
      (l, i) =>
        (l.rotation.x =
          Math.sin(phase.current) * run * (i % 2 ? 1 : -1) * 0.86),
    );
    model.position.set(
      c.x,
      pos.y - 0.86 + 0.035 * Math.abs(Math.sin(phase.current)) * run,
      c.z,
    );
    model.scale.y = 1 + 0.014 * Math.sin(clock.elapsedTime * 3);
    shadow.current.position.set(c.x, 0.079, c.z);
    sun.current.position.set(c.x + 15, 26, c.z + 10);
    sun.current.target.position.set(c.x, 0, c.z);
    sun.current.target.updateMatrixWorld();
    focus.lerp(
      new T.Vector3(c.x, 2.13 + (pos.y - 0.86) * 0.45, c.z),
      1 - Math.exp(-12 * dt),
    );
    if(c.intro>0){
     if(len||state.panel||c.warp){c.intro=0;c.pitch=.245;c.zoom=7.8}
     else {c.intro=Math.max(0,c.intro-dt);const t=c.intro/2.55;c.pitch=.245+t*t*.18;c.zoom=7.8+t*t*4.2}
    }
    const viewPitch = state.iso
        ? 0.87
        : Math.max(
            c.pitch,
            T.MathUtils.lerp(
              -1.54,
              1.42,
              T.MathUtils.smoothstep(c.zoom, 15, 65),
            ),
          ),
      // Stop lowering the orbit near ground level, but keep tilting the lens.
      pitch = Math.max(viewPitch, -Math.asin(Math.min(0.95, 1.45 / c.zoom))),
      a = c.angle;
    const dir = new T.Vector3(
        Math.sin(a) * Math.cos(pitch),
        Math.sin(pitch),
        Math.cos(a) * Math.cos(pitch),
      ),
      ray = new T.Ray(focus, dir),
      pt = new T.Vector3();
    let dist = state.iso ? 22 : c.zoom;
    if (dist < 55)
      for (const box of boxes)
        if (ray.intersectBox(box, pt))
          dist = Math.min(dist, pt.distanceTo(focus) - 0.18);
    camera.position.copy(focus).addScaledVector(dir, Math.max(0.7, dist));
    camera.rotation.set(-viewPitch, a, 0, "YXZ");
    const inConversation = state.panel === "Conversation" && state.near >= 0;
    model.visible = shadow.current.visible = !inConversation;
    if (inConversation) {
      const product = state.products[state.near];
      const [x, z] = doorstep(product),
        { yaw } = plot(product);
      const angle = yaw - 0.38,
        range = 3.25;
      camera.position.set(
        x + Math.sin(angle) * range,
        1.52,
        z + Math.cos(angle) * range,
      );
      camera.rotation.set(-0.23, angle, 0, "YXZ");
    }
    if(state.panel==='Guide'){
     model.visible=shadow.current.visible=false
     camera.position.set(2,1.54,6.6);camera.rotation.set(-.23,-.32,0,"YXZ")
    }
    let near = -1,
      best = 3.2;
    state.products.forEach((p, i) => {
      const { x, z, w, nx, nz } = plot(p);
      const [fx, fz] = doorstep(p);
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
    const zone = Math.hypot(c.x,c.z)<13?5:district(c.x,c.z);const place=places.find(([name,x,z])=>Math.hypot(c.x-x,c.z-z)<(name==="Guide"?2.5:2.75))?.[0]||"";if(place!==state.place)set({place});
    if (zone !== state.zone || near !== state.near) set({ zone, near });
    if (delta > 0.038 && state.quality === "Auto") performance.regress();
  });
  return (
    <>
      <directionalLight
        ref={sun}
        intensity={useWorld((v) => v.night) ? 0.45 : 2.1}
        color="#fff0d0"
        castShadow
        shadow-mapSize={[1536, 1536]}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <RigidBody
        ref={body}
        position={[c.x, 0.88, c.z]}
        colliders={false}
        enabledRotations={[false, false, false]}
        friction={0}
        canSleep={false}
        ccd
      >
        <CapsuleCollider args={[0.49, 0.37]} />
      </RigidBody>
      <primitive object={model} />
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
  const animated = useRef<T.Group>(null!);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    clouds.visible = c.zoom < 48;
    clouds.position.x = Math.sin(t * 0.034) * 14;
    animated.current.children.forEach((m, i) => {
      if (i < 24) m.position.x = Math.sin(t * 0.5 + i) * 16;
      else if (i < 40) m.position.y = 1 + Math.abs(Math.sin(t * 2 + i)) * 1.5;
      else {
        m.position.x = Math.sin(t * 0.25 + i) * 14;
        m.position.y = 7 + Math.sin(t * 2 + i);
      }
    });
  });
  return (
    <>
      <primitive object={clouds} />
      <group ref={animated}>
        {Array.from({ length: 24 }, (_, i) => (
          <mesh key={i} position={[0, 0.11, -6 + (i % 9) * 1.42]}>
            <boxGeometry args={[1, 0.02, 0.07]} />
            <meshBasicMaterial color="#acf4fa" />
          </mesh>
        ))}
        {Array.from({ length: 16 }, (_, i) => (
          <mesh
            key={i}
            position={[-28 + Math.sin(i) * 0.7, 1, -28 + Math.cos(i) * 0.7]}
          >
            <sphereGeometry args={[0.12]} />
            <meshBasicMaterial color="#6addee" />
          </mesh>
        ))}
        {[0, 1, 2, 3].map((i) => (
          <group key={i} position={[0, 8, -7 - i * 3]}>
            {[-1, 1].map((s) => (
              <mesh key={s} rotation-z={s * 0.38} position-x={s * 0.22}>
                <boxGeometry args={[0.5, 0.05, 0.15]} />
                <meshBasicMaterial color="#364254" />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </>
  );
}
function Petals() {
  const mesh = useRef<T.InstancedMesh>(null!),
    o = useMemo(() => new T.Object3D(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    for (let i = 0; i < 105; i++) {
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
function World() {
  const {products,night,loaded}=useWorld()
 const regions=useMemo(()=>{
 const sets=loaded.map(key=>{
 const [d,n]=key.split('-').map(Number)
 const [x,z]=center(d,n)
 return {key,d,n,x,z}
 })
 const active=sets.map(({key,d,n,x,z})=>n||d===4?neighborhood(x,z,d,night):landscape(d,night,products.filter(p=>p.chunk===key)))
 if(sets.some(q=>q.n===0&&q.d<4)||!loaded.length)active.push(plazaGround(night));if(!sets.some(s=>s.key==='0-0')&&sets.some(s=>s.n===0&&s.d<4)){
 // River and central ground are authored with the village.
 active.push(landscape(0,night,[]))
 }
 for(const {x,z} of sets)for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
 if(sets.some(q=>q.x===x+dx*68&&q.z===z+dz*68))continue
 active[0].solids.push([x+dx*34,z+dz*34,dx?.4:68,dz?.4:68,2])
 }
 return active
 },[products,night,loaded])
 useEffect(()=>()=>{for(const r of regions)r.group.traverse(o=>{if(o instanceof T.InstancedMesh){o.dispose();o.material.dispose()}})},[regions])
 const walls = useMemo<Solid[]>(
    () => [
      ...regions.flatMap((a) => a.solids),
      ...products.flatMap((p) => {
        const { x, z, w, h, s, nx, nz } = plot(p);
        const [fx, fz] = doorstep(p);
        return [
          [x, z, w, w, h + 1.9],
          [fx, fz, 0.61, 0.61, 1.9],
        ] as Solid[];
      }),

    ],
    [regions, products],
  );
  return (
    <>
      <fog attach="fog" args={[night ? "#253556" : "#c1e5f2", 22, 235]} />
      <hemisphereLight
        args={[night ? "#92b7ff" : "#fffaff", "#ffdfba", night ? 0.55 : 1.65]}
      />
      {regions.map(({ group }, i) => (
        <primitive key={i} object={group} />
      ))}
      {products.map((p, i) => (
        <House key={p.id} p={p} i={i} />
      ))}
      {products.map((p, i) => (
        <Founder key={p.id} p={p} i={i} />
      ))}
      {(!loaded.length||loaded.some(key=>/^[0-3]-0$/.test(key)))&&<Plaza/>}<Life />
      {night && <NightGlow />}
      <Petals />
      <Physics gravity={[0, -16, 0]}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[700000, 0.5, 700000]} position={[0, -0.5, 0]} />
          {walls.map(([x, z, w, d, h], i) => (
            <CuboidCollider
              key={i}
              args={[w / 2, h / 2, d / 2]}
              position={[x, h / 2, z]}
            />
          ))}
        </RigidBody>
        <Player walls={walls} />
      </Physics>
    </>
  );
}
export default function Scene() {
  const q = useWorld((v) => v.quality),
    night = useWorld((v) => v.night);
  const drag = useRef<number[] | null>(null);
  return (
    <div
      className="scene"
      style={{
        background: night
          ? "linear-gradient(#102044,#475988)"
          : "linear-gradient(#65c6f9,#d3f2ff 49%)",
      }}
      onPointerDown={(e) => {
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
        c.intro=0;c.zoom = T.MathUtils.clamp(
          c.zoom * Math.exp(e.deltaY * 0.0015),
          3,
          205,
        );
        set({ iso: false });
      }}
    >
      <Canvas
        shadows={q !== "Low"}
        dpr={q === "Low" ? 0.8 : q === "High" ? 2 : 1.35}
        camera={{ fov: 56, far: 520 }}
        gl={{ alpha: true, antialias: true }}
      >
        <World />
        {q === "Auto" && <AdaptiveDpr />}
      </Canvas>
    </div>
  );
}

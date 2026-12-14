import * as T from "three";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, useEffect } from "react";
import { control, Product, plot, doorstep, useWorld } from "./data";
import { look } from "./founders";
import { Html } from "@react-three/drei";
import {trailRig} from "./TrailRig"

// The same curved UV surface fits every avatar. Only the cropped texture varies.
const faceSurface = new T.PlaneGeometry(0.76, 0.72, 14, 12);
const vertices = faceSurface.attributes.position;
for (let i = 0; i < vertices.count; i++) {
  const x = vertices.getX(i),
    y = vertices.getY(i);
  vertices.setXYZ(
    i,
    x,
    y - 0.04,
    0.43 *
      Math.sqrt(
        Math.max(0.015, 1 - (x / 0.475) ** 2 - ((y - 0.04) / 0.475) ** 2),
      ),
  );
}
faceSurface.computeVertexNormals();
function mappedFace(src: string) {
  const map = new T.TextureLoader().load(src);
  map.colorSpace = T.SRGBColorSpace;
  const material = new T.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    alphaTest: 0.03,
  });
  return new T.Mesh(faceSurface, material);
}
const swing = new T.NumberKeyframeTrack(
  ".rotation[x]",
  [0, 0.2, 0.4, 0.6, 0.8],
  [0, 0.54, 0, -0.54, 0],
);
const stepClip = new T.AnimationClip("Step", 0.8, [swing]);
function character(p:Product){
 const rig=trailRig(p)
 const photo=p.face&&p.photoConsent?mappedFace(p.face):null
 if(photo)rig.head.add(photo)
 const mixers=rig.legs.map(leg=>{
  const mixer=new T.AnimationMixer(leg)
  mixer.clipAction(stepClip).play()
  return mixer
 })
 return {...rig,photo,mixers}
}
export default function Founder({
  p,
  i,
  preview,position,
}: {
  p: Product;
  i: number;
  preview?: string;position?:number[];
}) {
  const style = look(p);
  const { root, head, mouth, left, right, photo, mixers, blink, dispose } = useMemo(
    () => character(p),
    [
      p.id,style.hair,
      style.shirt,
      style.cut,
      style.accessory,
      style.outfit,
      style.skin,
      p.face,
      p.photoConsent,
    ],
  );
  const show = useWorld((v) => !preview && (i===-5?v.place==="Guide":v.near===i) && !v.panel);
  useEffect(
    () => () => {
      dispose()
      photo?.material.map?.dispose();
      photo?.material.dispose();
    },
    [photo,dispose],
  );
  const [x, z] = position||doorstep(p),
    { yaw } = plot(p),
    wave = useRef(-20),
    inside = useRef(false);
  useFrame(({ clock }, dt) => {
    const dx = control.x - x,
      dz = control.z - z,
      r = Math.hypot(dx, dz);
    root.visible = !!preview || r < (useWorld.getState().quality==="Low"?24:38)+(root.visible?4:0);
    if (photo) photo.visible = !!preview || r < 15;
    if (!root.visible) {
      inside.current = false;
      return;
    }
    const state = useWorld.getState(),
      talk = (i===-5?state.panel==="Guide":state.panel === "Conversation" && state.near === i),
      speak = preview ? preview === "Talk" : talk && state.speaking;
    const t = clock.elapsedTime,
      phase = t + i * 3.8;
    blink(phase)
    if (r < 4.4 && !inside.current) {
      wave.current = t;
      inside.current = true;
    }
    if (r > 6) inside.current = false;
    const greeting = preview
      ? preview === "Wave"
      : !talk && t - wave.current < 1.85;
    const target = position ? Math.atan2(dx,dz):preview
      ? 0
      : talk
        ? yaw - 0.38
        : r < 6
          ? Math.atan2(dx, dz)
          : yaw + 0.52 * Math.sin(phase * 0.68);
    const diff = target - root.rotation.y;
    root.rotation.y +=
      Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-dt * 6));
    root.scale.y = 1 + 0.012 * Math.sin(phase * 2.4);
    head.rotation.z = speak ? 0.068 * Math.sin(t * 8) : 0.029 * Math.sin(phase);
    head.rotation.y = !preview && r > 5 ? 0.28 * Math.sin(phase * 1.33) : 0;
    mouth.scale.y = speak ? 1.7 + 1.3 * Math.sin(t * 23) : 1;
    right.rotation.z = T.MathUtils.damp(
      right.rotation.z,
      greeting ? 2.41 + 0.32 * Math.sin(t * 14) : 0.16,
      10,
      dt,
    );
    left.rotation.x = T.MathUtils.damp(
      left.rotation.x,
      speak ? -1 + 0.35 * Math.sin(t * 6) : -0.12,
      8,
      dt,
    );
    left.rotation.z = -0.14;
    const walking = preview === "Walk";
    if(preview)mixers.forEach((m, k) => m.setTime(walking ? t + k * 0.4 : 0));
    if (walking) left.rotation.x = Math.sin(t * 7.854) * 0.5;
    right.rotation.x = walking ? -Math.sin(t * 7.854) * 0.5 : 0;
    head.rotation.x = speak ? 0.062 * Math.sin(t * 11) : 0;
  });
  return (
    <group position={preview && !position ? [0, 0, 0] : [x, 0.045, z]}>
      <primitive object={root} />
      {show && (
        <Html center position={[0, 2.35, 0]} zIndexRange={[9, 8]}>
          <span className="founderName">{p.founder}</span>
        </Html>
      )}
    </group>
  );
}

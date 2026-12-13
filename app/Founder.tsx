import * as T from "three";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, useEffect } from "react";
import { control, Product, plot, doorstep, useWorld } from "./data";
import { look } from "./founders";
import { Html } from "@react-three/drei";
import { batch } from "./models";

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
// One shared set of primitive geometries. Each joint batches its static parts.
function character(p: Product) {
  const { hair, skin, shirt, cut, accessory, outfit } = look(p),
    ink = "#322335",
    milk = "#fff1cd";
  const root = new T.Group();
  function joint(
    x: number,
    y: number,
    z: number,
    draw: (b: ReturnType<typeof batch>["b"]) => void,
  ) {
    const a = batch();
    draw(a.b);
    const g = a.finish().group;
    g.position.set(x, y, z);
    root.add(g);
    return g;
  }
  const head = joint(0, 1.45, 0, (b) => {
    b(0, 0, 0, 0.9, 0.89, 0.82, skin, 1);
    b(0, 0.155, -0.097, 0.975, 0.84, 0.89, hair, 1);
    b(-0.09, 0.318, 0.23, 0.77, 0.28, 0.36, hair, 1, 0.13);
    for (const s of [-1, 1]) {
      b(s * 0.425, -0.012, 0, 0.17, 0.21, 0.15, skin, 1);
      if (!p.face) b(s * 0.155, 0.005, 0.385, 0.077, 0.125, 0.055, ink, 1);
      if (!p.face)
        b(s * 0.244, -0.111, 0.335, 0.098, 0.051, 0.037, "#d76851", 1);
      if (cut === "Bob")
        b(s * 0.411, -0.01, -0.055, 0.235, 0.83, 0.57, hair, 1);
      if (accessory === "Glasses") {
        for (const k of [-1, 1]) {
          b(s * 0.16, 0.01 + k * 0.102, 0.453, 0.252, 0.024, 0.04, ink);
          b(s * 0.16 + k * 0.118, 0.01, 0.453, 0.021, 0.205, 0.038, ink);
        }
        b(0, 0.02, 0.453, 0.07, 0.02, 0.034, ink);
      }
    }
    if (cut === "Bun") b(0.06, 0.545, -0.18, 0.47, 0.49, 0.45, hair, 1);
    if (cut === "Curls")
      for (let j = 0; j < 9; j++)
        b(
          0.35 * Math.cos(j * 0.7),
          0.32 + 0.084 * Math.sin(j * 3),
          0.29 * Math.sin(j * 0.7),
          0.39,
          0.41,
          0.38,
          hair,
          1,
        );
    if (accessory === "Cap") {
      b(0, 0.4, 0, 1.03, 0.52, 1.02, shirt, 1);
      b(0, 0.32, 0.36, 0.87, 0.092, 0.58, shirt, 1);
    }
  });
  const mouth = joint(0, 1.3, 0.39, (b) =>
    b(0, 0, 0, 0.124, 0.034, 0.035, ink, 1),
  );
  mouth.visible = !p.face;
  const photo = p.face && p.photoConsent ? mappedFace(p.face) : null;
  if (photo) head.add(photo);
  joint(0, 0, 0, (b) => {
    b(0, 0.81, 0, 0.66, 0.69, 0.49, shirt, 2);
    b(
      0,
      1.086,
      0,
      0.45,
      0.12,
      0.45,
      accessory === "Scarf" ? "#ffbd42" : milk,
      2,
    );
    if (accessory === "Scarf")
      b(0.14, 0.92, 0.25, 0.13, 0.39, 0.055, "#ffbd42");
    if (outfit === "Hoodie") {
      b(0, 1, -0.17, 0.73, 0.51, 0.51, shirt, 1);
      for (const k of [-1, 1])
        b(k * 0.09, 0.951, 0.258, 0.025, 0.23, 0.024, milk);
      b(0, 0.676, 0.24, 0.35, 0.16, 0.062, shirt);
    }
    if (outfit === "Jacket" || outfit === "Suit") {
      b(0, 0.82, 0.242, 0.17, 0.52, 0.036, milk);
      for (const k of [-1, 1])
        b(k * 0.12, 0.98, 0.251, 0.083, 0.29, 0.058, ink, 0, -k * 0.42);
      if (outfit === "Suit") b(0, 0.864, 0.275, 0.065, 0.29, 0.05, "#bd4e39");
    }
    if (accessory === "Backpack") {
      b(0, 0.86, -0.298, 0.59, 0.56, 0.26, "#bc6a35");
      b(0, 0.82, -0.46, 0.45, 0.27, 0.071, "#824326");
      for (const k of [-1, 1])
        b(k * 0.217, 0.921, 0, 0.07, 0.32, 0.455, "#73452e");
    }
  });
  const legs = [-1, 1].map((side) =>
    joint(0, 0.53, 0, (b) => {
      b(side * 0.15, -0.21, 0, 0.24, 0.44, 0.27, "#2e4461", 2);
      b(side * 0.15, -0.413, 0.036, 0.256, 0.17, 0.364, ink);
      b(side * 0.15, -0.475, 0.036, 0.265, 0.064, 0.373, milk);
    }),
  );
  const arm = (s: number) =>
    joint(s * 0.35, 1.01, 0, (b) => {
      b(0, -0.156, 0, 0.224, 0.4, 0.24, shirt, 2);
      b(0, -0.41, 0, 0.206, 0.235, 0.208, skin, 1);
    });
  const left = arm(-1),
    right = arm(1);
  const mixers = legs.map((leg) => {
    const m = new T.AnimationMixer(leg);
    m.clipAction(stepClip).play();
    return m;
  });
  return { root, head, mouth, left, right, photo, mixers };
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
  const { root, head, mouth, left, right, photo, mixers } = useMemo(
    () => character(p),
    [
      style.hair,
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
      root.traverse(o=>{if(o instanceof T.InstancedMesh){o.dispose();o.material.dispose()}})
      photo?.material.map?.dispose();
      photo?.material.dispose();
    },
    [photo,root],
  );
  const [x, z] = position||doorstep(p),
    { yaw } = plot(p),
    wave = useRef(-20),
    inside = useRef(false);
  useFrame(({ clock }, dt) => {
    const dx = control.x - x,
      dz = control.z - z,
      r = Math.hypot(dx, dz);
    root.visible = !!preview || r < (useWorld.getState().quality==="Low"?19:31)+(root.visible?4:0);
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

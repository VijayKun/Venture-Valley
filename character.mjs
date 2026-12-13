import * as T from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { writeFileSync } from "node:fs";
globalThis.FileReader = class {
  async readAsArrayBuffer(b) {
    this.result = await b.arrayBuffer();
    this.onloadend();
  }
};
let root = new T.Group();
function part(c, x, y, z, w, h, d, k = 0, parent = root) {
  const m = new T.Mesh(
    k === 1
      ? new T.SphereGeometry(0.5, 12, 8)
      : k === 2
        ? new T.CylinderGeometry(0.46, 0.5, 1, 12)
        : new T.BoxGeometry(),
    new T.MeshStandardMaterial({ color: c, flatShading: true }),
  );
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  parent.add(m);
  return m;
}
const red = "#f04123",
  skin = "#ffc089",
  hair = "#442531",
  shirt = "#ffac22",
  blue = "#234369",
  bag = "#19867f";
part(shirt, 0.0, 0.74, 0, 0.6, 0.62, 0.46, 2);
part(skin, 0, 1.32, 0, 0.91, 0.87, 0.85, 1);
part(hair, 0, 1.39, 0.087, 0.97, 0.84, 0.84, 1);
part(red, 0, 1.63, 0.01, 1.04, 0.65, 1.02, 1);
part(red, 0, 1.58, -0.39, 0.95, 0.092, 0.61, 1);
part("#ffbd37", 0, 1.96, 0, 0.14, 0.09, 0.14, 1);
part("#ffb329", 0, 1.66, 0.49, 0.36, 0.13, 0.06);
part(bag, 0, 0.81, 0.26, 0.49, 0.54, 0.24);
part("#125064", 0, 0.72, 0.396, 0.4, 0.23, 0.08);
part("#f1bf66", 0, 0.82, 0.44, 0.085, 0.12, 0.03);
for (let s of [-1, 1]) {
  part(skin, s * 0.432, 1.25, 0, 0.16, 0.23, 0.19, 1);
  part(hair, s * 0.166, 1.32, -0.39, 0.075, 0.12, 0.06, 1);
  part(bag, s * 0.223, 0.89, 0, 0.069, 0.32, 0.46);
  for (let leg of [true, false]) {
    let g = new T.Group();
    root.add(g);
    g.name = (leg ? "leg" : "arm") + (s + 1);
    g.position.set(s * (leg ? 0.146 : 0.341), leg ? 0.51 : 0.97, 0);
    if (leg) {
      part(blue, 0, -0.18, 0, 0.23, 0.37, 0.25, 2, g);
      part(hair, 0, -0.39, -0.04, 0.255, 0.17, 0.36, 0, g);
      part("#fffade", 0, -0.47, -0.04, 0.26, 0.07, 0.37, 0, g);
    } else {
      part(shirt, 0, -0.13, 0, 0.19, 0.34, 0.22, 2, g);
      part(skin, 0, -0.35, 0, 0.19, 0.21, 0.21, 1, g);
    }
  }
}
writeFileSync(
  "public/scout.glb",
  Buffer.from(await new GLTFExporter().parseAsync(root, { binary: true })),
);

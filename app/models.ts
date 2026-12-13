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
  new T.IcosahedronGeometry(0.55),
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
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
    });
    glow.forEach((list, i) => {
      if (!list.length) return;
      const mesh = new T.InstancedMesh(
        geometries[i],
        new T.MeshBasicMaterial({ toneMapped: false }),
        list.length,
      );
      list.forEach(([m, c], j) => {
        mesh.setMatrixAt(j, m);
        mesh.setColorAt(j, c);
      });
      group.add(mesh);
    });
    return { group, solids };
  }
  return { at, b, solid, finish };
}
export function building(p: Product, night = false, far = false) {
  const a = batch(),
    { b } = a,
    { w, h, t } = plot(p),
    f = w / 2,
    i = p.slot % 6;
  const roof =
      p.status === "Undisclosed"
        ? "#627d78"
        : ["#ce502d", "#247d79", "#db802c", "#485f8c", "#b74238", "#659247"][i],
    wall =
      p.status === "Undisclosed"
        ? "#e8ddc9"
        : ["#db9152", "#ffe3ad", "#f0b879", "#ffeed1", "#f7caa5", "#ffe8be"][i],
    pane = night ? "#ffcd66" : glass;


  if(i===1){
    for(const j of [-1,1])b(j*(f-.25),h*.5,f+.14,.29,h,.31,roof)
    b(-f+.62,h+.64,0,1.25,2.6,1.74,roof)
    b(-f+.62,h+2.1,0,1.65,.49,2,cream)
  }else if(i===2){
    for(const j of [-1,1]){b(j*(f-.28),h*.48,f+.14,.52,h*.96,.64,cream,2);b(j*(f-.28),h,f+.14,.9,1.1,.95,roof,3)}
    b(0,2.74,f+.65,w,.18,1.33,roof)
  }
  if(t===8){
   for(let k=0;k<4;k++)b(0,h+k*2,0,w-k*1.33,2,w-k*1.33, k%2?cream:'#5698a2',i===2?2:0)
   b(0,h+10,0,.45,7,.45,cream,3)
   for(const j of [-1,1])b(j*(f-.5),h/2,f+.21,.53,h,.49,roof)
  }
  if (t === 0) {
    for (let j = 0; j < 10; j++)
      b(
        0,
        0.18 + j * 0.3,
        0,
        w + 0.13,
        0.24,
        w + 0.13,
        j % 2 ? "#b97240" : "#cc8649",
      );
  }
  if (t === 1) {
    for (const j of [-1, 1]) {
      b(j * 2.2, 1.3, f + 0.84, 0.14, 2.6, 0.14, cream);
      b(j * 1.85, 0.55, f + 0.84, 0.9, 0.16, 0.16, cream);
    }
    b(0, 2.68, f + 0.6, 5.35, 0.19, 1.62, roof, 0, 0, 0, 0.1);
  }
  if (t === 3) {
    b(0, 3.15, f + 0.55, w + 0.32, 0.24, 1.42, cream);
    b(0, 4, f + 1.18, w, 0.11, 0.12, wood);
    for (let j = -5; j <= 5; j++)
      b(j * 0.55, 3.6, f + 1.18, 0.09, 0.85, 0.09, wood);
  }
  if (t === 4)
    for (let j = -2; j <= 2; j++)
      b(j * 1.3, h + 0.37, 0, 1.18, 0.78, w, "#c97754");
  if (t === 5) b(-1.7, h + 1, 0, 2.5, 2.6, 3, roof);
  if (t === 6)
    for (let j = 0; j < 6; j++)
      b(0, 3 + j * 3, 0, w + 1.35, 0.24, w + 1.35, cream, 2);
  if (t === 7)
    for (let j = 0; j < 3; j++)
      b(
        0,
        h + j * 1.4,
        0,
        w - 1 - j,
        1.6,
        w - 1 - j,
        "#467ba0",
        i === 3 ? 2 : 0,
      );
  if (t < 4) {
    b(0, h / 2, 0, w, h, w, wall);
    b(0, 0.19, 0, w + 0.18, 0.36, w + 0.18, "#a28a77");
    if (t === 2) {
      b(0, h + 0.1, 0, w + 0.8, 0.32, w + 0.8, roof);
      b(-0.7, h + 0.55, -0.4, w * 0.62, 0.95, w * 0.69, cream);
      b(-0.7, h + 1, -0.4, w * 0.7, 0.2, w * 0.75, roof);
    } else {
      for (let j = -1; j <= 1; j += 2) {
        b(j * (f - 0.09), h / 2, 0, 0.22, h, w + 0.12, wood);
        b(j * w * 0.29, h + 0.84, 0, w * 0.74, 0.27, w + 1, roof, 0, -j * 0.54);
        for (let m = 0; m < 15; m++)
          b(0, h + 0.05 + m * 0.1, j * f, w * (1 - m / 15), 0.12, 0.1, wall);
        for (let n = 0; n < 10 && !far; n++)
          b(
            j * w * 0.29,
            h + 0.96,
            -f - 0.4 + (n * (w + 0.8)) / 9,
            w * 0.74,
            0.14,
            0.085,
            roof,
            0,
            -j * 0.54,
          );
      }
      b(0, h + 1.76, 0, 0.34, w + 1.15, 0.29, roof, 2, 0, 0, Math.PI / 2);
      b(-1.45, h + 1, -0.8, 0.69, 2.7, 0.74, "#a9503b");
      b(-1.45, h + 2.35, -0.8, 0.86, 0.23, 0.92, cream);
    }
    if (!far) {
      for (let j = -1; j <= 1; j += 2) {
        for (let n = 0; n < (t === 3 ? 2 : 1); n++) {
          const x = j * w * 0.315,
            y = 1.55 + 2.8 * n;
          b(x, y, f + 0.08, 1.24, 1.42, 0.12, cream);
          b(x, y, f + 0.16, 1, 1.16, 0.09, pane);
          b(x, y, f + 0.22, 0.07, 1.2, 0.05, cream);
          b(x, y, f + 0.22, 1, 0.07, 0.05, cream);
          b(x, y - 0.72, f + 0.24, 1.38, 0.23, 0.45, wood);
          for (let k = -2; k <= 2; k++)
            b(
              x + k * 0.22,
              y - 0.48,
              f + 0.3,
              0.3,
              0.33,
              0.33,
              k % 2 ? "#ff6955" : "#739628",
              1,
            );
          for (const z of [-1.3, 1.3]) {
            b(j * (f + 0.04), y, z, 0.13, 1.6, 1.4, cream);
            b(j * (f + 0.12), y, z, 0.1, 1.32, 1.18, pane);
            b(j * (f + 0.2), y, z, 0.07, 1.4, 0.08, cream);
          }
        }
      }
      for (let k = 1; k < h * 3; k++)
        b(0, k / 3, f + 0.012, w, 0.025, 0.025, "#bd8857");
      if (t !== 0 && t !== 2)
        b(0, h + 0.65, f + 0.1, 0.94, 0.2, 0.94, cream, 2, 0, 0, Math.PI / 2);
      if (t !== 0 && t !== 2)
        b(0, h + 0.65, f + 0.21, 0.72, 0.1, 0.72, pane, 2, 0, 0, Math.PI / 2);
      b(0, 2.56, f + 0.45, 2, 0.18, 1.1, roof, 0, 0, 0, 0.25);
    }
  } else {
    const c = [
      "#508ca0",
      "#627cb0",
      "#2f7894",
      "#498e88",
      "#696da2",
      "#386780",
    ][i];
    b(0, h / 2, 0, w, h, w, t < 6 ? "#be7252" : c);
    const floors = Math.round(h / 2.85);
    for (let n = 0; n < floors; n++) {
      const y = ((n + 0.55) * h) / floors;
      b(
        0,
        y,
        0,
        w + 0.04,
        1.9,
        w + 0.04,
        night && n % 3 ? "#f7bd6a" : t < 6 ? glass : c,
      );
      b(
        0,
        ((n + 1) * h) / floors,
        0,
        w + 0.32,
        0.24,
        w + 0.32,
        i % 2 ? cream : "#a8cfd3",
      );
    }
    if (!far)
      for (let j = -2; j <= 2; j++) {
        b((j * w) / 6, h / 2, 0, 0.16, h, w + 0.24, cream);
        b(0, h / 2, (j * w) / 6, w + 0.24, h, 0.16, cream);
      }
    b(0, h + 0.55, 0, w * 0.69, 1.1, w * 0.69, c);
    if (t >= 7) {
      b(0, h + 2, 0, w * 0.48, 2, w * 0.48, "#95cdd4");
      b(0, h + 4, 0, 0.21, 6, 0.21, cream, 2);
    } else
      for (let j = -2; j <= 2; j++)
        b(j, h + 0.5, f - 0.55, 1.5, 1.45, 1.4, "#75a843", 1);
    for (let j = -4; j <= 4; j++)
      b(
        j * 0.54,
        2.7,
        f + 0.58,
        0.54,
        0.26,
        1.35,
        j % 2 ? cream : colors[i],
        0,
        0,
        0,
        0.24,
      );
  }
  b(0, 1.16, f + 0.12, 1.56, 2.32, 0.24, trim);
  b(0, 0.09, f + 0.48, 2, 0.16, 0.96, "#d3bda1");
  return a.finish().group;
}

export function landscape(d: number, night: boolean, products: Product[]) {
  const a = batch(),
    { b, solid } = a,
    [X, Z] = hubs[d],
    sx = Math.sign(X),
    sz = Math.sign(Z);
  let seed = 71 + d;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  if (!d) {
    b(0, -0.32, 0, 380, 0.6, 380, "#94c754");
    b(0, 0.036, 0, 154, 0.04, 7, "#58c8db");
    b(0, 0.038, 0, 36, 0.05, 22, "#42b6d4", 2);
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
    for (let i = 0; i < 58; i++) {if(Math.sin(i*2.4)>-.2 || Math.cos(i*2.4)<.72)continue;
      const u = i * 2.4,
        x = Math.sin(u),
        z = Math.cos(u);
      b(x * 93, -2, z * 93, 39, 23 + rand() * 22, 37, "#75ac62", 1);
      const height = 35 + rand() * 60;
      b(x * 126, 0, z * 126, 58, height, 54, "#83a3b5", 3);
      b(x * 126, height * 0.405, z * 126, 11.6, height * 0.2, 11, "#fffafa", 3);
    }
  }
  const segments: number[][] = [];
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
          b(xx, y, zz, w, 0.04, w, col, 2);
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
    b(X, 0.005, Z, 15, 0.05, 15, "#dfcfae", 2);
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
        const x = X + u * 5,
          z = Z + v * 5;
        b(x, 2, z, 0.14, 4, 0.14, trim, 2);
        b(x, 4, z, 0.61, 0.83, 0.61, night ? "#ffc43c" : cream);
        b(x, 4.59, z, 0.94, 0.4, 0.94, trim, 3);
        solid(x, z, 0.22, 0.22, 4);
      }
  }
  return a.finish(true);
}

export function neighborhood(X:number,Z:number,d:number,night:boolean){
 const a=batch(),{b,solid}=a
 b(X,-.16,Z,68,.28,68,d===4?'#82ae83':'#91c95a')
 const road=d<2?'#e8c18b':'#748894'
 for(const side of [-1,1]){
 const x=X+side*17
 b(x,.004,Z,7,.04,68,'#e7d5b2')
 b(x,.014,Z,5,.04,68,road)
 for(let j=-32;j<34;j+=4)b(x,.04,Z+j,.12,.02,1.6,cream)
 for(const z of [-28,-18,-8,10,24]){
 b(x,.005,Z+z,16,.04,2.4,'#efcb9d')
 for(const sign of [-1,1]){
 const u=x+sign*3.4
 b(u,1.8,Z+z+2,.15,3.6,.15,trim,2)
 b(u,3.7,Z+z+2,.55,.66,.55,night?'#ffc43c':cream)
 solid(u,Z+z+2,.22,.22,4)
 }
 }
 }
 b(X,.022,Z,68,.035,5,road)
 b(X,.016,Z,5,.04,68,road)
 for(const z of [-28,-21,-14,-7,7,14,21,28])for(const side of [-1,1]){
 const x=X+side*3.9
 b(x,1.5,Z+z,.36,3,.36,wood,2);b(x,3.8,Z+z,3.3,4,3.3,z>0?'#549969':'#a5c453',1);solid(x,Z+z,.4,.4,5)
 }
 return a.finish(true)
}

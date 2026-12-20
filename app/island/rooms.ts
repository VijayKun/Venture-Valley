import { batch, wood, cream, trim } from '../models'
import { homes } from './land'
import { winter } from './season'

// The outdoor rigid body remains at the porch. The cutaway uses the same
// avatar and camera, in an isolated part of the scene below the terrain.
export const roomY = -80
export const walker = { x: 0, z: 2.15, leaving: false }
export function resetRoom() {
  Object.assign(walker, { x: 0, z: 2.15, leaving: false })
}
const furniture = [
  // x, z, width, depth. Shared by furniture layout and collision.
  [-3.78, -2.47, 1.72, 1.56],
  [0, -3.07, 3.92, 0.95],
  [3.75, -2.54, 1.58, 1.55],
  [-4.2, 1.08, 1.3, 2.8],
  [4.03, 1.07, 1.46, 2.68],
] as const
function clear(x: number, z: number) {
  return (
    Math.abs(x) < 4.52 &&
    z > -3.12 &&
    z < (Math.abs(x) < 0.8 ? 3.72 : 3.03) &&
    !furniture.some(([cx, cz, w, d]) => Math.abs(x - cx) < w / 2 + 0.35 && Math.abs(z - cz) < d / 2 + 0.35)
  )
}
export function walkRoom(x: number, z: number, dt: number) {
  const speed = (dt * 3.7) / Math.max(1, Math.hypot(x, z))
  const ox = walker.x,
    oz = walker.z
  if (clear(ox + x * speed, oz)) walker.x += x * speed
  if (clear(walker.x, oz + z * speed)) walker.z += z * speed
  if (walker.z > 3.45) walker.leaving = true
  return Math.hypot(ox - walker.x, oz - walker.z)
}

export function furnish(i: number, night: boolean) {
  const { b, finish } = batch()
  const accent = homes[i].color
  const honey = '#cd9053',
    dark = '#573632',
    brass = '#e8ac54',
    linen = '#ffe5b8'
  const colors = [accent, '#cd6144', '#609678', '#edb44c', '#507392']
  const lamp = '#ffcd66'
  const block = (n: number) => furniture[n]
  // Floorboards, wainscot, exposed beams and a split entrance threshold.
  b(0, -0.22, 0, 10.35, 0.35, 7.64, dark)
  for (let j = 0; j < 23; j++)
    b(0, -0.055, (j - 11) * 0.32, 10, 0.11, 0.315, j % 3 === 0 ? '#ae7348' : '#be8153')
  for (const side of [-1, 1]) {
    b(side * 5, 1.94, 0, 0.21, 3.9, 7.45, linen)
    b(side * 4.84, 0.61, 0, 0.19, 1.22, 7.4, wood)
    b(side * 4.84, 1.26, 0, 0.27, 0.12, 7.4, trim)
    b(side * 5, 3.94, 0, 0.31, 0.21, 7.68, dark)
    b(side * 3, 0.18, 3.62, 4, 0.38, 0.2, trim)
    b(side * 3, 0.4, 3.62, 4, 0.12, 0.26, honey)
  }
  b(0, 1.95, -3.65, 10, 3.9, 0.2, linen)
  b(0, 0.65, -3.5, 10, 1.3, 0.14, wood)
  for (const x of [-4.8, -2.53, 2.53, 4.8]) b(x, 1.94, -3.46, 0.19, 3.91, 0.24, trim)
  for (const y of [1.31, 3.92]) b(0, y, -3.48, 10.26, 0.18, 0.38, dark)
  b(0, 0.015, 0.24, 5.6, 0.024, 3.6, accent)
  b(0, 0.031, 0.24, 5.32, 0.018, 3.33, linen)
  b(0, 0.046, 0.24, 5.12, 0.017, 3.14, accent)
  for (let j = -3; j <= 3; j++)
    for (const side of [-1, 1])
      b(j * 0.69, 0.063, 0.24 + side * 1.28, 0.21, 0.015, 0.21, linen, 0, 0, Math.PI / 4)
  b(0, 0.034, 3.15, 1.56, 0.06, 0.82, honey)
  for (const k of [-1, 1]) b(0.17 * k, 0.08, 3.15, 0.47, 0.04, 0.09, cream, 0, 0, k * 0.62)
  // Small landscapes above the benches.
  for(const side of [-1,1]){
    const x=side*4.83
    b(x,2.42,1.12,.12,1.39,2.17,dark)
    b(x-side*.07,2.42,1.12,.04,1.24,1.99,linen)
    b(x-side*.1,2.42,1.12,.04,1.05,1.8,'#91c5cb')
    for(let k=-1;k<2;k++) b(x-side*.14,2.17,1.12+.46*k,.04,.59+.24*Math.cos(k*3+i),.88,colors[k+3],3)
    b(x-side*.16,2.7,1.65,.27,.05,.27,'#ffcd66',2,Math.PI/2)
  }
  // Window looking out over a miniature pine ridge.
  b(0, 2.4, -3.43, 3.46, 2, 0.12, trim)
  b(0, 2.4, -3.34, 3.18, 1.76, 0.08, night?'#344570':'#91cee0')
  b(0.92, 2.82, -3.27, 0.48, 0.48, 0.07, lamp, 1)
  for (let k = -3; k <= 3; k++) {
    const h = 0.63 + Math.cos(k * 4) * 0.3
    b(k * 0.4, 1.64 + h / 2, -3.22, 0.77, h, 0.14, '#3e8576', 3)
    if (winter) b(k * 0.4, 1.68 + h * 0.69, -3.21, 0.51, h * 0.69, 0.15, cream, 3)
  }
  for (const x of [-1.6, -0.57, 0.57, 1.6]) b(x, 2.42, -3.1, 0.09, 1.86, 0.1, cream)
  b(0, 2.42, -3.1, 3.3, 0.078, 0.09, cream)
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) b(s * (1.52 + k * 0.17), 2.44, -3.01, 0.21, 2.09, 0.17, accent, 2, -s * 0.065)
    b(s * 1.71, 2.18, -2.91, 0.6, 0.1, 0.16, brass)
  }
  function plant(x: number, y: number, z: number, h = 1) {
    b(x, y + 0.19 * h, z, 0.54 * h, 0.4 * h, 0.54 * h, '#bf6144', 2)
    b(x, y + 0.37 * h, z, 0.6 * h, 0.1 * h, 0.6 * h, linen, 2)
    for (let j = 0; j < 6; j++)
      b(
        x + Math.sin(j) * 0.19 * h,
        y + (0.63 + 0.12 * Math.cos(j * 3)) * h,
        z + Math.cos(j) * 0.16 * h,
        0.31 * h,
        0.65 * h,
        0.24 * h,
        j % 2 ? '#4d9865' : '#86ae50',
        1,
        Math.sin(j) * 0.79,
      )
  }
  const [cx, cz, cw, cd] = block(1)
  b(cx, 0.51, cz, cw, 0.98, cd, wood)
  b(cx, 1.04, cz, cw + 0.14, 0.14, cd + 0.14, honey)
  for (let k = -1; k <= 1; k++) {
    b(k * 1.24, 0.53, cz + 0.5, 1.13, 0.77, 0.08, accent)
    b(k * 1.24, 0.71, cz + 0.59, 0.13, 0.13, 0.12, brass, 1)
  }
  plant(-1.54, 1.11, -2.95, 0.72)
  b(1.48, 1.35, -2.96, 0.09, 0.55, 0.09, trim)
  b(1.48, 1.77, -2.96, 0.58, 0.52, 0.58, lamp, 3)
  // Individual shop displays and cottage worktables.
  if (i === 0) {
    b(0, 1.4, -2.94, 0.68, 0.55, 0.63, accent, 1)
    b(0, 1.69, -2.94, 0.43, 0.09, 0.43, brass, 2)
    b(-0.34, 1.48, -2.94, 0.14, 0.44, 0.14, accent, 2, 0.85)
    for (const x of [-0.9, 0.84]) {
      b(x, 1.23, -2.91, 0.32, 0.24, 0.32, cream, 2)
      b(x, 1.36, -2.91, 0.26, 0.02, 0.26, wood, 2)
    }
  } else if (i === 2) {
    for (let j = 0; j < 5; j++) {
      const x = (j - 2) * 0.48
      b(x, 1.28, -2.95, 0.45, 0.36, 0.78, '#e89c42', 1)
      for (let k = -1; k <= 1; k++) b(x, 1.45, -2.95 + k * 0.17, 0.25, 0.036, 0.04, linen)
    }
  } else if (i === 4) {
    for (let k = -1; k <= 1; k++) plant(k * 0.81, 1.11, -2.98, 0.8 + 0.27 * Math.cos(k * 4))
  } else if (i === 5) {
    b(0, 1.27, -2.99, 1.5, 0.34, 0.53, trim, 1)
    b(0, 1.9, -2.99, 0.054, 1.29, 0.054, wood)
    for (let k = 0; k < 6; k++) b(0.31 - 0.052 * k, 1.5 + 0.16 * k, -2.98, 0.62 - 0.1 * k, 0.16, 0.08, cream)
    b(0.17, 2.55, -2.99, 0.36, 0.18, 0.06, '#d74f36')
  } else {
    for (let k = 0; k < 4; k++)
      b(-0.58, 1.17 + k * 0.11, -2.9, 0.92, 0.105, 0.49, i === 3 ? cream : colors[k], 0, 0, 0.18 * k)
    b(0.62, 1.15, -2.87, 0.75, 0.06, 0.5, cream, 0, 0, -0.22)
    b(0.98, 1.34, -2.99, 0.25, 0.45, 0.25, '#315065', 2)
    b(0.92, 1.71, -2.99, 0.06, 0.69, 0.06, brass, 0, 0.3)
  }
  const [sx, sz, sw, sd] = block(0)
  b(sx, 1.64, sz - 0.64, sw, 3.18, 0.17, dark)
  for (let k = 0; k < 5; k++) {
    const y = 0.18 + k * 0.76
    b(sx, y, sz - 0.17, sw, 0.12, sd * 0.73, wood)
    if (k === 4) break
    for (let j = -3; j <= 3; j++) {
      const x = sx + j * 0.206
      if (i === 2 || i === 0) {
        if (j % 2) continue
        b(x, y + 0.26, sz - 0.11, 0.34, 0.4, 0.34, colors[(k + j + 5) % 5], 2)
        b(x, y + 0.49, sz - 0.11, 0.36, 0.08, 0.36, brass, 2)
      } else {
        const h = 0.39 + 0.22 * Math.abs(Math.sin(k + j * 3))
        b(x, y + 0.06 + h / 2, sz - 0.08, 0.18, h, 0.45, i === 3 ? linen : colors[(k + j + 5) % 5])
        b(x, y + 0.2, sz + 0.16, 0.13, 0.046, 0.03, i === 3 ? accent : brass)
      }
    }
  }
  for (const s of [-1, 1]) b(sx + s * 0.84, 1.68, sz - 0.16, 0.1, 3.2, 1.16, dark)
  const [fx, fz, fw, fd] = block(2)
  if (i === 4) plant(fx, 0, fz, 2.65)
  else {
    b(fx, 1.13, fz, fw, 2.24, fd, '#95533a')
    b(fx, 0.82, fz + 0.77, 1.19, 1.47, 0.08, '#41272a')
    b(fx, 1.79, fz + 0.77, 1.68, 0.21, 0.28, honey)
    b(fx, 3.03, fz, 0.93, 1.81, 0.95, '#884333')
    for (let k = -1; k <= 1; k++) {
      b(fx + k * 0.28, 0.42, fz + 0.87, 0.27, 0.94 - 0.33 * Math.abs(k), 0.22, k === 0 ? lamp : '#ff762f', 3)
      b(fx + k * 0.3, 0.13, fz + 0.94, 0.34, 0.28, 0.3, trim, 2, 0, 0, Math.PI / 2)
    }
  }
  for (const n of [3, 4]) {
    const [x, z, w, d] = block(n),
      side = n === 3 ? -1 : 1
    if (n === 4 && i < 4) {
      b(x, 0.49, z, w, 0.95, d, accent)
      b(x, 1, z, w + 0.1, 0.14, d + 0.1, honey)
      for (let k = -1; k <= 1; k++) {
        if (i === 2) b(x, 1.22, z + k * 0.79, 0.79, 0.4, 0.6, '#fbb458', 1)
        else if (i === 0) plant(x, 1.07, z + k * 0.84, 0.68)
        else
          for (let j = 0; j < 3; j++)
            b(x, 1.14 + j * 0.12, z + k * 0.79, 0.79, 0.12, 0.54, i === 3 ? cream : colors[j], 0, 0, k * 0.1)
      }
    } else {
      const bed = i >= 4 && n === 4
      b(x, 0.27, z, w, 0.5, d, trim)
      b(x, 0.61, z, w, 0.27, d, bed ? cream : accent)
      if (!bed) b(x + side * 0.56, 1.03, z, 0.32, 1.25, d, accent)
      for (const k of [-1, 1])
        b(x, 0.94, z + k * 1.02, 0.95, 0.31, 0.57, k === 1 && bed ? accent : linen, 1, 0, -0.12, k * 0.26)
      if (bed) b(x, 0.78, z + 0.48, w + 0.04, 0.15, 1.73, accent)
    }
  }
  return finish(false).group
}

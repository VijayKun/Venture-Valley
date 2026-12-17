import { batch, wood, trim, cream } from '../models'
import { elevation, shore, pond, lake, pathDistance, homes, trails } from './land'
import { stops } from './stops'
import { winter } from './season'

const snow = '#eff7ff'
type Kit = ReturnType<typeof batch>
export function details({ b, solid, at }: Pick<Kit, 'b' | 'solid' | 'at'>) {
  let seed = 4137
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function clear(x: number, z: number, r: number) {
    return (
      pathDistance(x, z) > 2.4 + r &&
      shore(x, z) > 6 + r &&
      Math.min(pond(x, z), lake(x, z)) > r + 1 &&
      !stops.some((s) => Math.hypot(x - s.x, z - s.z) < s.radius + r) &&
      !homes.some((h) => Math.hypot(x - h.x, z - h.z) < 5 + r)
    )
  }
  function rock(x: number, z: number, w: number, h: number) {
    const y = elevation(x, z),
      angle = random() * 3
    b(x, y + h * 0.09, z, w, h, w * 0.8, random() < 0.5 ? '#85828b' : '#716968', 4, 0.11, angle)
    if (winter && w > 0.45) b(x, y + h * 0.47, z, w * 0.82, h * 0.29, w * 0.68, snow, 4, 0.11, angle)
    if (h > 1.3) {
      const dx = 0.29 * w * Math.cos(angle),
        dz = 0.29 * w * Math.sin(angle)
      b(
        x + dx,
        elevation(x + dx, z + dz) + h * 0.065,
        z + dz,
        w * 0.67,
        h * 0.71,
        w * 0.64,
        '#716e72',
        4,
        -0.28,
        angle + 0.47,
      )
    }
    if (h > 1.3) solid(x, z, w * 0.78, w * 0.65, h * 0.56, angle)
  }
  function pine(x: number, z: number, h: number) {
    const y = elevation(x, z)
    b(x, y + h * 0.34 - 0.2, z, 0.08 * h, h * 0.76, 0.08 * h, wood, 8)
    for (let j = 0; j < 4; j++) {
      const w = h * (0.61 - j * 0.092) * (0.97 + 0.09 * Math.sin(j + x)),
        a = j * 0.56 + x
      const top = y + h * (0.46 + j * 0.15)
      b(x, top, z, w, h * 0.42, w, j % 2 ? '#236353' : '#1c5047', 3, 0, a)
      for (let k = 0; k < 5; k++) {
        const ang = k * 1.257 + a
        b(
          x + Math.sin(ang) * w * 0.28,
          top - h * 0.104,
          z + Math.cos(ang) * w * 0.28,
          w * 0.29,
          h * 0.19,
          w * 0.61,
          '#19584b',
          4,
          0,
          ang,
          0.42,
        )
      }
      if (winter) b(x, top + h * 0.054, z, w * 0.84, h * 0.35, w * 0.84, snow, 3, 0, a)
    }
    solid(x, z, h * 0.081, h * 0.081, h)
  }
  // Frame the existing gate and the approach without narrowing the fountain lanes.
  for (const side of [-1, 1]) {
    const x = side * 3
    b(x, 3.53, -6.6, 0.34, 0.69, 0.34, '#ffc43c', 2)
    b(x, 3.99, -6.6, 0.62, 0.26, 0.62, trim, 3)
    b(side * 2.4, 4.08, -6.61, 0.19, 1.89, 0.19, wood, 0, -side * 0.77)
    for (const z of [8.4, 14.6]) {
      const u = side * (z < 10 ? 7.9 : 4.7)
      b(u, 0.25, z, 3.09, 0.52, 1.13, '#a76243')
      for (let j = -3; j <= 3; j++) {
        const v = u + 0.4 * j
        b(v, 0.54, z, 0.92, 0.82, 0.98, '#357657', 1)
        if (winter) b(v, 0.78, z, 0.91, 0.46, 0.97, snow, 1)
        b(v, 0.9 + random() * 0.12, z + 0.21, 0.21, 0.19, 0.22, j % 2 ? '#d94f42' : cream, 1)
      }
      solid(u, z, 3, 1, 1)
      rock(u + side * 1.68, z + 0.23, 0.68, 0.64)
    }
    if (!winter) {
      b(side * 5.2, 1.4, 10.2, 0.16, 2.8, 0.16, trim)
      b(side * 5.2, 2.66, 10.2, 0.47, 0.64, 0.47, '#ffc43c')
      b(side * 5.2, 3.08, 10.2, 0.74, 0.32, 0.74, wood, 3)
      solid(side * 5.2, 10.2, 0.25, 0.25, 2)
      for (const x of [7, 8.5, 10]) b(side * x, 0.73, 11, 0.17, 1.46, 0.17, wood)
      for (const y of [0.51, 1.1]) b(side * 8.5, y, 11, 3.12, 0.16, 0.13, wood)
      solid(side * 8.5, 11, 3.16, 0.2, 1.2)
    }
  }
  b(0, 5.13, -7, 7.93, 0.23, 1.08, trim)
  if (winter) b(0, 5.29, -7, 8, 0.14, 1.12, snow)
  b(3.94, 1.4, 8.68, 0.17, 2.8, 0.17, wood)
  solid(3.94, 8.68, 0.23, 0.23, 1.9)
  for (let i = 0; i < 3; i++) b(3.94, 2.56 - i * 0.52, 8.68, 2.35, 0.48, 0.16, wood)
  for (let j = 0; j < 12; j++) {
    for (const side of [-1, 1])
      b(
        side * (0.91 + 0.05 * Math.sin(j)),
        0.055,
        15.2 + j * 0.76,
        1.71,
        0.112,
        0.68,
        j % 2 ? '#c4b2a1' : '#d9c0a6',
        0,
        0,
        0.042 * Math.cos(j),
      )
  }
  for (const h of homes) {
    at(h.x, h.z, h.yaw)
    const y = elevation(h.x, h.z) + (h.asset === 'property-1-1' ? -1.2 : 0.48)
    b(1.64, y + 5.6, -0.77, 0.83, 3.65, 0.77, '#965741')
    for (let i = 0; i < 5; i++) b(1.64, y + 7.23 - i * 0.24, -0.77, 0.87, 0.034, 0.8, '#704438')
    b(1.64, y + 7.42, -0.77, 1, 0.21, 0.94, trim)
    if (winter) b(1.64, y + 7.56, -0.77, 1, 0.1, 0.94, snow)
  }
  at()
  // Stepped granite outcrops leave the existing switchbacks and scope clear.
  for (const [x, z, r] of [
    [-26, -58, 5],
    [20, -53, 5],
    [12, -38, 4],
    [-18, -43, 4],
    [-13, -84, 3],
    [13, -82, 3],
    [-14, -63, 3],
    [11, -66, 2.6],
    [-5, -55, 3.5],
    [-59, -45, 3.5],
  ]) {
    for (let j = -2; j <= 2; j++) {
      const u = x + j * r * 0.58,
        v = z + Math.sin(j * 2) * 1.4,
        w = r * (1 - 0.14 * Math.abs(j))
      if (clear(u, v, w * 0.55)) rock(u, v, w, w * (1.12 + random() * 0.8))
    }
  }
  for (const [x, z] of [
    [-7, -66],
    [12, -62],
    [-12, -72],
    [20, -82],
    [27, -46],
    [-25, -48],
    [1, -41],
    [-47, -14],
    [-48, -1],
    [-70, -16],
    [-72, -1],
    [-58, 7],
    [-44, 18],
    [-39, -24],
    [-81, -35],
  ]) {
    for (let i = 0; i < 4; i++) {
      const u = x + random() * 6 - 3,
        v = z + random() * 6 - 3,
        h = 2.9 + random() * 4
      if (clear(u, v, h * 0.23)) pine(u, v, h)
    }
  }
  // Side pockets along the pond loop. Rotate logs onto the local slope.
  for (const [x, z] of [
    [-52, -4],
    [-47, -12],
    [-76, -6],
    [-46, 7],
    [-56, 33],
    [-72, -31],
    [-39, -18],
    [-68, 12],
  ]) {
    if (!clear(x, z, 1.2)) continue
    const y = elevation(x, z),
      dy = elevation(x + 1, z) - elevation(x - 1, z)
    b(x, y + 0.24, z, 0.59, 2.3, 0.59, wood, 2, Math.PI / 2 + Math.atan2(dy, 2))
    solid(x, z, 2.25, 0.56, 0.64)
    for (const side of [-1, 1])
      b(x + 1.16 * side, y + 0.24 + side * dy * 0.58, z, 0.44, 0.04, 0.44, '#ddb579', 2, Math.PI / 2)
    b(x, elevation(x, z + 1) + 0.3, z + 1, 0.71, 0.71, 0.71, wood, 2)
    b(x, elevation(x, z + 1) + 0.67, z + 1, 0.67, 0.036, 0.67, winter ? snow : '#e2b584', 2)
    for (let i = 0; i < 5; i++) {
      const u = x + random() * 2 - 1,
        v = z - 0.4 - random(),
        h = 0.16 + random() * 0.31
      b(u, elevation(u, v) + h * 0.45, v, h * 0.33, h, h * 0.33, cream, 2)
      b(u, elevation(u, v) + h, v, h, h * 0.65, h, i % 2 ? '#c43d30' : '#e48145', 1)
    }
  }
  for (const trail of trails)
    for (const [x, z] of trail) {
      if (Math.hypot(x, z) < 17 || shore(x, z) < 6 || Math.min(pond(x, z), lake(x, z)) < 4) continue
      for (let i = 0; i < 6; i++) {
        const u = x + random() * 7 - 3.5,
          v = z + random() * 7 - 3.5
        if (pathDistance(u, v) < 1.74) continue
        const w = 0.1 + 0.49 * random()
        rock(u, v, w, w * 0.68)
        if (winter && i === 2) b(u, elevation(u, v) - 0.12, v, 2, 0.74, 1.53, snow, 1)
      }
    }
}

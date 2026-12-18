import { batch, cream, wood, trim } from '../models'
import { elevation, innerShore, shore, pathDistance, viewpoints } from './land'
import { winter } from './season'

type Kit = Pick<ReturnType<typeof batch>, 'at' | 'b' | 'solid'>
// Bend each trunk in local space, then fan the crowns out from its actual tip.
export function coconut({ at, b, solid }: Kit, x: number, z: number, seed: number) {
  const y = elevation(x, z),
    h = 5.2 + 1.3 * Math.sin(seed * 7.1),
    tilt = seed * 2.399
  const bend = 0.94 + 0.53 * Math.cos(seed * 3.1)
  at(x, z, tilt)
  for (let j = 0; j < 9; j++) {
    const f = j / 9,
      g = (j + 1) / 9,
      width = 0.55 - f * 0.24
    const dx = bend * (g * g - f * f)
    b(
      (bend * (g * g + f * f)) / 2,
      y + (h * (g + f)) / 2 - 0.08,
      0,
      width,
      Math.hypot(dx, h / 9) + 0.12,
      width,
      j % 2 ? '#925735' : '#ab6a42',
      2,
      -Math.atan2(dx, h / 9),
    )
  }
  const u = x + bend * Math.cos(tilt),
    v = z - bend * Math.sin(tilt)
  for (let j = 0; j < 10; j++) {
    const a = tilt + 2.4 * j,
      reach = 1.05 + 0.16 * Math.sin(j + seed),
      lift = j % 2 ? 0.26 : 0
    at(u, v, a)
    const col = ['#447f40', '#64993e', '#85b549', '#33845a'][j % 4]
    b(0, y + h + 0.27 + lift, 0.55 * reach, 0.78, 0.23, 1.65 * reach, col, 6, 0, 0, -0.53 - lift)
    b(0, y + h + 0.55 + lift * 2, 1.62 * reach, 1.06, 0.2, 1.58 * reach, col, 6, 0, 0, 0.12)
    b(0, y + h + 0.13 + lift * 2, 2.62 * reach, 0.56, 0.16, 1.47 * reach, col, 6, 0, 0, 0.65)
    if (j < 5) b(0, y + h - 0.34 - (j % 2) * 0.16, 0.4, 0.45, 0.56, 0.45, j % 2 ? '#80421e' : '#b26e29', 1)
  }
  at()
  solid(x, z, 0.65, 0.65, h)
}
export function headlands({ at, b, solid }: Kit) {
  let seed = 10903
  const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const slate = '#807985',
    granite = '#a59b94',
    snow = '#e7eff6'
  const palms = [
    [118, 117],
    [120, 120],
    [132, 111],
    [135, 109],
    [131, 105],
    [109, 90],
    [90, 94],
    [-53, 92],
    [-72, 87],
    [-83, 73],
    [49, 95],
    [68, 91],
  ]
  palms.forEach(([x, z], i) => {
    if (shore(x, z) > 1 && pathDistance(x, z) > 3) coconut({ at, b, solid }, x, z, i + 2)
  })
  // Small stands of pines and exposed rock follow the outer shoreline.
  for (let i = 0; i < 1450; i++) {
    const x = roll() * 410 - 205,
      z = roll() * 354 - 177
    if (
      innerShore(x, z) > -3 ||
      shore(x, z) < 3 ||
      pathDistance(x, z) < 4.3 ||
      viewpoints.some((p) => Math.hypot(p.x - x, p.z - z) < 17)
    )
      continue
    if (palms.some(([u, v]) => (x - u) ** 2 + (z - v) ** 2 < 12)) continue
    const y = elevation(x, z)
    const h = 1.3 + roll() * 3.6
    if (shore(x, z) < 11 || z > 75 || Math.sin(x * 0.1) + Math.sin(z * 0.14) < -0.4) {
      const w = h * 0.55
      b(x, y - 0.07, z, w * 1.6, w * 0.91, w, i % 2 ? granite : slate, 1, 0.18, i)
      if (winter) b(x, y + w * 0.26, z, w * 1.26, w * 0.42, w * 0.83, snow, 1, 0.15, i)
      if (w > 1.12) solid(x, z, w, w * 0.72, w, i)
    } else {
      b(x, y + 0.22 * h, z, 0.36, h * 0.69, 0.36, wood, 2)
      for (let j = 0; j < 3; j++) {
        const w = h * (0.75 - j * 0.15),
          top = y + h * (0.6 + j * 0.23)
        b(x, top, z, w, h * 0.66, w, i % 2 ? '#2e6957' : '#497851', 3)
        if (winter) b(x, top + 0.08 * h, z, w * 0.84, h * 0.54, w * 0.84, snow, 3)
      }
      solid(x, z, 0.53, 0.53, h)
    }
  }
  // A natural arch opens onto the water west of the forest.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = -183 + 0.32 * Math.sin(i),
        z = 16 + side * (3.7 - i * i * 0.1)
      b(x, 3.65 + i * 1.54, z, 4.6 - i * 0.32, 3.6, 3.88, i % 2 ? granite : slate, 1, side * 0.13, i)
    }
    solid(-183, 16 + side * 3.6, 3.5, 3.5, 8)
  }
  b(-183, 10.5, 16, 3.2, 2.43, 6.63, granite, 1)
  b(-183, 11.28, 16, 3.03, 0.82, 5.87, winter ? snow : '#6d9258', 1)
  // Broken lookout with a crenellated parapet.
  const y = elevation(-5, -156)
  for (let i = 0; i < 14; i++) {
    if (i === 0 || i === 13) continue
    const a = (i * Math.PI) / 7,
      x = -5 + 3 * Math.sin(a),
      z = -156 + 3 * Math.cos(a)
    const h = 5.5 + 1.6 * Math.sin(i * 0.72) + 0.65 * (i % 2)
    const base = elevation(x, z) - 1
    b(x, (base + y + h) / 2, z, 1.41, y + h - base, 0.94, i % 3 ? granite : slate, 0, 0, a)
    b(x, y + h + 0.1, z, 1.51, 0.22, 1.05, winter ? snow : cream, 0, 0, a)
    solid(x, z, 1.4, 0.89, y + h - base - 1, a)
  }
  // Windmill facing inland, with timber lattice sails.
  const mill = elevation(171, 1)
  at(171, 1, -Math.PI / 2)
  for (let j = 0; j < 8; j++) b(0, mill - 0.1 + j, 0, 5.35 - j * 0.24, 1.06, 5.35 - j * 0.24, cream, 2)
  b(0, mill - 1.1, 0, 5.65, 2.7, 5.65, slate, 2)
  b(0, mill + 1.25, 2.51, 1.52, 2.6, 0.33, trim)
  b(0, mill + 1.17, 2.7, 1.2, 2.38, 0.13, wood)
  b(0.39, mill + 1.2, 2.81, 0.13, 0.13, 0.13, '#ffcc70', 1)
  for (const side of [-1, 1]) {
    b(2.15 * side, mill + 3.85, 0, 0.32, 1.42, 0.98, trim)
    b(2.32 * side, mill + 3.85, 0, 0.06, 1.1, 0.71, '#ffcf86')
  }
  b(0, mill + 7.64, 0, 4, 0.42, 4, trim, 2)
  b(0, mill + 9, 0, 4.6, 2.95, 4.6, '#9c4134', 3)
  b(0, mill + 6.4, 1.98, 0.91, 0.91, 1.3, wood, 2, 0, 0, Math.PI / 2)
  for (let j = 0; j < 4; j++) {
    const a = (j * Math.PI) / 2 + 0.64
    const sail = (r: number, offset: number, w: number, h: number, d: number, color: string) =>
      b(
        offset * Math.cos(a) - r * Math.sin(a),
        mill + 6.4 + offset * Math.sin(a) + r * Math.cos(a),
        2.56,
        w,
        h,
        d,
        color,
        0,
        a,
      )
    sail(2.54, 0, 0.21, 5.15, 0.23, trim)
    sail(3.35, 0.55, 1, 3.45, 0.1, '#fff1ca')
    for (let i = 0; i < 5; i++) sail(1.7 + i * 0.83, 0.5, 1.21, 0.09, 0.17, wood)
  }
  at()
  solid(171, 1, 5.25, 5.25, 10)
  // A beached skiff with an amber pennant on the southeast point.
  const sand = elevation(130, 121)
  at(130, 121, -0.77)
  b(0, sand + 0.42, 0, 4.8, 1.1, 2.05, '#a85832', 1)
  for (const side of [-1, 1]) b(0, sand + 0.85, 0.67 * side, 4.14, 0.38, 0.16, cream, 0, 0, 0, 0.28 * side)
  b(0.38, sand + 2.08, 0, 0.13, 3.2, 0.13, trim, 2)
  b(1, sand + 3.45, 0, 1.14, 0.5, 0.07, '#e88632')
  for (const x of [-1, 0, 1]) b(x, sand + 0.96, 0, 0.45, 0.12, 1.44, wood)
  at()
  solid(130, 121, 4.2, 1.7, 1.2, -0.77)
}

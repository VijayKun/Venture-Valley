import { batch, wood, trim } from '../models'
import { homes, elevation } from './land'
import { treeSite, fireSite } from './season'

const snow = '#eff7ff',
  red = '#bf233b',
  gold = '#f6ac32',
  pine = '#136249',
  light = '#ffcd66'
const tau = Math.PI * 2
export const bulbs: number[] = []
export function decorations() {
  const { b, at, solid, seats, finish } = batch()
  const { x, z } = treeSite
  bulbs.length = 0
  function bulb(u: number, y: number, v: number, size = 0.115) {
    b(u, y, v, size, size, size, light, 1)
    bulbs.push(u, y, v)
  }
  function present(u: number, v: number, w: number, color: string) {
    b(u, 0.37 + w * 0.42, v, w, 0.84 * w, w, color)
    b(u, 0.37 + w * 0.86, v, w * 1.06, 0.14 * w, w * 1.06, color)
    for (const angle of [0, Math.PI / 2]) {
      b(u, 0.37 + w * 0.48, v, 0.14 * w, w, w * 1.08, gold, 0, 0, angle)
      b(u, 0.37 + w * 1.08, v, w * 0.54, w * 0.24, w * 0.19, gold, 1, 0, angle)
    }
  }
  // Radial boughs, with shorter caps so the dark hanging tips stay visible.
  function fir(cx: number, cy: number, cz: number, scale: number, grand = false) {
    b(cx, cy + 3.65 * scale, cz, 0.46 * scale, 7.3 * scale, 0.46 * scale, wood, 2)
    const count = grand ? 11 : 7
    for (let k = 0; k < count; k++) {
      const t = k / (count - 1),
        r = (2.32 - 1.95 * t) * scale,
        h = cy + (1.45 + t * 6.5) * scale
      const n = grand ? 13 : 7
      for (let j = 0; j < n; j++) {
        const a = (tau * j) / n + k * 2.4,
          s = Math.sin(a),
          c = Math.cos(a)
        const l = r * (1 + 0.07 * Math.sin(j * 19 + k)),
          u = cx + s * l * 0.48,
          v = cz + c * l * 0.48
        const width = l * 0.73 + 0.22 * scale
        b(u, h, v, width, scale * (1.14 - 0.43 * t), l * 1.36, k % 2 ? pine : '#0c493e', 1, 0, a, 0.36)
        if ((j + k) % 4 !== 0)
          b(
            u + s * l * 0.11,
            h + scale * (0.33 - 0.14 * t),
            v + c * l * 0.11,
            width * 0.86,
            0.43 * scale,
            l * 1.08,
            snow,
            1,
            0,
            a,
            0.33,
          )
        if (j % 2 === 0) {
          const d = scale * (0.405 - 0.13 * t)
          b(
            cx + s * l * 1.09,
            h - 0.43 * scale,
            cz + c * l * 1.09,
            d,
            d,
            d,
            [red, gold, '#acc9df', snow][(j / 2 + k) % 4],
            1,
          )
        }
      }
    }
    const steps = grand ? 195 : 38
    for (let i = 0; i < steps; i++) {
      const t = i / steps,
        a = t * tau * 6.5,
        r = scale * (2.52 - t * 2.11)
      const u = cx + Math.sin(a) * r,
        v = cz + Math.cos(a) * r,
        y = cy + scale * (0.99 + t * 6.85 + 0.07 * Math.sin(a * 5))
      bulb(u, y, v, grand ? 0.126 : 0.08)
      if (grand) {
        b(u, y + 0.2, v, 0.55 - 0.37 * t, 0.097, 0.065, i % 9 === 0 ? gold : red, 0, 0.1, a)
        if (i % 13 === 0) {
          b(u, y - 0.14, v, 0.022, 0.28, 0.022, gold)
          for (let k = 0; k < 3; k++) b(u, y - 0.36, v, 0.39, 0.075, 0.075, light, 0, (k * Math.PI) / 3)
        }
      }
    }
  }
  b(x, 0.22, z, 5.1, 0.22, 5.1, red, 2)
  b(x, 0.335, z, 5.16, 0.06, 5.16, gold, 2)
  b(x, 0.375, z, 5, 0.08, 5, snow, 2)
  solid(x, z, 4.2, 4.2, 2)
  fir(x, 0.4, z, 1, true)
  for (let j = 0; j < 17; j++) {
    const a = (j * tau) / 17
    present(
      x + Math.sin(a) * 2,
      z + Math.cos(a) * 2,
      0.48 + 0.21 * Math.sin(j * 4.7),
      [red, pine, '#347cb3', '#ad455c'][j % 4],
    )
  }
  for (const side of [-1, 1]) {
    fir(side * 4.6, 0.1, -7.4, 0.42)
    solid(side * 4.6, -7.4, 1.3, 1.3, 1.9)
    b(side * 4.5, 1.31, 13.32, 2.69, 0.12, 0.2, snow)
    b(side * 6.7, 3.14, 2, 3.24, 0.12, 1.9, snow, 0, 0, 0, 0.12)
    for (let i = 0; i < 5; i++) {
      const u = side * (2.44 + 0.14 * i),
        v = 15.6 + i * 2.4
      for (let j = 0; j < 8; j++) b(u, j * 0.14 + 0.07, v, 0.16, 0.146, 0.16, j % 2 ? red : snow, 2)
      for (let j = 0; j < 9; j++)
        b(
          u + side * 0.25 * (1 - Math.cos(j * 0.39)),
          1.12 + 0.25 * Math.sin(j * 0.39),
          v,
          0.17,
          0.17,
          0.17,
          j % 2 ? red : snow,
          1,
        )
    }
    // Lanterns and festoon lights between cottages
    for (const [u, v] of [
      [side * 5.2, 10.2],
      [side * 2.8, 84],
      [side * 2.48, 93],
      [side * 2.5, 79],
      [side * 3, -19],
      [side * 11, -69],
      [-60 + side * 11, -10.3],
    ]) {
      const y = elevation(u, v)
      b(u, y + 1.18, v, 0.17, 2.36, 0.17, wood, 2)
      b(u, y + 2.52, v, 0.49, 0.72, 0.49, '#ffc43c')
      b(u, y + 3, v, 0.89, 0.46, 0.89, trim, 3)
      b(u, y + 3.12, v, 0.82, 0.38, 0.82, snow, 3, 0.001, 0.785)
      bulbs.push(u, y + 2.52, v)
      solid(u, v, 0.28, 0.28, 2)
    }
    for (let j = 0; j <= 64; j++) {
      const t = j / 64,
        u = side * (18 - 6 * t),
        v = -1 + t * 18,
        y = 5.4 - 1.18 * Math.abs(Math.sin(t * tau))
      b(u, y, v, 0.05, 0.055, 0.36, trim, 0, 0, -side * 0.32)
      if (j % 2 === 0) bulb(u, y - 0.1, v, 0.16)
    }
    for (let j = 0; j < 2; j++) {
      const u = side * (6 + j * 3.4),
        v = 11.2
      for (const dx of [-1.7, 1.7]) b(u + dx, 0.7, v, 0.16, 1.45, 0.16, wood)
      for (const y of [0.51, 1.12]) b(u, y, v, 3.44, 0.15, 0.12, wood)
      b(u, 1.22, v, 3.44, 0.09, 0.18, snow)
      for (let i = 0; i < 18; i++) {
        const a = i * 0.7
        b(u - 1.7 + i * 0.2, 1.1 + 0.16 * Math.sin(a), v + 0.14 * Math.cos(a), 0.37, 0.29, 0.31, pine, 1)
        if (i % 3 === 0) bulb(u - 1.7 + i * 0.2, 1.1 + 0.16 * Math.sin(a), v + 0.28)
      }
      solid(u, v, 3.4, 0.2, 1.35)
    }
  }
  for (const home of homes) {
    const y = elevation(home.x, home.z)
    at(home.x, home.z, home.yaw)
    for (let j = 0; j < 20; j++)
      b(
        0.41 * Math.sin((j * tau) / 20),
        y + 1.83 + 0.41 * Math.cos((j * tau) / 20),
        2.94,
        0.21,
        0.23,
        0.21,
        j % 5 ? pine : red,
        1,
      )
    for (const i of [-1, 1]) b(0.14 * i, y + 1.43, 3, 0.36, 0.18, 0.13, red, 1, 0.45 * i)
  }
  // A bench faces the tree from the west, outside the footpath.
  at(-7.95, 5.28, Math.PI / 2)
  b(0, 0.59, 0, 2.4, 0.16, 0.7, wood)
  b(0, 1, -0.33, 2.4, 0.62, 0.13, wood)
  b(0, 1.36, -0.33, 2.49, 0.12, 0.18, snow)
  for (const side of [-1, 1]) b(side * 0.93, 0.34, 0, 0.19, 0.56, 0.57, trim)
  seats.push([-7.85, 5.28, Math.PI / 2, 0.26])
  solid(-7.95, 5.28, 2.4, 0.69, 1.26, Math.PI / 2)
  solid(5.7, 7.5, 1, 1, 1.9)
  at()
  const { x: cx, z: cz } = fireSite
  solid(cx, cz, 1.84, 1.84, 1)
  for (const side of [-1, 1]) {
    const u = cx + side * 2.5
    b(u, 0.32, cz, 0.63, 2.8, 0.63, wood, 2, 0, 0, 1.57)
    solid(u, cz, 0.62, 2.8, 1)
    seats.push([u, cz, (-side * Math.PI) / 2, 0.26])
  }
  return finish()
}

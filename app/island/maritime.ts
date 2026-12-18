import { batch, cream, trim, wood } from '../models'

import { steps, turn, rise, ship, tower } from './coastSites'
type Kit = Pick<ReturnType<typeof batch>, 'b' | 'solid' | 'at'>
export function lighthouse({ at, b, solid }: Kit) {
  const iron = '#29434b',
    red = '#b73e30'
  at(tower.x, tower.z)
  // Hollow masonry with inset windows, each offset from the one below.
  for (let i = 0; i < 20; i++) {
    const a = (i * Math.PI) / 10
    at(tower.x, tower.z, a)
    for (let j = 0; j < 5; j++) {
      const y = 3.3 * j,
        c = j % 2 ? red : cream
      if (i === (5 * j + 4) % 20 || i === (5 * j + 14) % 20) {
        b(0, y + 0.6, 2.9, 0.96, 1.2, 0.34, c)
        b(0, y + 2.88, 2.9, 0.96, 0.84, 0.34, c)
        b(0, y + 1.18, 2.9, 1.03, 0.12, 0.57, iron)
        b(0, y + 1.83, 2.9, 0.055, 1.3, 0.13, iron)
      } else b(0, y + 1.65, 2.9, 0.96, 3.3, 0.34, c)
    }
    b(0, 16.61, 2.97, 1.06, 0.32, 0.68, iron)
    b(0, 17.66, 2.97, 0.96, 0.095, 0.12, iron)
    if (i % 2 === 1) b(0, 18.1, 2.97, 0.12, 3.1, 0.12, iron)
  }
  at(tower.x, tower.z)
  b(0, 1.5, 3.06, 1.9, 3, 0.2, iron)
  b(0, 1.38, 3.2, 1.55, 2.76, 0.14, wood)
  b(0.51, 1.18, 3.33, 0.16, 0.16, 0.13, '#dca041', 1)
  b(0, 2.1, 3.29, 0.65, 0.65, 0.07, '#ffcd66', 2, 0, 0, Math.PI / 2)
  b(0, 0.1, 3.47, 2.2, 0.2, 0.91, '#9c9080')
  b(0, 19.59, 0, 6.65, 0.22, 6.65, iron, 2)
  b(0, 20.57, 0, 6.85, 2, 6.85, red, 3)
  b(0, 21.68, 0, 0.36, 0.74, 0.36, iron, 2)
  b(0, 17.2, 0, 1.65, 1.2, 1.65, iron, 2)
  b(0, 18.48, 0, 1.49, 1.65, 1.49, '#ffc43c', 2)
  for (const y of [17.72, 18.43, 19.22]) b(0, y, 0, 1.66, 0.09, 1.66, iron, 2)
  solid(tower.x, tower.z, 5.8, 5.8, 21)
  at()
}

// Only mounted when the visitor is inside the tower.
export function spiral() {
  const { at, b, finish } = batch()
  at(tower.x, tower.z)
  b(0, 8.3, 0, 1.1, 17, 1.1, '#384c50', 2)
  for (let i = 0; i <= steps + 18; i++) {
    const y = Math.min(i, steps) * rise
    at(tower.x, tower.z, i * turn)
    b(0, y - 0.14, 1.68, 0.66, 0.28, 2.36, i % 2 ? wood : '#b78254')
    b(-0.3, y - 0.02, 1.7, 0.04, 0.055, 2.1, '#d9ad77')
    if (i < steps) {
      b(0, y + 0.46, 0.98, 0.07, 0.94, 0.07, trim)
      b(0, y + 0.94, 0.98, 0.4, 0.085, 0.1, '#cd9041', 0, 0.9)
      if (i % 7 === 2) {
        b(0, y + 1.34, 2.55, 0.24, 0.53, 0.24, '#ffcd66', 2)
        b(0, y + 1.68, 2.55, 0.38, 0.2, 0.38, trim, 3)
      }
    }
  }
  return finish(false).group
}

export function wreck({ at, b, solid }: Kit) {
  const { x, z, deck: y } = ship
  const tar = '#422e2a',
    gold = '#dca058',
    paint = '#356568',
    canvas = '#dec096'
  at(x, z)
  for (let i = 0; i < 14; i++)
    b(
      0,
      ((i + 0.5) * y) / 14 - 0.09,
      -9.75 + i * 0.5,
      2.76,
      0.18,
      0.51,
      i % 2 ? wood : '#bd885b',
      0,
      0,
      0,
      -Math.atan(y / 7),
    )
  for (let i = -9; i < 10; i++) {
    const u = i + 0.5,
      w = 3 - Math.max(0, u - 6) * 0.56
    b(u, y - 0.1, 0, 0.985, 0.2, w * 2, i % 3 ? wood : '#ad7952')
    for (const s of [-1, 1]) {
      for (let j = 0; j < 4; j++)
        b(u, y - 0.45 - j * 0.48, s * (w - 0.15 - j * 0.18), 1.04, 0.51, 0.36, j === 1 ? paint : tar)
      if (s < 0 && Math.abs(u) < 1.51) continue
      b(u, y + 0.22, s * (w - 0.1), 0.15, 0.8, 0.16, tar)
      b(u, y + 0.58, s * (w - 0.1), 1.05, 0.12, 0.18, gold)
      if (i % 3 === 0) b(u, y - 0.46, s * w, 0.34, 0.34, 0.12, '#211d22', 2, 0, 0, Math.PI / 2)
    }
  }
  b(-8.92, 0.43, 0, 0.22, 2.71, 5.96, tar)
  b(9.85, 0.43, 0, 0.25, 2.45, 1.7, tar)
  b(9.9, 2.1, 0, 5.2, 0.18, 0.18, wood, 2, -1.24)
  // Keep swimmers outside the hull and leave a single boarding gap.
  solid(x - 8.95, z, 0.18, 6, 1.8)
  solid(x + 9.87, z, 0.2, 1.65, 1.8)
  solid(x - 1.5, z + 3, 15, 0.16, 1.9)
  solid(x - 5.22, z - 3, 7.55, 0.16, 1.9)
  solid(x + 3.72, z - 3, 4.55, 0.16, 1.9)
  for (const s of [-1, 1]) {
    solid(x + 8, z + s * 1.88, 4.57, 0.19, 1.8, s * 0.51)
    solid(x + s * 1.38, z - 6.5, 0.11, 7, 1.2)
    for (let i = 0; i < 4; i++) b(s * 1.38, 0.25 + i * 0.43, -9.94 + i * 2.23, 0.16, 1, 0.16, tar, 2)
    b(s * 1.38, 1.41, -6.5, 0.1, 0.11, 7.25, wood, 0, 0, 0, -0.19)
  }
  // Leave a continuous walking lane from the gangway to the chest.
  const mastOffset = 1.3
  at(x, z + mastOffset)
  for (const [u, h] of [
    [-3, 11],
    [4, 7],
  ]) {
    b(u, y + h / 2, 0, 0.35, h, 0.35, tar, 2)
    solid(x + u, z + mastOffset, 0.49, 0.49, h)
    b(u, y + h - 2, 0, 6, 0.19, 0.2, wood, 0, 0.08)
    for (let i = -5; i <= 5; i++) {
      if (i === 3 || i === -4) continue
      const len = h * 0.31 * (1 - 0.17 * ((i + 5) % 3))
      b(u + i * 0.46, y + h - 2 - len / 2 + i * 0.038, 0.15, 0.47, len, 0.08, canvas, 0, 0.025, 0, 0.12)
    }
    for (const s of [-1, 1])
      b(
        u + s * 1.92,
        y + h * 0.39,
        0,
        0.046,
        Math.hypot(3.84, h * 0.78),
        0.046,
        tar,
        0,
        s * Math.atan2(3.84, h * 0.78),
      )
  }
  // Faded colours and a skull-and-crossbones pennant, visible from both sides.
  b(-1.4, 11.52, 0, 3.1, 1.59, 0.08, '#212331')
  for (const s of [-1, 1]) {
    b(-1.55, 11.81, 0.053 * s, 0.72, 0.59, 0.08, cream, 1)
    for (const side of [-1, 1]) {
      b(-1.55 + side * 0.14, 11.8, 0.1 * s, 0.14, 0.16, 0.05, tar)
      b(-1.55, 11.21, 0.06 * s, 1.05, 0.09, 0.05, cream, 0, side * 0.43)
    }
  }
  at(x, z)
  for (const v of [-1.7, 1.7]) {
    b(-7.94, 2.21, v, 1.6, 1.76, 1.66, paint)
    b(-7.94, 3.15, v, 1.79, 0.16, 1.81, tar)
    b(-7.12, 2.43, v, 0.06, 0.58, 0.84, '#ffcd66')
    solid(x - 7.94, z + v, 1.6, 1.66, 3.2)
  }
  for (const [u, v] of [
    [-5, -2],
    [6, 1.94],
    [2, 2],
  ]) {
    b(u, 1.88, v, 1, 1.1, 1, wood, 2)
    for (const k of [1.54, 2.22]) b(u, k, v, 1.04, 0.1, 1.04, tar, 2)
    solid(x + u, z + v, 1, 1, 2.4)
  }
  b(-5.8, 1.72, 0, 1.59, 0.75, 1, tar)
  for (const side of [-0.55, 0.55]) b(-5.8 + side, 1.72, 0, 0.12, 0.79, 1.04, gold)
  for (let i = 0; i < 13; i++)
    b(-6.4 + i * 0.1, 2.11, Math.sin(i) * 0.24, 0.29, 0.24, 0.32, i % 4 ? '#ffc43c' : '#75dec9', 1)
  solid(x - 5.8, z, 1.58, 1, 2.4)
  at()
}

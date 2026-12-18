import { useFrame } from '@react-three/fiber'
import { useLayoutEffect } from 'react'
import { animals, prepareAnimals } from './wildlife'
import { living } from './living'
import { usePieces } from './Residents'
import { elevation } from './land'
import type { Solid } from '../models'

export function Fauna({ walls }: { walls: Solid[] }) {
  const { meshes, at, part: p, reset, finish } = usePieces()
  useLayoutEffect(() => prepareAnimals(walls), [walls])
  useFrame(() => {
    reset()
    const t = living.reduced ? 0 : living.time
    for (const a of animals) {
      if (!a.active) continue
      const { x, z, yaw, phase, state, kind } = a
      const fox = kind === 'fox',
        cat = kind === 'cat',
        bird = kind === 'bird',
        rabbit = kind === 'rabbit'
      const quiet = state === 'sleep' || state === 'hide' || state === 'rest'
      const stroke = state === 'pet' || state === 'stretch'
      const motion = living.reduced ? 0 : a.move
      const hop = (rabbit || bird) && !a.arc ? Math.abs(Math.sin(phase)) * motion * 0.22 : 0
      const y = elevation(x, z) + (Math.hypot(x, z) < 11.5 ? 0.12 : 0)
      const cream = '#fff2d1',
        black = '#30232b'
      const fur =
        a.stop.id === 'silver-fox'
          ? '#9baac8'
          : fox
            ? '#df6227'
            : cat
              ? '#be7c4c'
              : rabbit
                ? '#ceac93'
                : '#556582'
      at(x, y + 0.012, z, yaw)
      p(0, 0, 0, bird ? 0.44 : 0.77, 0.021, bird ? 0.51 : 1, '#897f79', 1)
      if (bird) {
        const lift = a.arc * 2.8
        at(x, y + lift + hop, z, yaw)
        p(0, 0.23, 0, 0.37, 0.34, 0.56, cream, 1)
        p(0, 0.38, 0.18, 0.33, 0.32, 0.35, fur, 1)
        p(0, 0.34, 0.43, 0.065, 0.06, 0.25, '#eb9c42')
        p(0, 0.22, -0.28, 0.18, 0.07, 0.26, black, 0, 0, 0.32)
        for (let side = -1; side <= 1; side += 2) {
          p(0.11 * side, 0.4, 0.28, 0.055, 0.055, 0.055, black, 1)
          p(0.08 * side, 0.09, 0, 0.032, 0.16, 0.032, '#e88337')
          p(
            side * (0.15 + 0.21 * a.arc),
            0.26,
            0,
            0.15 + 0.38 * a.arc,
            0.12,
            0.4,
            fur,
            1,
            side * Math.sin(t * 13) * a.arc,
          )
        }
        continue
      }
      const size = rabbit ? 0.72 : cat ? 0.85 : 1
      const base = (quiet ? 0.23 : stroke ? 0.37 : 0.43) + 0.012 * Math.sin(t * 3)
      const tilt = fox && a.react > living.time ? 0.26 : stroke ? -0.15 : 0
      const step = Math.sin(phase) * motion
      const head = (quiet ? 0.39 : stroke ? 0.52 : 0.72) + 0.02 * Math.sin(t * 2)
      const tail = cat ? 0.42 * Math.sin(t * 2) : 0.18 * Math.sin(t * 2)
      at(x, y + hop, z, yaw)
      function ball(
        u: number,
        v: number,
        r: number,
        w: number,
        h: number,
        d: number,
        col: string,
        roll = 0,
        pitch = 0,
      ) {
        p(u * size, v * size, r * size, w * size, h * size, d * size, col, 1, roll, pitch)
      }
      ball(0, base, 0, 0.61, 0.56, stroke ? 1.02 : 0.87, fur, 0, stroke ? 0.2 : 0)
      ball(0, base, 0.23, 0.49, 0.49, 0.44, cream)
      for (let j = 0; j < 4; j++) {
        const side = j % 2 ? 1 : -1,
          front = j < 2 ? 1 : -1
        ball(
          0.18 * side,
          quiet ? 0.11 : 0.18,
          front * 0.24 + side * front * step * 0.09,
          0.17,
          quiet ? 0.17 : 0.35,
          0.21,
          fox ? black : cream,
          0,
          0.52 * step * side * front,
        )
      }
      if (rabbit) ball(0, base, -0.41, 0.32, 0.32, 0.32, cream)
      else {
        ball(
          0.14 * Math.sin(tail),
          base + 0.18,
          -0.55,
          cat ? 0.18 : 0.37,
          cat ? 0.69 : 0.82,
          cat ? 0.17 : 0.37,
          fur,
          tail,
          -0.76,
        )
        ball(
          0.33 * Math.sin(tail),
          base + 0.46,
          -0.8,
          cat ? 0.17 : 0.29,
          0.29,
          cat ? 0.16 : 0.3,
          cream,
          tail,
          -0.76,
        )
      }
      at(x + 0.34 * size * Math.sin(yaw), y + hop + head * size, z + 0.34 * size * Math.cos(yaw), yaw)
      ball(0, 0, 0, 0.75, 0.64, 0.64, fur, tilt)
      for (let side = -1; side <= 1; side += 2) {
        const ear = side * (rabbit ? 0.18 + 0.22 * Math.pow(Math.sin(4 * t), 8) : 0.38) + tilt
        ball(0.21 * side, rabbit ? 0.46 : 0.27, 0, 0.22, rabbit ? 0.72 : 0.42, 0.18, fur, -ear)
        ball(0.21 * side, rabbit ? 0.45 : 0.27, 0.051, 0.13, rabbit ? 0.53 : 0.28, 0.14, '#f19b91', -ear)
        ball(
          0.15 * side,
          0.03 + tilt * side * 0.16,
          0.272,
          0.077,
          quiet || stroke ? 0.025 : 0.115,
          0.065,
          black,
        )
        if (!quiet && !stroke)
          ball(0.15 * side, 0.057 + tilt * side * 0.16, 0.3, 0.025, 0.027, 0.024, '#ffffff')
        ball(0.088 * side, -0.1, 0.263, 0.23, 0.19, fox ? 0.35 : 0.19, cream)
        if (cat) ball(0.084 * side, 0.2, 0.217, 0.047, 0.14, 0.06, '#754431', side * 0.24)
      }
      ball(0, -0.067, fox ? 0.457 : 0.36, 0.102, 0.075, 0.076, fox ? black : '#864541')
    }
    finish()
  })
  return meshes
}

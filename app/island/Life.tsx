import {climate} from './sky'
import {living} from './living'
import * as T from 'three'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { control, useWorld } from '../data'
import { homes, elevation } from './land'
import { winter } from './season'

export function Life() {
  const haze = useRef<T.InstancedMesh>(null!),
    birds = useRef<T.InstancedMesh>(null!),
    prints = useRef<T.InstancedMesh>(null!)
  const stamp = useMemo(() => new T.Object3D(), [])
  const trail = useMemo(
    () => ({ x: 0, z: 0, i: 0, points: Array.from({ length: 22 }, () => ({ x: 0, y: 0, z: 0, a: 0, t: -10 })) }),
    [],
  )
  useFrame(({ clock }) => {
    const t = living.reduced ? 0 : clock.elapsedTime
    function place(
      mesh: T.InstancedMesh,
      i: number,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      yaw = 0,
      roll = 0,
    ) {
      stamp.position.set(x, y, z)
      stamp.scale.set(w, h, d)
      stamp.rotation.set(0, yaw, roll)
      stamp.updateMatrix()
      mesh.setMatrixAt(i, stamp.matrix)
    }
    let n = 0
    for (const h of homes) {
      if(living.reduced || (h.x-control.x)**2+(h.z-control.z)**2>4900) continue
      const x = h.x + 1.64 * Math.cos(h.yaw) - 0.77 * Math.sin(h.yaw),
        z = h.z - 0.77 * Math.cos(h.yaw) - 1.64 * Math.sin(h.yaw)
      for (let i = 0; i < 6; i++) {
        const a = (i / 6 + t * 0.16) % 1,
          r = (0.33 + a) * Math.sin(a * Math.PI)
        place(
          haze.current,
          n++,
          x + a * a * (2+climate.wind*2),
          elevation(h.x, h.z) + (h.asset === 'property-1-1' ? 6.37 : 8.07) + 4 * a,
          z + 0.2 * Math.sin(i + t),
          r,
          r,
          r,
        )
      }
    }
    for (let i = 0; i < 9; i++) {
      const x = -59 + 17 * Math.sin(t * 0.037 + i),
        z = -9 + 12 * Math.cos(i * 1.3)
      place(haze.current, n++, x, 0.62, z, 11, 0.51, 3.5)
    }
    haze.current.count=n
    haze.current.instanceMatrix.needsUpdate = true
    for (let i = 0; i < 8; i++) {
      const side = i % 2 ? 1 : -1,
        j = Math.floor(i / 2),
        a = t * 0.084 + j * 0.079
      place(
        birds.current,
        i,
        36 * Math.sin(a) + side * 0.39,
        25 + j * 0.6,
        44 * Math.cos(a) + j * 1.6,
        0.94,
        0.094,
        0.34,
        0,
        side * Math.sin(t * 5 + j) * 0.5,
      )
    }
    birds.current.instanceMatrix.needsUpdate = true
    if (!winter) return
    const { x, z } = control,
      dx = x - trail.x,
      dz = z - trail.z,
      d = Math.hypot(dx, dz)
    if (d > 0.59) {
      const { swimming, ride, panel } = useWorld.getState()
      if (d < 1.8 && !swimming && !ride && !panel && Math.hypot(x, z) > 15) {
        const side = trail.i % 2 ? 0.14 : -0.14
        const u = x + (side * dz) / d,
          v = z - (side * dx) / d
        Object.assign(trail.points[trail.i++ % 22], {
          x: u,
          y: elevation(u, v) + 0.02,
          z: v,
          a: Math.atan2(dx, dz),
          t,
        })
      }
      trail.x = x
      trail.z = z
    }
    n = 0
    for (const p of trail.points) {
      const f = 1 - (t - p.t) / 6
      if (f > 0) place(prints.current, n++, p.x, p.y, p.z, 0.18 * f, 0.038, 0.31 * f, p.a)
    }
    prints.current.count = n
    prints.current.instanceMatrix.needsUpdate = true
  })
  return (
    <>
      <instancedMesh ref={haze} args={[undefined, undefined, 51]} frustumCulled={false}>
        <dodecahedronGeometry args={[0.5]} />
        <meshBasicMaterial transparent opacity={0.095} depthWrite={false} color="#e7effa" />
      </instancedMesh>
      <instancedMesh ref={birds} args={[undefined, undefined, 8]} frustumCulled={false}>
        <octahedronGeometry args={[0.55]} />
        <meshBasicMaterial color="#394354" />
      </instancedMesh>
      {winter && (
        <instancedMesh ref={prints} args={[undefined, undefined, 22]} frustumCulled={false}>
          <dodecahedronGeometry args={[0.5]} />
          <meshStandardMaterial color="#94acc4" transparent opacity={0.56} depthWrite={false} />
        </instancedMesh>
      )}
    </>
  )
}

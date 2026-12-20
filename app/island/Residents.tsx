import {useMoment} from './moments'
import { climate } from './sky'
import { animals, clear } from './wildlife'
import * as T from 'three'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { control as c, useWorld } from '../data'
import { homes, elevation } from './land'
import { living as w, simulate, porches, stalls } from './living'
import { dusk } from '../Lighting'
import { winter } from './season'

// One dynamic instance buffer per shape, including all the small moving parts.
export function usePieces() {
  const box = useRef<T.InstancedMesh>(null!),
    round = useRef<T.InstancedMesh>(null!),
    glow = useRef<T.InstancedMesh>(null!)
  const tools = useMemo(() => {
    const obj = new T.Object3D(),
      color = new T.Color()
    const origin = new T.Vector3()
    let yaw = 0,
      s = 0,
      k = 1
    function at(x: number, y: number, z: number, a = 0) {
      origin.set(x, y, z)
      yaw = a
      s = Math.sin(a)
      k = Math.cos(a)
    }
    function part(
      x: number,
      y: number,
      z: number,
      a: number,
      b: number,
      d: number,
      tint: string,
      type = 0,
      roll = 0,
      pitch = 0,
      turn = 0,
    ) {
      const mesh = (type === 2 ? glow : type === 1 ? round : box).current
      obj.position.set(origin.x + k * x + s * z, origin.y + y, origin.z + k * z - s * x)
      obj.rotation.set(pitch, yaw + turn, roll, 'YXZ')
      obj.scale.set(a, b, d)
      obj.updateMatrix()
      mesh.setMatrixAt(mesh.count, obj.matrix)
      mesh.setColorAt(mesh.count++, color.set(tint))
    }
    const refs = [box, round, glow]
    function reset() {
      for (const ref of refs) ref.current.count = 0
    }
    function finish() {
      for (const ref of refs) {
        const m = ref.current
        m.visible = !!m.count
        if (m.count) {
          m.instanceMatrix.needsUpdate = true
          if (m.instanceColor) m.instanceColor.needsUpdate = true
        }
      }
    }
    return { at, part, reset, finish }
  }, [])
  return {
    ...tools,
    meshes: (
      <>
        <instancedMesh ref={box} args={[undefined, undefined, 128]} frustumCulled={false}>
          <boxGeometry />
          <meshStandardMaterial />
        </instancedMesh>
        <instancedMesh ref={round} args={[undefined, undefined, 256]} frustumCulled={false}>
          <dodecahedronGeometry args={[0.5]} />
          <meshStandardMaterial flatShading />
        </instancedMesh>
        <instancedMesh ref={glow} args={[undefined, undefined, 48]} frustumCulled={false}>
          <boxGeometry />
          <meshBasicMaterial />
        </instancedMesh>
      </>
    ),
  }
}
export function Residents() {
  const { at, part: p, reset, finish, meshes } = usePieces()
  const next = useRef(0)
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      w.reduced = motion.matches
    }
    sync()
    motion.addEventListener('change', sync)
    const local = location.hostname === '127.0.0.1' || location.hostname === 'localhost'
    if (local)
      Object.assign(window, {
        islandLab: {
          w,
          climate,
          look(yaw: number, pitch: number) {
            c.angle = yaw
            c.pitch = pitch
            c.intro = 0
          },
          animals,
          clear,
          porches,
          stalls,
          go(x: number, z: number, yaw = 0) {
            c.warp = [x, z, yaw]
          },
        },
      })
    return () => {
      motion.removeEventListener('change', sync)
      Reflect.deleteProperty(window, 'islandLab')
    }
  }, [])
  useFrame((_, dt) => {
    if (document.hidden) return
    const state = useWorld.getState()
    w.low = state.quality === 'Low'
    simulate(dt, state.minutes, state.night, c.x, c.z)
    if (w.time < next.current) return
    next.current = w.time + 1 / (w.low ? 12 : 24)
    reset()
    const t = w.reduced ? 0 : w.time
    for (let i = 0; i < homes.length; i++) {
      const h = homes[i]
      if ((h.x - c.x) ** 2 + (h.z - c.z) ** 2 > 2304) continue
      at(h.x, elevation(h.x, h.z), h.z, h.yaw)
      const target = useMoment.getState().id === porches[i].id ? 1.48 : 0
      const angle = w.doors[i] = w.reduced ? target : T.MathUtils.damp(w.doors[i],target,9,w.low?1/12:1/24)
      // Pivot outward around the left hinge.
      const sin = Math.sin(angle),
        cos = Math.cos(angle)
      function door(x: number, y: number, a: number, b: number, d: number, col: string, type = 0, depth = d*.55) {
        p(-0.78 + x * cos - depth*sin, y, 2.84 + x * sin + depth*cos, a, b, d, col, type, 0, 0, -angle)
      }
      door(0.78, 1.25, 1.56, 2.5, 0.045, '#81462e')
      door(0.78, 0.73, 1.25, 0.93, 0.09, '#aa6141')
      door(0.78, 1.79, 1.15, 0.76, 0.105, w.home[i] && w.night ? '#ffe591' : '#b5d3cf', 2)
      door(0.78, 1.79, 0.075, 0.81, 0.14, '#f6d8aa')
      door(0.78, 1.79, 1.22, 0.07, 0.14, '#f6d8aa')
      if(winter){
        for(let j=0;j<16;j++){
          const a=j*Math.PI/8
          door(.78+.41*Math.sin(a),1.83+.41*Math.cos(a),.22,.22,.2,j%4?'#136249':'#bf233b',1,.18)
        }
        for(const side of [-1,1])door(.78+side*.14,1.43,.35,.18,.15,'#bf233b',1,.24)
      }
      door(1.34, 1, 0.16, 0.16, 0.23, '#ffda83', 1)
      for (const side of [-1, 1]) {
        door(0.78 + side * 0.5, 1.8, 0.16, 0.78, 0.13, h.color)
        p(1.2 * side, 2.19, 2.85, 0.22, 0.34, 0.23, dusk.value > 0.45 ? '#fff1af' : '#e39a38', 2)
      }
    }
    for (let i = 0; i < 2; i++) {
      const x = stalls[i].x
      if ((c.x - x) ** 2 + (c.z - 2) ** 2 > 1024) continue
      at(x, 0, 2)
      for (let j = -1; j <= 1; j++) {
        const tint = (j + w.display + 1) % 3 === 0 ? '#db6449' : j === 0 ? '#edb14d' : '#57a998'
        p(j * 0.39, 1.36, 0.48, 0.28, 0.26, 0.21, tint, 0, 0, i ? -0.16 : 0)
        p(j * 0.39, 1.43, 0.6, 0.16, 0.09, 0.05, '#fff5d7', 1)
        if (!i) p(j * 0.39, 1.53, 0.47, 0.24, 0.12, 0.2, winter ? '#fff4da' : tint, 1)
      }
      p(-0.91, 1.48, 0.42, 0.19, 0.46, 0.2, dusk.value > 0.45 ? '#fff3ab' : '#d99534', 2)
      if (!w.open[i]) continue
      const wave = !w.reduced && w.time - w.greet[i] < 2
      const bob = 0.018 * Math.sin(t * 2 + i)
      const turn = w.close[i]
        ? Math.max(-0.65, Math.min(0.65, Math.atan2(c.x - x, c.z - 1)))
        : 0.29 * Math.sin(t * 0.7 + i)
      const shirt = i ? '#286956' : '#b34b47',
        skin = i ? '#a96545' : '#f2b77d'
      at(x + 0.32 * Math.sin(t * 0.28 + i), 0.12 + bob, 0.97, turn)
      p(0, 0.85, 0, 0.66, 0.88, 0.49, shirt, 1)
      p(0, 1.47, 0, 0.76, 0.74, 0.68, skin, 1)
      p(0, 1.64, -0.09, 0.81, 0.63, 0.68, '#58352a', 1)
      p(0, 1.79, 0, 0.89, 0.41, 0.79, shirt, 1)
      p(0, 1.73, 0, 0.86, 0.12, 0.75, '#ffdfaf', 1)
      p(0.09, 2, 0, 0.19, 0.19, 0.19, '#fff9df', 1)
      p(0, 1.17, 0, 0.7, 0.15, 0.59, '#ffcd7d', 1)
      for (let side = -1; side <= 1; side += 2) {
        p(0.14 * side, 1.46, 0.307, 0.062, 0.098, 0.062, '#371f22', 1)
        p(0.14 * side, 0.32, 0, 0.22, 0.6, 0.24, '#49353e')
        const up = wave && side === 1
        p(side * 0.39, up ? 1.22 : 0.92, 0.07, 0.2, 0.49, 0.2, shirt, 1, up ? -0.66 : 0.28 * side)
        p(side * (up ? 0.56 + 0.07 * Math.sin(t * 10) : 0.4), up ? 1.45 : 0.74, 0.14, 0.2, 0.22, 0.2, skin, 1)
      }
    }
    finish()
  })
  return meshes
}

import { useFrame } from '@react-three/fiber'
import { useRef, useMemo, useEffect } from 'react'
import * as T from 'three'
import { useMoment, motion, swing, snowSite } from './moments'
import { batch, wood, trim } from '../models'
import { winter, treeSite } from './season'
import { control } from '../data'

function SnowFriend() {
  const friend = useMoment((s) => s.friend)
  const parts = useMemo(() => {
    const { b, finish } = batch()
    const { stage, hat, face, scarf } = friend
    const snow = '#f1faff',
      wool = ['#cf2342', '#228479', '#e6a02d'][scarf]
    for (const [i, y, w] of [
      [0, 0.73, 1.46],
      [1, 1.53, 1.14],
      [2, 2.19, 0.89],
    ]) {
      const built = i < stage
      b(
        built ? 0 : (i - 1) * 0.88,
        built ? y : w * 0.31,
        built ? 0 : 0.23 * Math.sin(i * 2),
        built ? w : w * 0.67,
        built ? w : w * 0.67,
        built ? w : w * 0.67,
        snow,
        1,
      )
    }
    if (stage >= 2) {
      for (const i of [-1, 1]) b(0.81 * i, 1.64, 0, 0.07, 1.04, 0.08, wood, 2, -i * 1.04)
      b(0, 1.89, 0, 1, 0.19, 1, wool, 2)
      b(0.24, 1.58, 0.54, 0.22, 0.67, 0.1, wool, 0, 0.22)
    }
    if (stage === 3) {
      for (const i of [-1, 1])
        b(0.17 * i, 2.27, 0.38, face === 1 ? 0.17 : 0.09, face === 1 ? 0.052 : 0.1, 0.1, trim, 1, i * 0.32)
      for (let i = -2; i < 3; i++)
        b(i * 0.076, 2.001 + (face === 2 ? 0 : 0.016 * i * i), 0.36, 0.052, 0.054, 0.062, trim, 1)
      b(0, 2.11, 0.55, 0.2, 0.55, 0.2, '#e47619', 3, 0, 0, 1.57)
      b(0, 2.54, 0, 1.13, 0.12, 1.13, hat ? snow : trim, 2)
      b(0, 2.79, 0, 0.77, 0.63, 0.77, hat ? wool : trim, hat === 2 ? 3 : hat === 1 ? 1 : 2)
      b(0, 2.65, 0, 0.79, 0.14, 0.79, wool, 2)
      if (hat) b(0, 3.1, 0, 0.23, 0.23, 0.23, snow, 1)
    }
    return finish().group
  }, [friend])
  useEffect(
    () => () => {
      parts.traverse((o) => {
        if (o instanceof T.InstancedMesh) {
          o.dispose()
          o.material.dispose()
        }
      })
    },
    [parts],
  )
  return <primitive object={parts} position={[snowSite.x, 0.13, snowSite.z]} />
}
function Lantern() {
  const ref = useRef<T.Group>(null!),
    elapsed = useRef(0)
  useFrame((_, dt) => {
    const t = (elapsed.current += Math.min(0.06, dt))
    const x = treeSite.x + 2.56 + Math.sin(t * 0.83) * 0.63,
      y = 1.1 + 1.9 * t,
      z = treeSite.z + 2 - t * 0.49
    ref.current.position.set(x, y, z)
    ref.current.rotation.z = Math.cos(t) * 0.12
    if (control.view) control.view.look = [x, y, z]
    if (t > 8) {
      control.view = null
      useMoment.setState({ flying: false })
    }
  })
  return (
    <group ref={ref}>
      <mesh>
        <cylinderGeometry args={[0.35, 0.25, 0.81, 8]} />
        <meshBasicMaterial color="#ffb047" />
      </mesh>
      {[-1, 1].map((i) => (
        <mesh key={i} position-y={i * 0.39}>
          <cylinderGeometry args={[i > 0 ? 0.36 : 0.26, i > 0 ? 0.36 : 0.26, 0.062, 8]} />
          <meshBasicMaterial color="#d9522b" />
        </mesh>
      ))}
      <pointLight color="#ff9f38" intensity={3} distance={3.5} />
    </group>
  )
}
function Marshmallow() {
  const ref = useRef<T.Group>(null!),
    material = useRef<T.MeshStandardMaterial>(null!)
  useFrame(({ clock }, dt) => {
    const m = motion
    if (m.pushing) m.heat = Math.min(1, m.heat + Math.min(dt, 0.08) / 9)
    ref.current.position.set(-3.1, 21 + (m.pushing ? 1.44 : 2.08) + 0.04 * Math.sin(clock.elapsedTime * 3), -73)
    material.current.color
      .set(m.heat < 0.55 ? '#fffaf1' : '#eda542')
      .lerp(
        new T.Color(m.heat < 0.55 ? '#eda542' : '#372221'),
        m.heat < 0.55 ? m.heat / 0.55 : (m.heat - 0.55) / 0.45,
      )
  })
  return (
    <group ref={ref} rotation-z={0.4}>
      <mesh position-x={-1.23} rotation-z={1.57}>
        <cylinderGeometry args={[0.036, 0.04, 2.65, 6]} />
        <meshStandardMaterial color={wood} />
      </mesh>
      <mesh rotation-z={1.57}>
        <cylinderGeometry args={[0.23, 0.23, 0.48, 14]} />
        <meshStandardMaterial ref={material} />
      </mesh>
    </group>
  )
}
export function Moments() {
  const pivot = useRef<T.Group>(null!)
  const { id, flying, roast } = useMoment()
  useFrame((_, delta) => {
    const m = motion,
      dt = Math.min(delta, 0.05)
    if (id === 'forest-swing') {
      m.velocity +=
        (-3.18 * Math.sin(m.angle) - m.velocity * 0.36 + (m.pushing ? 0.57 * Math.sign(m.velocity || 1) : 0)) * dt
      m.angle = T.MathUtils.clamp(m.angle + dt * m.velocity, -0.51, 0.51)
      if (Math.abs(m.angle) >= 0.51) m.velocity *= -0.82
      m.seat[1] = swing.z - 3.06 * Math.sin(m.angle)
      m.seat[3] = 0.26 + 3.06 * (1 - Math.cos(m.angle))
    }
    pivot.current.rotation.x = m.angle
  }, -1)
  return (
    <>
      <group ref={pivot} position={[swing.x, 3.66, swing.z]}>
        {[-0.55, 0.55].map((x) => (
          <mesh key={x} position={[x, -1.54, 0]}>
            <cylinderGeometry args={[0.028, 0.028, 3.08, 6]} />
            <meshStandardMaterial color="#ae8451" />
          </mesh>
        ))}
        <mesh position-y={-3.06}>
          <boxGeometry args={[1.36, 0.14, 0.56]} />
          <meshStandardMaterial color={wood} />
        </mesh>
      </group>
      {winter && <SnowFriend />}
      {flying && <Lantern />}
      {roast && <Marshmallow />}
    </>
  )
}

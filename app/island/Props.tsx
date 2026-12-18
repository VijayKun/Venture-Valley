import {occurring,climate} from './sky'
import {encounters} from './living'
import * as T from 'three'
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { control as c, useWorld } from '../data'
import { batch, wood, cream, trim } from '../models'
import { trailRig } from '../TrailRig'
import {winter} from './season'
import { useMoment } from './moments'
import { elevation } from './land'
import { stops, Stop } from './stops'

const nearby = [...stops,...encounters]
function buildStaticProps() {
 const { b, at, finish } = batch()
 for (const stop of stops) {
  const y = elevation(stop.x, stop.z)
  const yaw = stop.yaw ?? 0
  if (stop.kind === 'sign') {
   at(stop.x, stop.z, yaw)
   b(0, y + 0.72, 0, 0.16, 1.44, 0.16, wood)
   b(0, y + 1.24, 0.04, 1.25, 0.64, 0.12, '#be8453')
   b(0, y + 1.24, 0.11, 1.08, 0.48, 0.03, cream)
   if(winter){
    b(0,y+1.67,.04,1.36,.082,.2,'#ebf5ff')
    for(let j=0;j<3;j++)b(0,y+1.17+j*.08,.16,.45-.092*j,.176,.055,'#166858',3)
    for(const side of [-1,1])b(side*.365,y+1.24,.15,.094,.094,.05,'#bf233b',1)
   }
   b(0, y + 1.6, 0.04, 1.32, 0.09, 0.16, trim)
  } else if (stop.kind === 'guestbook') {
   at(stop.x, stop.z, yaw)
   b(0, y + 0.56, 0, 0.15, 1.12, 0.15, wood)
   b(0, y + 0.06, 0, 0.44, 0.12, 0.44, trim)
   b(0, y + 1.13, 0, 0.72, 0.09, 0.54, wood, 0, 0, 0, -0.35)
   b(0, y + 1.19, 0.02, 0.54, 0.06, 0.38, cream, 0, 0, 0, -0.35)
  } else if (stop.id === 'beach-telescope') {
   at(stop.x, stop.z, 0)
   for (const a of [0, 2.094, 4.188]) {
    b(0.18 * Math.sin(a), y + 0.64, 0.18 * Math.cos(a), 0.08, 1.34, 0.08, wood, 0, 0.18 * Math.cos(a), 0, -0.18 * Math.sin(a))
   }
   b(0, y + 1.26, 0, 0.22, 0.14, 0.22, trim, 2)
   b(0, y + 1.38, 0.14, 0.2, 0.92, 0.2, '#d89b38', 2, 0, 0, 1.42)
   b(0, y + 1.44, 0.58, 0.26, 0.18, 0.26, '#f4c65c', 2, 0, 0, 1.42)
  } else if (stop.id === 'beach-shell') {
   at(stop.x, stop.z, 0.6)
   b(0, y + 0.14, 0, 0.54, 0.28, 0.48, '#fff1db', 1)
   b(0.14, y + 0.16, 0.08, 0.36, 0.2, 0.32, '#f5c7b2', 1)
  } else if (stop.id === 'forest-lily') {
   at(stop.x, stop.z, 0)
   b(0, y + 0.07, 0, 1.05, 0.08, 1.05, '#3b8c59', 2)
   for (let j = 0; j < 6; j++) {
    const a = (j * Math.PI) / 3
    b(0.2 * Math.sin(a), y + 0.22, 0.2 * Math.cos(a), 0.22, 0.24, 0.36, j % 2 ? '#fff8e8' : '#ffe4ec', 1, 0, a, 0.35)
   }
   b(0, y + 0.25, 0, 0.2, 0.18, 0.2, '#ffd052', 1)
  } else if (stop.id === 'forest-honey') {
   at(stop.x, stop.z, 0.4)
   b(0, y + 0.22, 0, 0.62, 0.38, 0.62, '#5a9447', 1)
   for (const [dx, dz, h] of [[0, 0, 0.62], [-0.18, 0.15, 0.52], [0.2, -0.1, 0.56]]) {
    b(dx, y + h * 0.5, dz, 0.07, h, 0.07, '#4d7f3e')
    b(dx, y + h + 0.08, dz, 0.26, 0.24, 0.26, '#ffcf54', 1)
   }
  } else if (stop.id === 'forest-bell') {
   at(stop.x, stop.z, -0.4)
   b(0, y + 0.22, 0, 0.66, 0.36, 0.66, '#487f52', 1)
   for (const [dx, dz, h] of [[0, 0, 0.66], [-0.16, -0.12, 0.54], [0.18, 0.14, 0.58]]) {
    b(dx, y + h * 0.5, dz, 0.06, h, 0.06, '#3b6d49')
    b(dx, y + h + 0.05, dz, 0.22, 0.26, 0.22, '#86b5ff', 3)
   }
  } else if (stop.id === 'forest-deck') {
   at(stop.x, stop.z, 0)
   b(0, y + 0.72, 0, 0.18, 1.44, 0.18, wood)
   b(0, y + 1.56, 0, 0.36, 0.38, 0.36, '#ffcd66', 1)
   b(0, y + 1.82, 0, 0.48, 0.18, 0.48, trim, 3)
  } else if (stop.id === 'forest-cabin') {
   at(stop.x, stop.z, 0.11)
   b(0, y + 0.52, 0, 0.14, 1.04, 0.14, wood)
   b(0, y + 1.06, 0, 0.52, 0.08, 0.4, '#8d6442', 0, 0, 0, -0.22)
   b(0, y + 1.11, 0, 0.36, 0.03, 0.28, '#fff7dc', 0, 0, 0, -0.22)
  } else if (stop.id === 'hills-cairn') {
   at(stop.x, stop.z, 0.2)
   b(0, y + 0.22, 0, 0.96, 0.44, 0.88, '#877c77', 1)

  }
 }
 return finish(false)
}

function GuideCharacter({ speaking }: { speaking: boolean }) {
 const rig = useMemo(
  () =>
   trailRig({
    id: 'guide',
    name: 'Welcome Village',
    founder: 'Isla',
    accessory: 'Scarf',
    shirt: winter?'#a0273c':'#19796a',
    hair: '#813923',
    cut: 'Bun',
    slot: 1,
   },false,winter),
  [],
 )
 useEffect(() => () => rig.dispose(), [rig])
 const wave = useRef(-20)
 const inside = useRef(false)
 useFrame(({ clock }, dt) => {
  const dx = c.x - 3
  const dz = c.z - 3.55
  const r = Math.hypot(dx, dz)
  const t = clock.elapsedTime
  rig.blink(t)
  if (r < 4.5 && !inside.current) {
   wave.current = t
   inside.current = true
  }
  if (r > 6.2) inside.current = false
  const greeting = !speaking && t - wave.current < 1.85
  const target = r < 6.5 ? Math.atan2(dx, dz) : 0.32 * Math.sin(t * 0.65)
  const diff = target - rig.root.rotation.y
  rig.root.rotation.y += Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-dt * 6))
  rig.root.scale.y = 1 + 0.012 * Math.sin(t * 2.4)
  rig.head.rotation.z = speaking ? 0.065 * Math.sin(t * 8) : 0.026 * Math.sin(t)
  rig.head.rotation.y = r > 5 ? 0.22 * Math.sin(t * 1.2) : 0
  rig.head.rotation.x = speaking ? 0.055 * Math.sin(t * 11) : 0
  rig.mouth.scale.y = speaking ? 1.65 + 1.2 * Math.sin(t * 22) : 1
  rig.right.rotation.z = T.MathUtils.damp(
   rig.right.rotation.z,
   greeting ? 2.4 + 0.32 * Math.sin(t * 14) : 0.16,
   10,
   dt,
  )
  rig.left.rotation.x = T.MathUtils.damp(
   rig.left.rotation.x,
   speaking ? -0.95 + 0.3 * Math.sin(t * 6) : -0.12,
   8,
   dt,
  )
  rig.left.rotation.z = -0.14
 })
 return <primitive object={rig.root} position={[3, 0.045, 3.55]} />
}

function FirefliesAndEmbers() {
 const embers = useRef<T.InstancedMesh>(null!)
 const fireflies = useRef<T.InstancedMesh>(null!)
 const dummy = useMemo(() => new T.Object3D(), [])
 const hillY = useMemo(() => elevation(-3, -73), [])

 useFrame(({ clock }) => {
  const t = climate.reduced ? 0 : clock.elapsedTime
  const night = useWorld.getState().night
  if (embers.current) {
   embers.current.visible = Math.hypot(c.x + 3, c.z + 73) < 48
   if (embers.current.visible) {
    for (let i = 0; i < 12; i++) {
     const life = (t * 0.42 + i / 12) % 1
     dummy.position.set(
      -3 + Math.sin(i * 2.1 + t * 2) * (0.28 + life * 0.35),
      hillY + 0.55 + life * 2.1,
      -73 + Math.cos(i * 1.7 + t * 1.8) * (0.28 + life * 0.35),
     )
     dummy.scale.setScalar((1 - life) * 0.11)
     dummy.updateMatrix()
     embers.current.setMatrixAt(i, dummy.matrix)
    }
    embers.current.instanceMatrix.needsUpdate = true
   }
  }
  if (fireflies.current) {
   fireflies.current.visible = night && occurring('fireflies') && Math.hypot(c.x + 60, c.z + 8) < 55
   if (fireflies.current.visible) {
    for (let i = 0; i < 18; i++) {
     const a = i * 2.3 + t * 0.25
     const r = 6 + (i % 5) * 2.4
     dummy.position.set(
      -60 + Math.cos(a) * r + Math.sin(t + i) * 0.7,
      0.95 + 0.55 * Math.sin(t * 1.4 + i * 1.9),
      -8 + Math.sin(a) * r + Math.cos(t * 0.8 + i) * 0.7,
     )
     dummy.position.toArray(climate.lights,i*3)
     dummy.scale.setScalar(0.103 + 0.045 * Math.sin(t * 3 + i * 2))
     dummy.updateMatrix()
     fireflies.current.setMatrixAt(i, dummy.matrix)
    }
    fireflies.current.instanceMatrix.needsUpdate = true
   }
  }
 })

 return (
  <>
   <instancedMesh ref={embers} args={[undefined, undefined, 12]} frustumCulled={false}>
    <dodecahedronGeometry args={[1, 0]} />
    <meshBasicMaterial color="#ffbc59" />
   </instancedMesh>
   <instancedMesh ref={fireflies} args={[undefined, undefined, 18]} frustumCulled={false}>
    <dodecahedronGeometry args={[1, 0]} />
    <meshBasicMaterial color="#e7ff9a" />
   </instancedMesh>
  </>
 )
}

function Cairn() {
 const count = useMoment(s=>s.stones)
 const levels = [
  [0.56,0.68,0.34,'#a59083'],[0.85,0.56,0.28,'#65787a'],[1.09,0.44,0.23,'#cdc5ac'],
  [1.28,0.33,0.18,'#937969'],[1.44,0.21,0.15,'#e6b865']
 ] as const
 return <group position={[1.5,elevation(1.5,-78),-78]}>
  {levels.slice(0,count).map(([y,w,h,color],i)=>
   <mesh key={i} position={[i%2?-.018:.02,y,0]} rotation-y={i*1.7} scale={[w,h,w*.9]}>
    <icosahedronGeometry args={[.51,1]}/><meshStandardMaterial flatShading color={color}/>
   </mesh>)}
 </group>
}

export function IslandProps({
 speaking,
 onNear,
}: {
 speaking: boolean
 onNear: (stop: Stop | null) => void
}) {
 const built = useMemo(buildStaticProps, [])
 const lastId = useRef('')

 useEffect(
  () => () => {
   built.group.traverse(o => {
    if (o instanceof T.InstancedMesh) {
     o.dispose()
     o.material.dispose()
    } else if (o instanceof T.Mesh) {
     o.geometry.dispose()
     o.material.dispose()
    }
   })
  },
  [built],
 )

 useFrame(() => {
  const s = useWorld.getState()
  if (s.swimming || s.ride || s.sit) {
   if (lastId.current) {
    lastId.current = ''
    onNear(null)
   }
   return
  }
  let best: Stop | null = null
  // Use the same distances for the prompt and the E/F handlers. A small
  // re-entry margin keeps a stationary player on a boundary from flickering.
  let bestDist = s.seat?Math.hypot(c.x-s.seat[0],c.z-s.seat[1]):Infinity
  for (const stop of nearby) {
   const d = Math.hypot(c.x - stop.x, c.z - stop.z)
   const current=lastId.current===stop.id
   if (stop.radius>0 && d <= stop.radius-(current?0:.065) && d < bestDist) {
    best = stop
    bestDist = d
   }
  }
  const nextId = best?.id || ''
  if (nextId !== lastId.current) {
   lastId.current = nextId
   onNear(best)
  }
 })

 return (
  <>
   <primitive object={built.group} />
   <Cairn/>
   <GuideCharacter speaking={speaking} />
   <FirefliesAndEmbers />
  </>
 )
}

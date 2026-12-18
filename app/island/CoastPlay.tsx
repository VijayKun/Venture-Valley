import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as T from 'three'
import { control } from '../data'
import { steps, turn, rise, tower } from './coastSites'
import { spiral } from './maritime'
import { useMoment } from './moments'

const climb = { step: 0, direction: 0, pan: 0 }
function Stairwell() {
  const room = useMemo(spiral, [])
  useEffect(
    () => () =>
      room.traverse((o) => {
        if (o instanceof T.InstancedMesh) {
          o.dispose()
          o.material.dispose()
        }
      }),
    [room],
  )
  return <primitive object={room} />
}
export function CoastDetails() {
  const inside = useMoment((s) => s.id === 'tower-stairs')
  const lid = useRef<T.Group>(null!)
  useFrame((_, dt) => {
    const state = useMoment.getState()
    lid.current.rotation.x = T.MathUtils.damp(lid.current.rotation.x, state.chest ? 1.84 : 0, 7, dt)
    if (state.id !== 'tower-stairs') return
    const delta = Math.min(dt, 0.05)
    if (climb.step >= steps && Math.abs(climb.direction) === 2)
      climb.pan += Math.sign(climb.direction) * delta * 1.55
    if (Math.abs(climb.direction) === 1)
      climb.step = T.MathUtils.clamp(climb.step + delta * climb.direction * 5, 0, steps)
    const a = turn * climb.step
    const top = T.MathUtils.smoothstep(climb.step, steps - 4, steps)
    // Walk around the lamp instead of turning the camera into its solid core.
    const bearing = 1.1 + Math.atan2(Math.sin(climb.pan), Math.cos(climb.pan))
    const arc = a + bearing * top
    const radius = 1.86 + 1.01 * top
    const x = tower.x + radius * Math.sin(arc),
      z = tower.z + radius * Math.cos(arc)
    const y = 1.54 + rise * climb.step
    const view = arc + 2.12 * (1 - top)
    const camera = (control.view ??= { pos: [0, 0, 0], look: [0, 0, 0], hidePlayer: true })
    camera.pos[0] = x
    camera.pos[1] = y
    camera.pos[2] = z
    camera.look[0] = x + Math.sin(view)
    camera.look[1] = y - 0.34 * top
    camera.look[2] = z + Math.cos(view)
  }, -1)
  return (
    <>
      {inside && <Stairwell />}
      <group ref={lid} position={[16.2, 2.12, 111.52]}>
        <mesh position={[0, 0.15, -0.52]}>
          <boxGeometry args={[1.65, 0.32, 1.06]} />
          <meshStandardMaterial color="#80432c" />
        </mesh>
        {[-0.55, 0.55].map((x) => (
          <mesh key={x} position={[x, 0.15, -0.52]}>
            <boxGeometry args={[0.12, 0.36, 1.09]} />
            <meshStandardMaterial color="#e8b758" />
          </mesh>
        ))}
      </group>
    </>
  )
}

function move(dir: number) {
  if (Math.abs(dir) === 2) climb.pan += Math.sign(dir) * 0.15
  else climb.step = T.MathUtils.clamp(climb.step + dir, 0, steps)
  climb.direction = dir
}
function stop() {
  climb.direction = 0
}
function StairControls() {
  const [level, setLevel] = useState(0)
  useEffect(() => {
    const bindings: Record<string, number> = {
      KeyW: 1,
      ArrowUp: 1,
      KeyS: -1,
      ArrowDown: -1,
      KeyA: 2,
      ArrowLeft: 2,
      KeyD: -2,
      ArrowRight: -2,
    }
    const down = (e: KeyboardEvent) => {
      const dir = bindings[e.code]
      if (!dir || e.altKey || e.metaKey || e.ctrlKey || (Math.abs(dir) === 2 && climb.step < steps)) return
      e.preventDefault()
      if (!e.repeat) move(dir)
    }
    const up = (e: KeyboardEvent) => {
      if (bindings[e.code] === climb.direction) stop()
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', stop)
    const timer = setInterval(() => setLevel(Math.floor(climb.step)), 90)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', stop)
      clearInterval(timer)
      Object.assign(climb, { step: 0, direction: 0, pan: 0 })
    }
  }, [])
  const action = (name: string, key: string, dir: number) => (
    <button
      className={dir === 1 ? 'primaryBtn' : ''}
      style={{ touchAction: 'none', userSelect: 'none' }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        move(dir)
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
      onClick={(e) => {
        if (e.detail === 0) {
          move(dir)
          stop()
        }
      }}
    >
      {name} <kbd>{key}</kbd>
    </button>
  )
  return (
    <>
      <small>{level === steps ? 'Lantern room' : 'Hold to climb · ' + level + ' / ' + steps}</small>
      <div className="cardActions">
        {action('Down', 'S', -1)}
        {level === steps ? (
          <>
            {action('Left', 'A', 2)}
            {action('Right', 'D', -2)}
          </>
        ) : (
          action('Up', 'W', 1)
        )}
      </div>
    </>
  )
}

export function CoastControls({ towerMode, close }: { towerMode: boolean; close: () => void }) {
  const chest = useMoment((s) => s.chest)
  return (
    <div className="isleSceneCard playPad">
      <div className="cardTop">
        <strong>{towerMode ? 'Lighthouse' : 'The Salt Sparrow'}</strong>
        <button onClick={close}>
          Exit <kbd>E</kbd>
        </button>
      </div>
      {towerMode ? (
        <StairControls />
      ) : (
        <>
          {chest && (
            <p>
              Under the coins, a salt-stained note reads “We took the last boat at dawn. Keep the light
              burning for us.”
            </p>
          )}
          <button className="primaryBtn" onClick={() => useMoment.setState({ chest: !chest })}>
            {chest ? 'Close chest' : 'Open chest'}
          </button>
        </>
      )}
    </div>
  )
}

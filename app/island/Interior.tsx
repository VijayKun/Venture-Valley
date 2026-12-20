import {useWorld} from '../data'
import { useEffect, useMemo } from 'react'
import * as T from 'three'
import { useMoment } from './moments'
import { furnish, roomY } from './rooms'

function Room({ index }: { index: number }) {
  const night=useWorld(s=>s.night)
  const mesh = useMemo(() => furnish(index,night), [index,night])
  useEffect(
    () => () =>
      mesh.traverse((o) => {
        if (o instanceof T.InstancedMesh) {
          o.dispose()
          o.material.dispose()
        }
      }),
    [mesh],
  )
  return (
    <group position-y={roomY}>
      <mesh>
        <boxGeometry args={[48, 42, 48]} />
        <meshBasicMaterial side={T.BackSide} color="#183239" fog={false} />
      </mesh>
      <pointLight position={[0, 4, 1]} color="#ffdaaa" intensity={19} distance={10} />
      <primitive object={mesh} />
    </group>
  )
}
export function Interior() {
  const index = useMoment((s) => s.room)
  return index >= 0 ? <Room index={index} /> : null
}

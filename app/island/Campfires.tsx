import * as T from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { control } from '../data'
import { batch } from '../models'
import { elevation } from './land'
import { winter, fireSite } from './season'
import { dusk } from '../Lighting'

const summit = { x: -3, z: -73 }
const sites = winter ? [summit, fireSite] : [summit]
export function hearths({ at, b }: Pick<ReturnType<typeof batch>, 'at' | 'b'>) {
  for (const { x, z } of sites) {
    const y = elevation(x, z)
    at(x, z)
    b(0, y + 0.04, 0, 2, 0.1, 2, '#423737', 2)
    for (let j = 0; j < 13; j++) {
      const a = (j * 2 * Math.PI) / 13,
        r = 1 + 0.09 * Math.sin(j * 5)
      b(
        r * Math.sin(a),
        y + 0.14,
        r * Math.cos(a),
        0.61,
        0.49 + 0.1 * Math.sin(j * 2),
        0.52,
        ['#8f817c', '#64585a', '#727078'][j % 3],
        4,
        0.18,
        a,
      )
      b(0.47 * Math.sin(a), y + 0.19, 0.42 * Math.cos(a), 0.18, 0.15, 0.27, j % 3 ? '#ffcd66' : '#ad3412', 4, 0, a)
      b(0.73 * Math.cos(a), y + 0.12, 0.76 * Math.sin(a), 0.11, 0.12, 0.42, '#50332a', 4, 0, j)
    }
    for (let i = 0; i < 6; i++) {
      const a = i * 1.67,
        side = (i % 2 ? 1 : -1) * 0.21,
        h = y + 0.24 + i * 0.044
      at(x + Math.cos(a) * side, z - Math.sin(a) * side, a)
      b(0, h, 0, 0.28, 1.56, 0.28, '#683a28', 2, 0, 0, Math.PI / 2)
      for (const s of [-1, 1]) {
        b(0, h, s * 0.69, 0.29, 0.21, 0.29, '#322426', 2, 0, 0, Math.PI / 2)
        b(0, h, s * 0.802, 0.205, 0.023, 0.205, '#ad6d42', 2, 0, 0, Math.PI / 2)
      }
    }
  }
  at()
}

// A single instanced mesh for all flame tongues. Warp only the upper rings.
export function Campfires() {
  const fire = useRef<T.InstancedMesh>(null!),
    lamp = useRef<T.PointLight>(null!)
  const uniforms = useMemo(() => ({ time: { value: 0 } }), [])
  const stamp = useMemo(() => new T.Object3D(), [])
  useFrame(({ clock }) => {
    uniforms.time.value = clock.elapsedTime
    const t = clock.elapsedTime
    let nearest = Infinity,
      n = 0
    for (const { x, z } of sites) {
      const d = Math.hypot(control.x - x, control.z - z),
        y = elevation(x, z)
      if (d < nearest) {
        lamp.current.position.set(x, y + 1.3, z)
        nearest = d
      }
      if (d > 60) continue
      for (let j = 0; j < 13; j++) {
        const a = j * 2.4,
          r = 0.53 * (j / 13) ** 0.7
        const h = (1.31 - r * 1.59) * (0.92 + 0.12 * Math.sin(t * 5.3 + j * 7) + 0.09 * Math.sin(t * 8 + j))
        stamp.position.set(x + r * Math.sin(a), y + 0.32 + h * 0.5, z + r * Math.cos(a))
        stamp.scale.set(0.54 - r * 0.43, h, 0.48 - r * 0.35)
        stamp.rotation.y = a
        stamp.updateMatrix()
        fire.current.setMatrixAt(n++, stamp.matrix)
      }
    }
    fire.current.count = n
    fire.current.instanceMatrix.needsUpdate = true
    lamp.current.intensity =
      (6 + 12 * dusk.value) *
      (1 + 0.085 * Math.sin(t * 6.3) + 0.058 * Math.sin(t * 17)) *
      (1 - T.MathUtils.smoothstep(nearest, 13, 32))
  })
  return (
    <>
      <pointLight ref={lamp} color="#ff7928" distance={7} />
      <instancedMesh ref={fire} args={[undefined, undefined, 26]} frustumCulled={false}>
        <cylinderGeometry args={[0.015, 0.5, 1, 7, 6]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={`
    varying float heat;
    uniform float time;
    void main(){
     vec3 p=position;
     float h=p.y+.5;
     float phase=instanceMatrix[3].x*11.+instanceMatrix[3].z*6.;
     float a=time*4.+phase-h*5.;
     p.xz*=1.+.61*sin(h*3.8);
     p.xz+=h*h*vec2(.43*sin(a)+.17*sin(a*1.64),.34*cos(a*.93));
     heat=h+.12*sin(phase+time*3.)-.27*length(instanceMatrix[1].xyz);
     gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
    }`}
          fragmentShader={`
     varying float heat;
     void main(){
      vec3 hot=mix(vec3(1.,.94,.39),vec3(1.,.33,.014),smoothstep(-.12,.52,heat));
      gl_FragColor=vec4(mix(hot,vec3(1.,.054,.006),smoothstep(.5,.99,heat)),1.);
      #include <colorspace_fragment>
     }`}
        />
      </instancedMesh>
    </>
  )
}

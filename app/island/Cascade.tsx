import * as T from 'three'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { dusk } from '../Lighting'
import { climate } from './sky'
import { control } from '../data'

// A single indexed surface for the two rows of spillways. The vertical
// drop grows quadratically with travel time, while outward speed decays.
function ribbons() {
  const positions: number[] = [],
    uv: number[] = [],
    index: number[] = []
  for (const [n, r, reach, top, bottom] of [
    [9, 1.27, 1.84, 2.08, 0.83],
    [6, 0.62, 1.02, 3.12, 2.08],
  ]) {
    for (let i = 0; i < n; i++) {
      const start = positions.length / 3
      for (let j = 0; j <= 10; j++) {
        const t = j / 10,
          radius = r + (reach - r) * (1 - (1 - t) ** 2)
        for (let k = 0; k <= 4; k++) {
          const angle = ((i + (k - 2) * (0.166 - 0.032 * t)) * Math.PI * 2) / n
          positions.push(
            Math.sin(angle) * radius,
            top + 0.14 * t - (top - bottom + 0.17) * t * t,
            Math.cos(angle) * radius,
          )
          uv.push(k / 4, t)
          if (j && k) {
            const a = start + j * 5 + k
            index.push(a - 6, a - 5, a, a - 6, a, a - 1)
          }
        }
      }
    }
  }
  return {
    positions: new Float32Array(positions),
    uv: new Float32Array(uv),
    index: new Uint16Array(index),
  }
}
export default function Cascade() {
  const water = useMemo(ribbons, [])
  const material = useRef<T.ShaderMaterial>(null!)
  const foam = useRef<T.InstancedMesh>(null!)
  const stamp = useMemo(() => new T.Object3D(), [])
  const uniforms = useMemo(() => ({ flow: { value: 0 }, night: dusk }), [])
  useFrame(({ clock }) => {
    if (control.x ** 2 + control.z ** 2 > 60 ** 2) return
    const time = climate.reduced ? 0 : clock.elapsedTime
    material.current.uniforms.flow.value = time
    material.current.uniforms.night.value = dusk.value
    for (let i = 0; i < 90; i++) {
      const upper = i >= 54,
        n = upper ? 6 : 9
      const angle =
        ((Math.floor(i / 6) + ((i % 6) - 2.5) * 0.109) * Math.PI * 2) / n
      const phase = (time * 1.65 + i * 0.618) % 1
      const spray = i % 3 === 0
      const radius =
        (upper ? 1.02 : 1.84) +
        (spray ? 0.19 * phase : 0.025 * Math.sin(time * 3 + i))
      const size = spray
        ? 0.085 * (1 - phase)
        : (0.23 + 0.04 * Math.cos(i + time * 4)) * (upper ? 0.78 : 1)
      stamp.position.set(
        Math.sin(angle) * radius,
        (upper ? 2.085 : 0.84) + (spray ? phase * (1 - phase) * 0.85 : 0),
        Math.cos(angle) * radius,
      )
      stamp.rotation.y = angle
      stamp.scale.set(size * 1.4, size * 0.7, size)
      stamp.updateMatrix()
      foam.current.setMatrixAt(i, stamp.matrix)
    }
    foam.current.instanceMatrix.needsUpdate = true
  })
  return (
    <>
      <mesh>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[water.positions, 3]}
          />
          <bufferAttribute attach="attributes-uv" args={[water.uv, 2]} />
          <bufferAttribute attach="index" args={[water.index, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          side={T.DoubleSide}
          vertexShader={`varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
          fragmentShader={`varying vec2 v;uniform float flow,night;
    void main(){
     float stripe=sin(v.x*28.+sin(v.y*7.-flow*4.));
     float glint=smoothstep(.67,1.,sin(18.*v.y-flow*9.+stripe*1.5))*smoothstep(.12,.9,stripe);
     float edge=smoothstep(.39,.5,abs(v.x-.5));
     vec3 c=mix(vec3(.13,.61,.77),vec3(.53,.92,.95),.34+.22*stripe+.36*v.y);
     c=mix(c,vec3(.90,1.,1.),clamp(edge+.58*glint+smoothstep(.78,1.,v.y),0.,1.));
     gl_FragColor=vec4(c*(1.-night*.33),1.);
    }`}
        />
      </mesh>
      <instancedMesh ref={foam} args={[undefined, undefined, 90]}>
        <icosahedronGeometry args={[0.5]} />
        <meshStandardMaterial color="#dcfbff" flatShading />
      </instancedMesh>
    </>
  )
}

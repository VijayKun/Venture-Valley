import {useMoment} from './moments'
import {climate} from './sky'
import * as T from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { control, useWorld } from '../data'
import { dusk } from '../Lighting'
import { treeSite, fireSite } from './season'
import { bulbs } from './decorations'

function Particles({ snow = false }: { snow?: boolean }) {
  const indoors=useMoment(s=>s.room>=0)
  const geo = useRef<T.BufferGeometry>(null!)
  const positions = useMemo(() => {
    if (!snow) return new Float32Array([...bulbs, treeSite.x, 9, treeSite.z, fireSite.x, 1, fireSite.z])
    const points = new Float32Array(3 * 1600)
    let seed = 132
    for (let i = 0; i < points.length; i++) points[i] = (seed = (seed * 16807) % 2147483647) / 2147483647
    return points
  }, [snow])
  const uniforms = useMemo(
    () => ({ time: { value: 0 }, night: dusk, drift:climate.drift, center: { value: new T.Vector3() }, pixels: { value: 720 } }),
    [],
  )
  const coarse = useMemo(() => matchMedia('(pointer: coarse)').matches, [])
  const avg = useRef(0.017)
  useFrame(({ camera, gl, size }, dt) => {
    if(!climate.reduced)uniforms.time.value += Math.min(0.06, dt)
    uniforms.center.value.copy(camera.position)
    uniforms.pixels.value = gl.getPixelRatio() * size.height
    if (snow) {
      avg.current += (Math.min(dt, 0.1) - avg.current) * 0.025
      const low = useWorld.getState().quality === 'Low' || avg.current > 0.034
      const goal = climate.reduced?0:Math.round(climate.snow*(low?280:coarse?540:1150))
      const n = geo.current.drawRange.count
      geo.current.setDrawRange(0, Number.isFinite(n) ? n + T.MathUtils.clamp(goal - n, -4, 4) : goal)
    }
  })
  return (
    <points visible={!indoors} frustumCulled={false} renderOrder={4}>
      <bufferGeometry ref={geo}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <shaderMaterial
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={snow ? T.NormalBlending : T.AdditiveBlending}
        defines={snow ? { FLAKES: 1 } : {}}
        vertexShader={`
    uniform float time,night,pixels,drift;
    uniform vec3 center;
    varying float alpha,angle;
    void main(){
     vec3 p=position;
     float seed=fract(sin(dot(p,vec3(19.,57.,283.)))*952.1);
     angle=seed*6.28+time*(seed-.5);
     #ifdef FLAKES
      p=p*vec3(32.,18.,32.)+vec3(drift+.65*sin(time*.51+seed*25.),-time*(.54+seed*.73),.24*cos(angle));
      p=mod(p-center+vec3(16.,9.,16.),vec3(32.,18.,32.))-vec3(16.,9.,16.)+center;
     #endif
     vec4 v=viewMatrix*vec4(p,1.);
     float d=max(.1,-v.z);
     gl_Position=projectionMatrix*v;
     #ifndef FLAKES
      gl_Position.z-=.00032*gl_Position.w;
     #endif
     #ifdef FLAKES
      gl_PointSize=clamp(pixels*(.021+.044*seed)/d,1.4,8.);
      alpha=.93*smoothstep(.55,2.,d)*(1.-smoothstep(9.,16.,length(p-center)));
     #else
      gl_PointSize=clamp(pixels*(p.y>8.9?4.2:1.4)/d,2.,150.);
      alpha=(.14+.66*night)*(.78+.22*sin(time*1.65+seed*24.))*(1.-smoothstep(54.,105.,d));
     #endif
    }`}
        fragmentShader={`
    varying float alpha,angle;
    void main(){
     vec2 v=gl_PointCoord-.5;
     #ifdef FLAKES
      v=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*v;
      gl_FragColor=vec4(.93,.97,1.,alpha*(1.-smoothstep(.13,.48,length(v*vec2(1.,1.46)))));
     #else
      gl_FragColor=vec4(1.,.64,.19,alpha*pow(max(0.,1.-2.*length(v)),3.));
     #endif
    }`}
      />
    </points>
  )
}

export function WinterEffects() {
  const star = useMemo(() => {
    const s = new T.Shape()
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5,
        r = i % 2 ? 0.35 : 0.8
      if (i === 0) s.moveTo(0, r)
      else s.lineTo(Math.sin(a) * r, Math.cos(a) * r)
    }
    s.closePath()
    return s
  }, [])
  const fairy = useRef<T.PointLight>(null!),
    top = useRef<T.Mesh>(null!)
  useFrame(() => {

    fairy.current.intensity = 5 + 28 * dusk.value
    top.current.rotation.y = Math.atan2(control.x - treeSite.x, control.z - treeSite.z)
  })
  return (
    <>
      <mesh ref={top} position={[treeSite.x, 9, treeSite.z]}>
        <extrudeGeometry
          args={[star, { depth: 0.12, bevelThickness: 0.04, bevelSize: 0.045, bevelSegments: 1 }]}
        />
        <meshBasicMaterial color="#ffcf42" />
      </mesh>
      <pointLight ref={fairy} color="#ffaf4b" position={[treeSite.x, 3, treeSite.z + 0.6]} distance={10} />

      <Particles />
      <Particles snow />
    </>
  )
}

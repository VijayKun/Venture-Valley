import * as T from 'three'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { control, useWorld } from '../data'
import type { Solid } from '../models'
import { elevation } from './land'
import { climate, occurring, wonders } from './sky'
import type { Stop } from './stops'
import type { Dispatch } from 'react'

// Keep the actual visible streak and its discovery target in the same coordinate system.
export function Wonders({ walls, witness }: { walls: Solid[]; witness: Dispatch<Stop> }) {
  const sky = useRef<T.Mesh>(null!)
  const uniforms = useMemo(() => ({ time: { value: 0 }, strength: { value: 0 } }), [])
  const streak = useRef<T.Mesh>(null!)
  const temp = useMemo(
    () => ({
      point: new T.Vector3(),
      screen: new T.Vector3(),
      hit: new T.Vector3(),
      ray: new T.Ray(),
      boxes: walls
        .filter((w) => w[4] > 1.5 && w[2] < 30)
        .map(([x, z, w, d, h]) => {
          const y = elevation(x, z)
          return new T.Box3(
            new T.Vector3(x - w / 2, y, z - d / 2),
            new T.Vector3(x + w / 2, y + h, z + d / 2),
          )
        }),
      seen: 0,
      id: '',
      done: new Set<string>(),
    }),
    [walls],
  )
  useFrame(({ camera }, dt) => {
    const c = climate
    const aurora = occurring('aurora'),
      fall = occurring('star') || occurring('shower')
    sky.current.visible = aurora
    streak.current.visible = false
    const id = c.event
    if (!id || id === 'visitor' || c.age < 0 || document.hidden) {
      temp.seen = 0
      return
    }
    const point = temp.point
    let visible = false
    if (aurora) {
      const u = (sky.current.material as T.ShaderMaterial).uniforms
      u.time.value = c.reduced ? 0 : c.age
      u.strength.value = Math.min(1, c.age / 3, (c.duration - c.age) / 3)
      sky.current.position.copy(camera.position)
      point.copy(camera.position)
      point.y += 32
      point.z -= 70
      visible = u.strength.value > 0.35
    } else if (fall) {
      const index = Math.floor(c.age / 2)
      const f = (c.age % 2) / (c.reduced ? 1.95 : 1.46)
      visible = f < 1 && (index === 0 || id === 'shower')
      if (visible) {
        const travel = c.reduced ? 0.48 : f
        point.copy(camera.position)
        point.x += -20 + travel * 40 + 9 * Math.sin(index * 4)
        point.y += 39 - travel * 17 + 6 * Math.sin(index)
        point.z -= 70
        streak.current.position.copy(point)
        streak.current.visible = true
        const s = Math.sin(f * Math.PI)
        streak.current.scale.set(9 * s, 0.22 * s, 0.22 * s)
        visible = s > 0.25
      }
    } else if (occurring('fireflies') && Math.hypot(control.x + 60, control.z + 8) < 24) {
      for (let i = 0; i < c.lights.length; i += 3) {
        point.fromArray(c.lights, i)
        const screen = temp.screen.copy(point).project(camera)
        if (
          Math.abs(screen.x) < 0.86 &&
          Math.abs(screen.y) < 0.8 &&
          Math.abs(screen.z) < 1 &&
          point.distanceToSquared(camera.position) < 400
        ) {
          visible = true
          break
        }
      }
    }
    if (temp.id !== id) {
      temp.id = id
      temp.seen = 0
    }
    if (temp.done.has(id) || document.querySelector('.arrival') || useWorld.getState().panel || !visible) {
      temp.seen = 0
      return
    }
    const screen = temp.screen.copy(point).project(camera)
    if (Math.abs(screen.x) > 0.95 || Math.abs(screen.y) > 0.9 || screen.z > 1 || screen.z < 0) {
      temp.seen = 0
      return
    }
    const ray = temp.ray
    ray.origin.copy(camera.position)
    ray.direction.subVectors(point, camera.position).normalize()
    const distance = point.distanceToSquared(camera.position)
    for (const box of temp.boxes) {
      if (ray.intersectBox(box, temp.hit) && temp.hit.distanceToSquared(camera.position) < distance) {
        temp.seen = 0
        return
      }
    }
    temp.seen += Math.min(0.1, dt)
    if (temp.seen > 0.26) {
      temp.done.add(id)
      witness(wonders[id])
    }
  })
  return (
    <>
      <mesh ref={streak} visible={false} rotation-z={-0.4}>
        <octahedronGeometry args={[0.7]} />
        <meshBasicMaterial color="#fff4c4" fog={false} />
      </mesh>
      <mesh ref={sky} visible={false}>
        <sphereGeometry args={[86, 32, 16]} />
        <shaderMaterial
          uniforms={uniforms}
          side={T.BackSide}
          transparent
          depthWrite={false}
          vertexShader={`varying vec3 direction;
 void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
          fragmentShader={`varying vec3 direction;uniform float time,strength;
 void main(){
 vec3 d=normalize(direction);
 float x=d.x*6.;
 float y=d.y-.30-.06*sin(x*2.+time*.31)-.035*sin(x*4.-time*.2);
 float light=smoothstep(-.04,.02,y)*(1.-smoothstep(.03,.34,y))*smoothstep(.1,.7,-d.z);
 light*=.7+.16*sin(x*8.+time*.5)+.1*sin(x*26.-time);
 gl_FragColor=vec4(mix(vec3(.16,.93,.71),vec3(.62,.33,1.),smoothstep(.03,.28,y)),strength*light*.68);
 }`}
        />
      </mesh>
    </>
  )
}

import { occurring } from './sky'
import type { Solid } from '../models'
import type { Stop, RegionId } from './stops'
import { elevation, lake, shore, pond } from './land'
type Species = 'cat' | 'fox' | 'rabbit' | 'bird'
type Action =
  | 'idle'
  | 'wander'
  | 'observe'
  | 'approach'
  | 'follow'
  | 'retreat'
  | 'rest'
  | 'hop'
  | 'freeze'
  | 'flee'
  | 'hide'
  | 'sleep'
  | 'stretch'
  | 'pet'
  | 'perch'
  | 'takeoff'
  | 'fly'
  | 'land'
const stories = {
  cat: [
    'Miso the village cat',
    'Pet Miso',
    'Miso stretches out both paws. The warm stones by the village fire are a favorite sleeping spot.',
  ],
  fox: [
    'Rowan the red fox',
    'Observe Rowan',
    'Rowan tilts a dark ear. Walk slowly and this curious fox may keep you company for a few steps.',
  ],
  rabbit: [
    'Pipkin the rabbit',
    'Watch Pipkin',
    'A pair of ears flicks above the grass. Pipkin always keeps a hiding place close at hand.',
  ],
  bird: [
    'Sunset sandpiper',
    'Watch the sandpipers',
    'A sandpiper cocks its head. The flock follows the edge of the tide in little bursts of movement.',
  ],
}
function make(kind: Species, x: number, z: number, region: RegionId, seed: number) {
  const [name, prompt, text] = stories[kind]
  const stop: Stop = {
    id: 'animal-' + kind,
    kind: 'detail',
    category: 'Wildlife Encounters',
    name,
    subtitle: 'Wildlife encounter',
    x,
    z,
    radius: kind === 'cat' ? 2.25 : 3.6,
    region,
    prompt,
    mysteryHint: 'Listen for small footsteps',
    lines: [text],
  }
  return {
    kind,
    stop,
    x,
    z,
    hx: x,
    hz: z,
    tx: x,
    tz: z,
    yaw: 0,
    arc: 0,
    seed,
    state: 'idle' as Action,
    until: 0,
    started: 0,
    cooldown: 0,
    react: 0,
    move: 0,
    phase: 0,
    active: false,
    visible: true,
    near: [] as Solid[],
  }
}
export const animals = [
  make('cat', 2, 15.5, 0, 1),
  make('rabbit', -5.8, 20, 0, 2),
  make('fox', -44, -14, 2, 3),
  make('bird', -6, 86, 1, 4),
  make('bird', -7, 86.8, 1, 5),
  make('bird', -5, 85.2, 1, 6),
]
const guest = make('fox', -6, -70, 3, 7)
guest.visible = false
Object.assign(guest.stop, {
  id: 'silver-fox',
  name: 'The silver visitor',
  prompt: 'Watch the silver fox',
  lines: ['A silver fox paused beside the high trail before heading back into the hills.'],
})
animals.push(guest)
export const animalStops = [...animals.slice(0, 4).map((a) => a.stop), guest.stop]
type Animal = (typeof animals)[number]
export function prepareAnimals(walls: Solid[]) {
  for (const a of animals) {
    a.near = walls.filter(([x, z, w, d]) => Math.hypot(x - a.hx, z - a.hz) < 9 + Math.max(w, d))
    // Extra footprints for scenery that has no physics body.
    a.near.push([7.4, 15.8, 2, 2, 1], [-43.15, -7, 3, 2, 1], [5.7, 7.5, 2, 2, 1])
  }
}
export function clear(a: Animal, x: number, z: number) {
  if (a.kind === 'cat' && z < 13.9) return false
  if ((x - a.hx) ** 2 + (z - a.hz) ** 2 > 32 || Math.min(shore(x, z), pond(x, z), lake(x, z)) < 0.85)
    return false
  for (const [u, v, w, d, , yaw = 0] of a.near) {
    const dx = x - u,
      dz = z - v
    if (
      Math.abs(dx * Math.cos(yaw) - dz * Math.sin(yaw)) < w / 2 + 0.52 &&
      Math.abs(dx * Math.sin(yaw) + dz * Math.cos(yaw)) < d / 2 + 0.52
    )
      return false
  }
  return true
}
function random(a: Animal) {
  a.seed = (Math.imul(a.seed, 1664525) + 1013904223) >>> 0
  return a.seed / 4294967296
}
function change(a: Animal, t: number, state: Action, duration: number, x = a.x, z = a.z) {
  a.state = state
  a.started = t
  a.until = t + duration
  a.tx = x
  a.tz = z
}
function roam(a: Animal, t: number, state: Action, duration: number) {
  for (let i = 0; i < 6; i++) {
    const angle = random(a) * 6.28,
      r = a.kind === 'bird' ? 1 : 2.5
    const x = a.hx + Math.sin(angle) * r,
      z = a.hz + Math.cos(angle) * r
    if (clear(a, x, z)) {
      change(a, t, state, duration, x, z)
      return
    }
  }
  change(a, t, 'idle', 2)
}
let lastX = 0,
  lastZ = 0,
  lastT = 0
function decide(
  a: Animal,
  t: number,
  x: number,
  z: number,
  vx: number,
  vz: number,
  night: boolean,
  wind: number,
) {
  const dx = x - a.x,
    dz = z - a.z,
    d = Math.max(0.01, Math.hypot(dx, dz)),
    speed = Math.hypot(vx, vz)
  const rushing = speed > 5.9 && speed < 10 && (dx * vx + dz * vz) / d < -4
  const ready = t >= a.until
  if (t < a.react) return
  if (a.kind === 'bird') {
    if (a.state === 'takeoff' && ready) roam(a, t, 'fly', 2.8)
    else if (a.state === 'fly' && ready) change(a, t, 'land', 0.8, a.hx, a.hz)
    else if (a.state === 'land' && ready) {
      change(a, t, 'perch', 3)
      a.cooldown = t + 6
    } else if (a.arc === 0 && d < 3.5 && speed > 1 && speed < 10 && t > a.cooldown) {
      change(a, t, 'takeoff', 0.7)
      a.cooldown = t + 8
    } else if (ready) {
      if (a.state === 'perch' && !night && wind < 0.6) roam(a, t, 'hop', 1)
      else change(a, t, 'perch', 2 + random(a) * 3)
    }
    return
  }
  if (a.kind === 'rabbit') {
    if (a.state === 'freeze' && ready) {
      change(a, t, 'flee', 1.8, a.hx - 1.8, a.hz + 1)
      return
    }
    if (a.state === 'flee' && ready) {
      change(a, t, 'hide', 4)
      return
    }
    if (d < 4.6 && (rushing || (speed > 2 && speed < 10) || d < 1.35) && t > a.cooldown) {
      change(a, t, 'freeze', 0.5)
      a.cooldown = t + 9
      return
    }
    if (!ready) return
    if (d < 4 && a.state !== 'hide') change(a, t, 'observe', 1.6)
    else if (a.state === 'hop' || wind > 0.6) change(a, t, 'rest', 3)
    else roam(a, t, 'hop', 2.2)
    return
  }
  if (a.kind === 'fox') {
    if (d < 6 && rushing && a.state !== 'retreat') {
      change(a, t, 'retreat', 1.4, a.x - (3 * dx) / d, a.z - (3 * dz) / d)
      a.cooldown = t + 10
      return
    }
    if (a.state === 'follow') {
      if (ready || d > 6) {
        change(a, t, 'rest', 3)
        a.cooldown = t + 16
      } else {
        a.tx = x - (1.6 * dx) / d
        a.tz = z - (1.6 * dz) / d
      }
      return
    }
    if (!ready) return
    if (a.state === 'approach' && d < 5) change(a, t, 'follow', 3.5)
    else if (d < 6 && d > 1.8 && speed < 5.85 && t > a.cooldown)
      change(a, t, 'approach', 2.6, x - (1.6 * dx) / d, z - (1.6 * dz) / d)
    else if (d < 5) change(a, t, 'observe', 2)
    else if (night || wind > 0.6) change(a, t, 'rest', 4)
    else if (a.state === 'wander') change(a, t, 'idle', 2.5)
    else roam(a, t, 'wander', 4)
    return
  }
  if (!ready) return
  if (a.state === 'sleep' || a.state === 'pet') change(a, t, 'stretch', 1.5)
  else if (d < 4 && d > 1.45 && t > a.cooldown) {
    change(a, t, 'approach', 2, x - dx / d, z - dz / d)
    a.cooldown = t + 9
  } else if (d < 3) change(a, t, 'observe', 2)
  else if (night || a.state === 'wander') change(a, t, 'sleep', 5)
  else roam(a, t, 'wander', 4)
}
export function stepAnimals(
  t: number,
  dt: number,
  think: boolean,
  x: number,
  z: number,
  night: boolean,
  wind: number,
  visiting = '',
) {
  const elapsed = Math.max(0.01, t - lastT),
    vx = (x - lastX) / elapsed,
    vz = (z - lastZ) / elapsed
  if (think) {
    lastT = t
    lastX = x
    lastZ = z
  }
  guest.visible = occurring('visitor') || visiting === guest.stop.id
  for (const a of animals) {
    a.active = a.visible && (x - a.hx) ** 2 + (z - a.hz) ** 2 < 38 ** 2
    if (!a.active) {
      a.stop.radius = 0
      continue
    }
    if (visiting === a.stop.id && a.react > 0) {
      a.react = t + 0.3
      a.until = t + 0.3
    }
    if (think) decide(a, t, x, z, vx, vz, night, wind)
    const dx = a.tx - a.x,
      dz = a.tz - a.z,
      d = Math.hypot(dx, dz)
    const speed =
      a.state === 'flee' || a.state === 'retreat'
        ? 3.2
        : a.state === 'follow'
          ? 2.1
          : a.state === 'wander'
            ? 0.7
            : 1.25
    const step = Math.min(d, speed * dt)
    const moving = step > 0.0001 && t >= a.react
    if (moving) {
      const u = a.x + (step * dx) / d,
        v = a.z + (step * dz) / d
      if (clear(a, u, v)) {
        a.x = u
        a.z = v
        a.phase += step * 7
      } else {
        a.tx = a.x
        a.tz = a.z
      }
    }
    a.move += (Number(moving) - a.move) * (1 - Math.exp(-10 * dt))
    const face = t < a.react || a.state === 'observe'
    const angle = face ? Math.atan2(x - a.x, z - a.z) : moving ? Math.atan2(dx, dz) : a.yaw
    a.yaw += Math.atan2(Math.sin(angle - a.yaw), Math.cos(angle - a.yaw)) * (1 - Math.exp(-6 * dt))
    const f = Math.max(0, Math.min(1, (t - a.started) / (a.until - a.started || 1)))
    a.arc = a.state === 'takeoff' ? f : a.state === 'fly' ? 1 : a.state === 'land' ? 1 - f : 0
    const stop = a.stop
    stop.x = a.x
    stop.z = a.z
    stop.radius =
      a.arc > 0 || ['hide', 'flee', 'retreat', 'takeoff'].includes(a.state)
        ? 0
        : a.kind === 'cat'
          ? 2.25
          : 3.6
  }
}
export function meetAnimal(stop: Stop, t: number, x: number, z: number) {
  const a = animals.find((v) => v.stop === stop)
  if (!a) return stop
  a.react = t + 3
  change(a, t, a.kind === 'cat' ? 'pet' : 'observe', 3)
  const yaw = Math.atan2(x - a.x, z - a.z),
    y = elevation(a.x, a.z)
  return {
    ...stop,
    camera: {
      pos: [a.x + Math.sin(yaw) * 2.55, y + 1.12, a.z + Math.cos(yaw) * 2.55],
      look: [a.x, y + 0.12, a.z],
      hidePlayer: true,
    } as Stop['camera'],
  }
}

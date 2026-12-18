import {shipFloor} from './coastSites'
// World units are also the atlas coordinates. Positive Z is south.
export type Point = [number, number]
export const destinations = [
  { name: 'Welcome Village', x: 0, z: 10.4, yaw: 0, hint: 'Fountain & flowering trees', color: '#bf6238' },
  { name: 'Sunset Beach', x: 0, z: 94, yaw: Math.PI, hint: 'Lighthouse & pirate ship', color: '#a25d25' },
  {
    name: 'Whispering Forest',
    x: -49,
    z: -8,
    yaw: Math.PI / 2,
    hint: 'Pond & hidden cabin',
    color: '#24745a',
  },
  { name: 'Moonlight Hills', x: 0, z: -76, yaw: Math.PI, hint: 'Lookout & campfire', color: '#69609a' },
]
export const regionAt = (x: number, z: number) => (z > 68 ? 1 : z < -42 && x < 43 ? 3 : x < -31 ? 2 : 0)
export const trails: Point[][] = [
  [
    [0, 10],
    [0, 20],
    [-9, 32],
    [-6, 43],
    [8, 54],
    [9, 66],
    [0, 78],
    [0, 96],
  ],
  [
    [-8, 5],
    [-23, 7],
    [-36, 3],
    [-48, -8],
    [-72, -8],
    [-85, -17],
    [-83, -28],
    [-70, -37],
    [-46, -36],
    [-32, -50],
    [-20, -65],
    [0, -76],
  ],
  [
    [0, -10],
    [0, -26],
    [9, -40],
    [4, -49],
    [-9, -58],
    [-10, -68],
    [0, -76],
    [19, -69],
    [32, -49],
    [48, -30],
    [48, 4],
    [34, 7],
    [17, 6],
    [8, 5],
  ],
  [
    [-48, -8],
    [-40, 12],
    [-56, 28],
    [-59, 43],
    [-43, 59],
    [-18, 68],
    [0, 78],
    [25, 73],
    [42, 57],
    [47, 32],
    [48, 4],
  ],
  [
    [-18, 68],
    [-29, 83],
    [-26, 92],
  ],
  [
    [0, -76],
    [10, -76],
    [15, -69],
  ],
  [
    [0, 20],
    [17, 23],
    [34, 15],
    [34, 7],
  ],
  [
    [48, 4],
    [53, 12],
  ],
]
const smooth = (x: number) => {
  const t = Math.max(0, Math.min(1, x))
  return t * t * (3 - 2 * t)
}
function oldRadius(a: number) {
  return (
    110 +
    7 * Math.sin(3 * a + 0.4) +
    5 * Math.sin(7 * a - 1) +
    2 * Math.sin(13 * a) +
    6 * Math.max(0, Math.cos(a)) ** 4
  )
}
// Distance beyond the original coast every 15 degrees clockwise from east.
const capes = [67, 38, 18, 60, 37, 0, 0, 0, 33, 44, 16, 55, 61, 30, 20, 60, 35, 38, 54, 16, 34, 63, 30, 29]
export function radius(a: number) {
  const u = ((a * 12) / Math.PI + 24) % 24,
    i = Math.floor(u)
  const extension = capes[i] + (capes[(i + 1) % 24] - capes[i]) * smooth(u - i)
  return oldRadius(a) + extension * (1 + 0.069 * Math.sin(17 * a) + 0.033 * Math.cos(31 * a))
}
export function innerShore(x: number, z: number) {
  return oldRadius(Math.atan2(z, x / 1.08)) - Math.hypot(x / 1.08, z)
}
export const viewpoints = [
  { name: 'Stone Arch', x: -174, z: 16, yaw: 1.57, hint: 'Sea cliffs', color: '#75543d' },
  { name: 'Northwatch', x: -5, z: -148, yaw: 0, hint: 'Ruined tower', color: '#475982' },
  { name: 'Windmill Cape', x: 149, z: 0, yaw: -1.51, hint: 'Coastal meadows', color: '#a54c37' },
  { name: 'Shell Cove', x: 119, z: 107, yaw: -2.72, hint: 'Fishing skiff', color: '#23676f' },
]
export const routes = [...destinations, ...viewpoints]
const oldCount = trails.length
trails.push(
  [
    [-85, -17],
    [-99, -12],
    [-112, 3],
    [-132, 6],
    [-142, 17],
    [-174, 16],
  ],
  [
    [-59, 43],
    [-76, 53],
    [-92, 46],
    [-112, 25],
    [-112, 3],
  ],
  [
    [-83, -28],
    [-93, -48],
    [-83, -73],
    [-67, -91],
    [-42, -90],
    [-23, -98],
    [-10, -116],
    [-5, -148],
  ],
  [
    [0, -76],
    [-6, -89],
    [-23, -98],
  ],
  [
    [-10, -116],
    [11, -105],
    [22, -88],
    [31, -69],
    [54, -64],
    [69, -79],
    [91, -94],
    [105, -75],
    [99, -51],
    [114, -29],
    [116, -8],
    [134, 4],
    [149, 0],
  ],
  [
    [48, -30],
    [68, -34],
    [88, -23],
    [92, -5],
    [116, -8],
  ],
  [
    [48, 4],
    [58, -8],
    [74, -12],
    [92, -5],
    [101, 17],
    [94, 40],
    [79, 50],
    [76, 71],
    [94, 80],
    [107, 98],
    [119, 107],
  ],
  [
    [42, 57],
    [59, 50],
    [79, 50],
  ],
  [
    [25, 73],
    [44, 89],
    [69, 83],
    [76, 71],
  ],
  [
    [-18, 68],
    [-43, 86],
    [-67, 90],
    [-76, 71],
    [-76, 53],
  ],
)
export function outline(r = 0): Point[] {
  return Array.from({ length: 288 }, (_, i) => {
    const a = (i * Math.PI) / 144,
      s = radius(a) + r
    return [1.08 * s * Math.cos(a), s * Math.sin(a)]
  })
}
export function shore(x: number, z: number) {
  const dx = x / 1.08
  return radius(Math.atan2(z, dx)) - Math.hypot(dx, z)
}
export const pond = (x: number, z: number) => Math.hypot((x + 60) * 0.85, z + 8) - 8
export const lake = (x: number, z: number) =>
  Math.hypot((x - 71) * 0.82, z - 12 + Math.sin((x - 71) * 0.13) * 2.3) - 14
const innerRise = (x: number, z: number) =>
  21 * smooth((59 - Math.hypot(x, (z + 76) * 1.09)) / 42) + 5 * smooth((29 - Math.hypot(x + 66, z + 49)) / 26)
export function rise(x: number, z: number) {
  const base = innerRise(x, z)
  if (Math.abs(x) < 90 && z > -92 && z < 90) return base
  const rolling = 2.3 + 1.3 * Math.cos(x * 0.113 + z * 0.08) + 0.95 * Math.sin(z * 0.18)
  const ramp = smooth((Math.max(Math.abs(x), Math.abs(z)) - 92) / 30)
  return (
    base +
    ramp *
      (rolling +
        15 * smooth(1 - Math.hypot(x + 6, z + 140) / 46) +
        12 * smooth(1 - Math.hypot(x + 110, z + 103) / 36) +
        8 * smooth(1 - Math.hypot(x - 102, z + 109) / 47) +
        5 * smooth(1 - Math.hypot(x - 146, z) / 42) +
        5 * smooth(1 - Math.hypot(x + 154, z - 4) / 38)) *
      smooth((Math.abs(x) + Math.max(0, -z) - 43) / 35)
  )
}
export function ground(x: number, z: number) {
  const coast = shore(x, z),
    water = Math.min(pond(x, z), lake(x, z))
  return rise(x, z) * smooth(coast / 15) - 1.8 * smooth(-Math.min(coast, water) / 3)
}
export function deck(x: number, z: number) {
  return (
    (Math.abs(x) < 1.8 && z >= 92 && z <= 119) ||
    (Math.abs(z + 8) < 1.65 && x > -72 && x < -48) ||
    (Math.abs(z - 12) < 1.55 && x >= 51.5 && x <= 62.5)
  )
}
export function elevation(x: number, z: number) {
  const floor = shipFloor(x,z)
  if (floor>=0) return floor
  return deck(x, z) ? 0.16 : Math.max(0, ground(x, z))
}
export function immersion(x: number, z: number) {
  if (deck(x, z) || shipFloor(x,z)>=0) return 0
  return smooth((-Math.min(shore(x, z), pond(x, z), lake(x, z)) - 0.55) / 1.7)
}

export const homes = [
  { x: -14, z: -12, yaw: 0.74, asset: 'property-1-1', color: '#2e807d', name: 'Teahouse' },
  { x: 14, z: -12, yaw: -0.74, asset: 'property-1-2', color: '#bc5a43', name: 'Library' },
  { x: -19, z: -1, yaw: 1.22, asset: 'property-1-4', color: '#507aa0', name: 'Bakery' },
  { x: 19, z: -1, yaw: -1.22, asset: 'property-1-1', color: '#bd713b', name: 'Post office' },
  { x: -12, z: 20, yaw: Math.PI * 0.75, asset: 'property-1-2', color: '#497b73', name: 'Cottage' },
  { x: 13, z: 16, yaw: -Math.PI * 0.75, asset: 'property-1-4', color: '#ac5146', name: 'Cottage' },
  { x: -81, z: -27, yaw: 0.11, asset: 'property-1-4', color: '#75372a', name: 'Hideaway' },
]
const segments = (lines: Point[][]) =>
  lines.flatMap((points) =>
    points.slice(1).map(([x, z], i) => {
      const [a, b] = points[i],
        dx = x - a,
        dz = z - b
      return { a, b, dx, dz, r: 1 / (dx * dx + dz * dz) }
    }),
  )
const innerPaths = segments(trails.slice(0, oldCount))
const outerPaths = segments(trails.slice(oldCount))
export const paths = [...innerPaths, ...outerPaths]
export function pathDistance(x: number, z: number, lines = paths) {
  let best = 1e6
  for (const { a, b, dx, dz, r } of lines) {
    const u = x - a,
      v = z - b,
      t = Math.max(0, Math.min(1, (u * dx + v * dz) * r))
    best = Math.min(best, (u - dx * t) ** 2 + (v - dz * t) ** 2)
  }
  return Math.sqrt(best)
}

export const innerDistance = (x: number, z: number) => pathDistance(x, z, innerPaths)
export const outerDistance = (x: number, z: number) => pathDistance(x, z, outerPaths)

export function capeAt(x: number, z: number) {
  for (let i = 0; i < viewpoints.length; i++) {
    const d = viewpoints[i]
    if ((d.x - x) ** 2 + (d.z - z) ** 2 < 22 ** 2) return i
  }
  return -1
}

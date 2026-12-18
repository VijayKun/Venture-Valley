import { advanceSky, climate, wonders } from './sky'
import { useMoment } from './moments'
import { animalStops, stepAnimals } from './wildlife'
import { homes, elevation } from './land'
import { winter } from './season'
import type { Stop } from './stops'

const names = [
  'Mint Teahouse',
  'Lantern Library',
  'Sunrise Bakery',
  'Island Post',
  'Fern Cottage',
  'Tide Cottage',
  'Storyteller’s Hideaway',
]
const letters = [
  'Tea leaves dry above this door. The first pot each morning goes to the lighthouse keeper.',
  'The shelves started with a single book salvaged from a fishing boat.',
  'A loaf cools on this sill every morning, just as it did when the old mill stood here.',
  'Letters once reached the island in a blue tin tied to the ferry rail.',
  'The gardener traded a pocketful of seeds for the very first greenhouse pane.',
  'A retired fisher tied the rope by the door. It still carries a little salt from the last crossing.',
  'An old storyteller built this room around a chair with a view of the pond.',
]
const replies = [
  'I saved a sprig of mint for you.',
  'The window seat is free today.',
  'Follow the smell of cinnamon!',
  'The last postcards just went out.',
  'The little fern has a new leaf!',
  'The tide brought the boats home early.',
  'Tonight’s tale is about a star that fell in the pond.',
]
export const porches: Stop[] = homes.map((h, i) => ({
  id: 'porch-' + i,
  region: i === 6 ? 2 : 0,
  kind: 'detail',
  category: 'Village Discoveries',
  name: names[i],
  x: h.x + Math.sin(h.yaw) * 3.7 + (i === 4 ? -0.85 : 0),
  z: h.z + Math.cos(h.yaw) * 3.7 + (i === 4 ? -0.85 : 0),
  radius: 2.35,
  camera: {
    pos: [h.x + Math.sin(h.yaw) * 5.9, elevation(h.x, h.z) + 2, h.z + Math.cos(h.yaw) * 5.9],
    look: [h.x + Math.sin(h.yaw) * 2.8, elevation(h.x, h.z) + 1.08, h.z + Math.cos(h.yaw) * 2.8],
    hidePlayer: true,
  },
  prompt: 'Knock at ' + names[i],
  subtitle: 'A note on the door',
  mysteryHint: 'Visit the porch',
  lines: [letters[i]],
}))
export const stalls: Stop[] = [1, -1].map((side, i) => ({
  id: i ? 'market-post' : 'market-treat',
  kind: 'detail',
  region: 0,
  category: 'Village Discoveries',
  name: i ? (winter ? 'Noël Post' : 'Postcards') : winter ? 'Hot Cocoa' : 'Gelato',
  x: 6.7 * side,
  z: 2.85,
  radius: 2.4,
  camera: { pos: [6.7 * side, 1.76, 4.9], look: [6.7 * side, 1.05, 1], hidePlayer: true },
  prompt: i ? 'Browse postcards' : winter ? 'Stop for cocoa' : 'Stop for gelato',
  subtitle: 'Welcome Village · Market',
  mysteryHint: 'Visit the village kiosks',
  lines: [
    i
      ? 'A wooden rack of postcards printed in the village.'
      : winter
        ? 'A copper pot of cocoa scented with cinnamon.'
        : 'A striped cart with a tray of handmade gelato.',
  ],
}))
export const encounters = [...porches, ...stalls, ...animalStops, ...Object.values(wonders)]
export const living = {
  time: 0,
  minute: 930,
  night: false,
  reduced: false,
  low: false,
  accum: 0,
  open: [true, true],
  home: homes.map(() => true),
  knock: homes.map(() => -10),
  greet: [-10, -10],
  close: [false, false],
  display: 0,
}
export function simulate(dt: number, minute: number, night: boolean, x: number, z: number) {
  const w = living
  w.time += Math.min(0.25, dt)
  w.accum += Math.min(0.25, dt)
  const think = w.accum >= 0.1 || w.minute !== minute || w.night !== night
  advanceSky(Math.min(0.25, dt), minute, night, w.reduced)
  stepAnimals(w.time, Math.min(dt, 0.1), think, x, z, night, climate.wind, useMoment.getState().id)
  if (!think) return false
  w.accum %= 0.1
  w.minute = minute
  w.night = night
  w.display = Math.floor(minute / 90) % 3
  w.open[0] = minute >= 420 && minute < 1380
  w.open[1] = minute >= 480 && minute < 1200
  for (let i = 0; i < homes.length; i++) {
    const m = (minute + i * 39) % 1440
    w.home[i] = m > 360 && m < 1360 && !(m > 635 && m < 815)
  }
  for (let i = 0; i < 2; i++) {
    const near = (x - stalls[i].x) ** 2 + (z - 2.85) ** 2 < 16
    if (near && !w.close[i]) w.greet[i] = w.time
    w.close[i] = near
  }
  return true
}
export function visit(stop: Stop): Stop {
  const i = porches.indexOf(stop)
  if (i >= 0) {
    if (living.home[i]) living.knock[i] = living.time
    return {
      ...stop,
      lines: [
        stop.lines[0],
        living.home[i]
          ? 'From inside: “' + replies[i] + '”'
          : 'No answer. A handwritten note hangs from the latch.',
      ],
    }
  }
  const j = stalls.indexOf(stop)
  if (j < 0) return stop
  if (!living.open[j])
    return {
      ...stop,
      subtitle: 'Closed · Notice on the counter',
      lines: [
        j
          ? 'Back at 08:00. Leave your postcards in the wooden tray.'
          : 'Open 07:00–23:00. The kettle is resting.',
      ],
    }
  living.greet[j] = living.time
  const card = ['a fox beneath the firs', 'the lighthouse at dusk', 'a moonlit fishing boat'][living.display]
  return {
    ...stop,
    subtitle: j ? 'Mira · Postcard artist' : 'Pip · Village counter',
    lines: [
      j
        ? '“Take a little piece of the island.” You choose a postcard of ' + card + '.'
        : winter
          ? '“Warm your hands!” Pip slides you a little cup of cocoa with a swirl of cream.'
          : '“A cool treat for the road!” Pip hands you a scoop of peach gelato.',
    ],
  }
}

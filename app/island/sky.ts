import { winter } from './season'
import type { Stop } from './stops'

export type Weather = 'clear' | 'snow' | 'fog' | 'wind'
export type Wonder = 'star' | 'shower' | 'aurora' | 'fireflies' | 'visitor'
export const rhythm = { weatherMinutes: 180, eventMinutes: 120, seed: 731 }
export const climate = {
  weather: 'clear' as Weather,
  fog: 0,
  wind: 0,
  snow: winter ? 0.68 : 0,
  lights: new Float32Array(54),
  breeze: { value: 1 },
  drift: { value: 0 },
  reduced: false,
  event: null as Wonder | null,
  age: 0,
  duration: 0,
  forceWeather: null as Weather | null,
  forceEvent: null as Wonder | 'off' | null,
}
const forecast: Weather[] = ['fog', 'clear', 'wind', 'clear', 'fog', 'snow', 'clear', 'wind']
const lengths = { star: 3, shower: 14, aurora: 54, fireflies: 56, visitor: 75 }
let slot = -1,
  day = 0,
  previous = 0,
  forced = climate.forceEvent
export function advanceSky(dt: number, minute: number, night: boolean, reduced: boolean) {
  const c = climate
  // The island minute is authoritative. Change the forecast once per block.
  if (minute < 10 && previous > 1430) day++
  previous = minute
  const absolute = day * 1440 + minute
  const weather =
    c.forceWeather ?? forecast[(Math.floor(absolute / rhythm.weatherMinutes) + day * 3) % forecast.length]
  c.weather = !winter && weather === 'snow' ? 'clear' : weather
  const blend = 1 - Math.exp(-dt * 0.32)
  c.fog += (Number(c.weather === 'fog') - c.fog) * blend
  c.wind += (Number(c.weather === 'wind') - c.wind) * blend
  c.snow += (Number(c.weather === 'snow') - c.snow) * blend
  c.reduced = reduced
  c.breeze.value = reduced ? 0 : 0.68 + c.wind * 2.5
  c.drift.value += dt * (reduced ? 0 : 0.2 + 0.68 * c.wind)
  const next = Math.floor(absolute / rhythm.eventMinutes)
  if (next !== slot || forced !== c.forceEvent) {
    slot = next
    forced = c.forceEvent
    const roll = Math.abs(Math.sin((slot + rhythm.seed) * 12.9898) * 43758.5453) % 1
    const choice: Wonder | null = !night
      ? roll < 0.19
        ? 'visitor'
        : null
      : roll < 0.08
        ? 'aurora'
        : roll < 0.2
          ? 'shower'
          : roll < 0.42
            ? 'star'
            : roll < 0.67
              ? 'fireflies'
              : null
    c.event = forced === 'off' ? null : (forced ?? choice)
    c.duration = c.event ? lengths[c.event] : 0
    c.age = forced ? 0 : (minute % rhythm.eventMinutes) - 14
  }
  c.age += dt
  if (
    c.age > c.duration ||
    (!night && c.event !== 'visitor') ||
    (c.event !== 'visitor' && c.event !== 'fireflies' && (c.fog > 0.4 || c.snow > 0.5))
  )
    c.event = null
}
export function occurring(id: Wonder) {
  return climate.event === id && climate.age >= 0
}
function entry(id: Wonder, name: string, description: string): Stop {
  return {
    id: 'wonder-' + id,
    kind: 'detail',
    name,
    x: 0,
    z: 0,
    radius: 0,
    prompt: '',
    mysteryHint: '',
    subtitle: '',
    region: id === 'fireflies' ? 2 : 3,
    category: id === 'fireflies' ? 'Natural Wonders' : 'Rare Sky Events',
    lines: [description],
  }
}
export const wonders = {
  star: entry('star', 'A shooting star', 'A single silver line crossed the northern sky.'),
  shower: entry(
    'shower',
    'Meteor shower',
    'A handful of falling lights traced parallel paths through the night.',
  ),
  aurora: entry('aurora', 'Northern lights', 'A green and violet ribbon rippled above the northern horizon.'),
  fireflies: entry(
    'fireflies',
    'Pond lanterns',
    'Fireflies blinked between the pines at the edge of the forest pond.',
  ),
}

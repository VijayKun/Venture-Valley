import { useEffect } from 'react'
import { set, useWorld } from '../data'

export const startingMinute = (night: boolean) => night ? 22 * 60 : 15 * 60 + 30

// Advance by elapsed seconds, including any time a background tab was throttled.
export function IslandClock() {
  const minutes = useWorld(s => s.minutes)
  useEffect(() => {
    let last = performance.now()
    let timer: number
    function tick() {
      const now = performance.now()
      const elapsed = Math.floor((now - last) / 1000)
      if (elapsed > 0) {
        last += elapsed * 1000
        const minute = (useWorld.getState().minutes + elapsed) % 1440
        // Midpoints of the dawn and sunset gradients in Lighting.tsx.
        set({ minutes: minute, night: minute < 360 || minute >= 1080 })
      }
      timer = window.setTimeout(tick, Math.ceil(1000 - (now - last)))
    }
    tick()
    return () => window.clearTimeout(timer)
  }, [])
  const hours = String(Math.floor(minutes / 60)).padStart(2, '0')
  const mins = String(minutes % 60).padStart(2, '0')
  return <time role="timer" aria-label="Island time" dateTime={hours + ':' + mins}>{hours}:{mins}</time>
}

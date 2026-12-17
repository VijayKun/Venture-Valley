'use client'
import { useEffect, useState } from 'react'
import { api } from './stream'
import { useWorld } from './data'

/** Polls live online and cumulative visitor counts and renders the bottom-left activity card. */
export function Activity({ always = false }: { always?: boolean }) {
 const pendingMode = useWorld(s => s.pendingMode)
 const enabled = always || pendingMode
 const [active, update] = useState<{ active: number; visitors: number } | null>(null)
 useEffect(() => {
  if (!enabled) return
  const interval = 60_000
  let alive = true,
   last = 0,
   timer: number
  function schedule() {
   window.clearTimeout(timer)
   if (!alive || document.hidden) return
   const elapsed = Date.now() - last
   if (!last || elapsed < 0 || elapsed >= interval) void beat()
   else timer = window.setTimeout(schedule, interval - elapsed)
  }
  async function beat() {
   last = Date.now()
   timer = window.setTimeout(schedule, interval)
   try {
    const saved = localStorage.getItem('vv-activity')
    const browser = saved && /^[a-f0-9-]{36}$/.test(saved) ? saved : crypto.randomUUID()
    localStorage.setItem('vv-activity', browser)
    const data = await api('activity', { browser })
    if (alive) update(data)
   } catch {
    if (alive) update(null)
   }
  }
  schedule()
  document.addEventListener('visibilitychange', schedule)
  return () => {
   alive = false
   window.clearTimeout(timer)
   document.removeEventListener('visibilitychange', schedule)
  }
 }, [enabled])
 return active == null ? null : (
  <div
   className="activity"
   aria-label="Visitor counts"
   title="Online in the last 5 minutes · Distinct browsers since 14 December 2026"
  >
   <div>
    <b>
     <i />
     {active.active.toLocaleString()}
    </b>
    Online now
   </div>
   <div>
    <b>{active.visitors?.toLocaleString() ?? '—'}</b>
    Total visitors
   </div>
  </div>
 )
}

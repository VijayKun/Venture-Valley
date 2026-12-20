import { create } from 'zustand'
import { control as c } from '../data'
export const swing = { x: -43.15, z: -7 }
export const snowSite = { x: 5.7, z: 7.5 }
export const mailbox = { x: 4.1, z: 16.9 }
export const constellations = ['Cassiopeia', 'Big Dipper', 'Northern Crown']
export const snowKey = 'rogor-snowfriend-v1'
export const letterKey = 'rogor-letter-v1'
export const wishKey = 'rogor-island-wish-v1'
export type Friend = { hat: number; scarf: number; face: number; stage: number }
export const blank = { hat: 0, scarf: 0, face: 0, stage: 0 }
export function readFriend() {
  try {
    const data = JSON.parse(localStorage.getItem(snowKey) || 'null')
    if (data?.stage === 3 && [data.hat, data.scarf, data.face].every((v) => [0, 1, 2].includes(v)))
      return data as Friend
  } catch {
    /* Storage can be unavailable in private browsing. */
  }
  return blank
}
export const useMoment = create(() => ({
  room: -1,
  chest: false,
  stones: 0,
  id: '',
  friend: readFriend(),
  flying: false,
  roast: false,
}))
export const motion = {
  zoom: 1,
  braking: false,
  pushing: false,
  heat: 0,
  angle: 0,
  velocity: 0,
  seat: [swing.x, swing.z, 0, 0.26],
}
export function begin(id = '') {
  motion.zoom = 1
  motion.braking = motion.pushing = false
  motion.angle = motion.heat = 0
  motion.velocity = id === 'forest-swing' ? -0.46 : 0
  useMoment.setState({ id, room: -1, friend: readFriend(), flying: false, roast: false })
  if (id === 'forest-swing') c.view = { pos: [-48.35, 2.28, -3.6], look: [swing.x, 0.78, swing.z] }
  if (id === 'village-snow') c.view = { pos: [6.8, 2.75, 12.32], look: [5.7, 1.13, 7.5], hidePlayer: true }
}

// Limit energy instead of bouncing off a fixed angle. A short push also works from rest.
export function pushSwing() {
  const m = motion
  const speed = Math.sqrt(Math.max(0, 6.36 * (Math.cos(m.angle) - Math.cos(0.69))))
  m.velocity = Math.sign(m.velocity || -1) * Math.min(speed, Math.abs(m.velocity) + 0.39)
}
export function advanceSwing(dt: number) {
  const m = motion
  const energy = m.velocity ** 2 + 6.36 * (1 - Math.cos(m.angle))
  const drive =
    m.pushing && !m.braking ? 1.35 * Math.max(0, 1 - energy / 1.46) * Math.sign(m.velocity || -1) : 0
  m.velocity += (drive - 3.18 * Math.sin(m.angle) - m.velocity * (m.braking ? 3.5 : 0.24)) * dt
  m.angle += dt * m.velocity
  m.seat[1] = swing.z - 3.06 * Math.sin(m.angle)
  m.seat[3] = 0.26 + 3.06 * (1 - Math.cos(m.angle))
}

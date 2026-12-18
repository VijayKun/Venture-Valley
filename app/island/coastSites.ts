export const steps = 56
export const turn = Math.PI / 14
export const rise = 16.8 / steps
export const ship = { x: 22, z: 111, deck: 1.35 }
export const tower = { x: -24, z: 88 }

// The walkable footprint matches the hull planks and the sloping boarding ramp.
export function shipFloor(x: number, z: number) {
  const u = x - ship.x,
    v = z - ship.z
  if (Math.abs(u) < 1.38 && v >= -10 && v < -3) return ((v + 10) * ship.deck) / 7
  if (Math.abs(v) <= 3 && u >= -9 && u <= 10 && Math.abs(v) <= 3 - Math.max(0, u - 6) * 0.56) return ship.deck
  return -1
}

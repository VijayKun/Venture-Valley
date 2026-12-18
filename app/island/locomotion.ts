import * as T from 'three'
import type { trailRig } from '../TrailRig'

export const walkSpeed = 5.4
export const sprintSpeed = 7.3

const clamp = T.MathUtils.clamp
const smooth = T.MathUtils.smoothstep

// Animate the existing groups using distance travelled and Rapier velocity.
// No movement, timing or ground height is fed back into the rigid body.
export function locomotion(rig: ReturnType<typeof trailRig>) {
  const arms = [rig.left, rig.right]
  let filteredSpeed = 0
  let cycle = 0,
    pace = 0,
    sprint = 0,
    bank = 0,
    air = 0,
    landing = 0,
    elapsed = 0,
    wasAir = false,
    yaw = 0
  return function animate(
    dt: number,
    t: number,
    step: number,
    rotation: number,
    vy: number,
    launch: boolean,
    airborne: boolean,
    blocked: boolean,
    warp: boolean,
    slope: number,
    cross: number,
  ) {
    const { torso, head, legs } = rig
    if (blocked || warp) {
      pace = sprint = bank = air = landing = elapsed = cycle = 0
      wasAir = false
      yaw = rotation
      filteredSpeed = 0
    }
    const travelSpeed = dt > 0 && !warp && !blocked ? Math.min(22, step / dt) : 0
    const speed = (filteredSpeed = T.MathUtils.damp(filteredSpeed, travelSpeed, 28, dt))
    const damp = (v: number, target: number, rate: number) => T.MathUtils.damp(v, target, rate, dt)
    const accel = clamp(speed / walkSpeed - pace, 0, 1)
    pace = damp(pace, smooth(speed, 0.035, 4.9), speed > 0.2 ? 15 : 19)
    sprint = damp(sprint, 0.68 * smooth(speed, walkSpeed + 0.2, sprintSpeed), 10)
    bank = damp(bank, clamp((rotation - yaw) / Math.max(0.001, dt), -5, 5) * 0.019 * pace, 10)
    yaw = rotation
    const flying = airborne && !blocked && !warp
    if (!flying && wasAir) landing = 1
    if (flying && !wasAir) elapsed = 0
    wasAir = flying
    if (flying) elapsed += dt
    landing = damp(landing, 0, 14)
    air = damp(air, Number(flying), flying ? 23 : 19)
    const gather = launch ? 1 : flying ? 1 - smooth(elapsed, 0.016, 0.074) : 0
    const apex = air * (1 - smooth(Math.abs(vy), 0.15, 4.8))
    const fall = air * smooth(-vy, 1, 5)
    const stretch = air * smooth(vy, 1, 5) * (1 - gather)
    const squash = 0.072 * gather + 0.102 * landing
    if (!flying) cycle = (cycle + Math.min(step, 0.6) * (2.65 - 0.73 * sprint)) % (Math.PI * 2)
    const stride = pace * (1 - air),
      s = Math.sin(cycle),
      c = Math.cos(cycle)
    const bounce = (0.027 + 0.033 * sprint) * stride * c * c
    const breathing = 0.006 * Math.sin(t * 3) * (1 - pace)
    const dip = blocked ? 0 : bounce + breathing - squash + stretch * 0.037
    const lean =
      (0.045 + 0.108 * sprint + 0.076 * accel) * stride +
      air * 0.09 +
      landing * 0.13 +
      clamp(slope * 0.18, -0.105, 0.18) * stride
    const sway = 0.019 * s * stride
    torso.position.set(sway, dip, 0.55 * -lean)
    torso.rotation.set(lean, s * stride * 0.105, bank + 0.022 * s * stride)
    head.position.set(sway * 0.52, 1.46 + dip * 0.76, lean * 0.59)
    head.rotation.set(
      -lean * 0.19 + landing * 0.16 - 0.05 * apex,
      0.065 * Math.sin(t * 1.3) * (1 - pace) - 0.032 * s * stride,
      bank * 0.44,
    )
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1
      const swing = s * side,
        pass = Math.max(0, c * side)
      const knee =
        (0.12 + pass * (0.64 + 0.46 * sprint)) * stride +
        0.86 * apex +
        0.35 * air -
        0.22 * fall +
        squash * 6.8
      const hip = -swing * stride * (0.62 + 0.28 * sprint) - knee * 0.47 + side * (0.22 * air + 0.19 * apex)
      const leg = legs[i],
        arm = arms[i]
      const extend = 0.23 * (1 - Math.cos(hip)) + 0.265 * (1 - Math.cos(hip + knee))
      const reach = -0.23 * Math.sin(hip) - 0.265 * Math.sin(hip + knee)
      const grade = clamp(reach * slope + side * 0.15 * cross, -0.14, 0.16)
      leg.position.y =
        0.51 + dip + (1 - air) * (-extend - dip + pass * stride * (0.105 + 0.078 * sprint) + grade)
      leg.rotation.x = hip
      arm.position.set(side * 0.371 + sway, 1.014 + dip, 0.46 * lean)
      arm.rotation.set(
        swing * stride * (0.56 + 0.23 * sprint) + 0.29 * stride + 0.4 * gather - 0.45 * stretch - 0.33 * apex,
        0,
        side * (0.13 + 0.1 * stride + 0.76 * air + 0.18 * apex - 0.19 * fall),
      )
      rig.flex[i](knee)
      rig.flex[i + 2](-0.12 * stride - 0.73 * stride * sprint - 0.36 * air - 0.22 * landing)
      if (blocked) {
        leg.position.y = 0.51
        arm.position.set(side * 0.351, 1.014, 0)
        arm.rotation.set(0, 0, side * 0.12)
      }
    }
  }
}

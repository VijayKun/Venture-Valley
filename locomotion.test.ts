import assert from 'node:assert/strict'
import * as T from 'three'
import { trailRig } from './app/TrailRig'
import { transport } from './app/TravelTools'
import { locomotion } from './app/island/locomotion'

for (const winter of [true, false]) {
  for (const hz of [24, 30, 60, 120]) {
    const dt = 1 / hz
    const rig = trailRig({ shirt: '#177f80', accessory: 'Backpack' }, true, winter)
    const update = locomotion(rig)
    const gear = transport(rig)
    const model = new T.Group()
    assert.equal(rig.flex.length, 4)
    for (let frame = 0; frame < hz * 5; frame++) {
      const t = frame * dt
      const speed = t < 1 ? 5.4 : t < 3 ? 10.8 : 0
      const jump = t >= 2 && t < 2.75
      update(
        dt,
        t,
        speed * dt,
        Math.sin(t),
        jump ? 6 - 16 * (t - 2) : 0,
        frame === 2 * hz,
        jump,
        false,
        false,
        t < 1 ? 0.45 : -0.35,
        0.1,
      )
      rig.root.updateMatrixWorld()
      rig.root.traverse((o) => {
        assert.ok(o.matrixWorld.elements.every(Number.isFinite))
        if (o instanceof T.InstancedMesh) assert.ok(o.instanceMatrix.array.every(Number.isFinite))
      })
      if (frame === hz * 2) assert.ok(rig.torso.position.y < 0)
      if (frame === Math.round(hz * 2.4)) assert.ok(rig.right.rotation.z > 0.6)
    }
    assert.ok(Math.abs(rig.legs[0].rotation.x) < 0.001)
    for (const ride of [true, false]) {
      update(dt, 6, 0, 0, 0, false, false, ride, false, 0, 0)
      gear.update(model, 0.12, dt, null, ride, ride ? 8 : 0, 0, ride)
      assert.equal(rig.legs[0].visible, !ride)
    }
    gear.dispose()
    rig.dispose()
  }
}
console.log('Passed both outfits at 24/30/60/120 Hz, recovery and bike handoff')

import assert from 'node:assert/strict'
import { animals, prepareAnimals, stepAnimals, clear } from './app/island/wildlife'
prepareAnimals([])
let t = 0
function tick(x: number, z: number, seconds = 0.1) {
  for (let i = 0; i < Math.round(seconds * 10); i++) {
    t += 0.1
    stepAnimals(t, 0.1, true, x, z, false, 0)
    for (const a of animals) if (a.active) assert.ok(clear(a, a.x, a.z), a.kind + ' outside range')
  }
}
const [, rabbit, fox, bird] = animals
tick(-44, -10, 2.3)
assert.equal(fox.state, 'approach')
tick(-44, -10, 3)
assert.equal(fox.state, 'follow')
tick(-44, -10, 4)
assert.notEqual(String(fox.state), 'follow')
tick(-44, -10.71)
assert.equal(String(fox.state), 'retreat')
tick(-5.8, 23)
tick(-5.8, 22.3)
assert.equal(rabbit.state, 'freeze')
tick(-5.8, 22.3, 0.7)
assert.equal(String(rabbit.state), 'flee')
tick(-5.8, 22.3, 2)
assert.equal(String(rabbit.state), 'hide')
tick(-6, 89)
tick(-6, 88.5)
assert.equal(bird.state, 'takeoff')
tick(-6, 88.5, 1)
assert.equal(String(bird.state), 'fly')
tick(-6, 88.5, 4)
assert.equal(String(bird.state), 'perch')
console.log('Animal approach, follow limits, retreat, freeze, flight, landing and bounds passed')

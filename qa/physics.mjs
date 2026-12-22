import assert from 'node:assert/strict'
import { Vector3 as V } from 'three'
import { move, obstruction, walk } from '../src/physics.js'
import { soldier, updatePlayer } from '../src/player.js'
const p = soldier(),
  i = { axis: () => ({ x: 1, z: 1 }), look() {}, fire: false }
move(p.pos, 0, -55)
assert.ok(p.pos.z >= -24.62)
const test = new V(8, 1.62, 17)
move(test, 2, -12)
assert.ok(test.z >= 11.43 && test.x > 9.9, 'wall slide')
assert.equal(obstruction(new V(8, 1.62, 17), new V(0, 0, -1)), 5.949999999999999)
p.pos.set(0, 1.62, 17)
for (let n = 0; n < 60; n++) walk(p, i, 1 / 60)
assert.ok(Math.hypot(p.pos.x, p.pos.z - 17) < 5.81)
i.axis = () => ({ x: 0, z: 0 })
i.fire = true
const t = { pos: new V(0, 1.62, -7), r: 0.7, hp: 35 }
Object.assign(p, soldier())
for (let n = 0; n < 420; n++) updatePlayer(p, i, 1 / 120, [t], () => {})
assert.equal(p.ammo, 0)
assert.ok(p.load > 0)
assert.equal(t.hp, 7)
i.fire = false
for (let n = 0; n < 160; n++) updatePlayer(p, i, 1 / 120, [t], () => {})
assert.equal(p.ammo, 28)
console.log('PASS • boundary, sliding, occlusion, diagonal speed, hitscan, automatic reload')

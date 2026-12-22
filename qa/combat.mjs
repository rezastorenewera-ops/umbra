import assert from 'node:assert/strict'
import { Combat } from '../src/combat.js'
import { obstruction } from '../src/physics.js'
import { blocks } from '../src/config.js'
import { Vector3 } from 'three'
const stats = {}
function campaign(autoplay) {
  const out = []
  let i = {
      look() {},
      axis() {
        return { x: 0, z: 0 }
      },
      fire: false,
    },
    g = new Combat((name, data) => {
      stats[name] = (stats[name] || 0) + 1
    })
  for (let tick = 0; tick < 120 * 120 && !g.over; tick++) {
    if (autoplay) {
      const sorted = g.ai.drones
        .filter((t) => t.hp > 0)
        .sort((a, b) => a.pos.distanceTo(g.p.pos) - b.pos.distanceTo(g.p.pos))
      i.fire = false
      for (const t of sorted) {
        const d = new Vector3().subVectors(t.pos, g.p.pos),
          dist = d.length()
        d.normalize()
        if (obstruction(g.p.pos, d, dist) < dist - 0.1) continue
        i.fire = true
        g.p.yaw = Math.atan2(-d.x, -d.z)
        g.p.pitch = Math.asin(d.y)
        break
      }
    }
    g.tick(i, 1 / 120)
    if (tick % 120 === 0) out.push([g.wave, g.p.hp, g.kills, g.ai.bolts.length])
  }
  console.log(
    JSON.stringify({
      autoplay,
      outcome: g.over,
      wave: g.wave,
      time: +g.clock.toFixed(2),
      hp: g.p.hp,
      kills: g.kills,
      score: g.score,
      hits: g.hits,
      shots: g.shots,
    }),
  )
  if (!g.over) console.log(g.ai.drones.filter((t) => t.hp > 0))
  assert.equal(g.over, autoplay ? 'won' : 'lost')
  if (autoplay) {
    assert.equal(g.kills, 14)
    assert.equal(g.wave, 3)
  }
}
campaign(false)
campaign(true)
console.log(stats)

import { Vector3 } from 'three'
import { obstruction, move, raySphere } from './physics.js'
import { clamp, random, blocks } from './config.js'
const spawns = [
  [
    [0, 6],
    [-6, 3],
    [8, -3],
  ],
  [
    [-3, 5],
    [11, 1],
    [-13, -4],
    [4, -9],
    [-2, -16],
  ],
  [
    [0, 0, 1],
    [-10, 1],
    [11, 3],
    [3, -12],
    [-4, -14],
    [16, 13],
  ],
]
export const waveCount = spawns.length
export class Swarm {
  drones = []
  bolts = []
  rng = random(616)
  start(wave, player) {
    this.wave = wave
    this.bolts.length = 0
    this.drones = spawns[wave - 1].map(([x, z, heavy], i) => {
      const hp = heavy ? 23 : wave === 1 ? 3 : 4,
        pos = new Vector3(x, 1.65 + (i % 3) * 0.64, z)
      if (pos.distanceTo(player.pos) < 6) pos.z = player.pos.z < 0 ? 17 : -17
      return {
        pos,
        heavy,
        hp,
        max: hp,
        hit: 0,
        r: heavy ? 1.14 : 0.71,
        phase: i * 2.64,
        age: 0,
        charge: 0,
        delay: 1.65 + i * 0.49,
        strafe: i % 2 ? -1 : 1,
        side: 0,
        blocked: 0,
      }
    })
  }
  tick(p, dt, emit) {
    for (const t of this.drones) {
      if (t.hp <= 0) continue
      t.age += dt
      t.hit = Math.max(0, t.hit - dt)
      const time = t.age + t.phase,
        dir = p.pos.clone().sub(t.pos),
        d = dir.length()
      dir.normalize()
      const visible = obstruction(t.pos, dir, d) >= d - 0.001
      t.blocked = visible ? 0 : t.blocked + dt
      const lift = clamp(t.blocked * 0.94, 0, 3.3)
      if (!visible) t.flying = 2.2
      t.flying = Math.max(0, (t.flying || 0) - dt)
      let target = t.flying
        ? 5.28 + lift * 0.16
        : (t.heavy ? 3.19 : 1.88 + Math.abs(Math.sin(t.phase * 2)) * 0.94) + Math.sin(time * 1.74) * 0.32
      for (const b of blocks)
        if (
          t.pos.x > b.x0 - t.r - 0.14 &&
          t.pos.x < b.x1 + t.r + 0.14 &&
          t.pos.z > b.z0 - t.r - 0.14 &&
          t.pos.z < b.z1 + t.r + 0.14
        )
          target = Math.max(target, b.h + t.r * 0.7 + 0.04)
      t.pos.y += (target - t.pos.y) * (1 - Math.exp(-dt * 1.6))
      const speed = t.heavy ? 1.77 : 2.2 + 0.3 * this.wave
      const fwd = (visible ? clamp((d - 8) * 0.35, -0.8, 1) : 1) * speed
      const side =
        (this.wave === 1 && t.phase === 0 && t.age < 1.34 ? 0.045 : t.flying ? 0.23 : 1) *
        Math.sin(time * 0.93) *
        t.strafe *
        speed *
        0.74
      let dx = dir.x * fwd - dir.z * side,
        dz = dir.z * fwd + dir.x * side
      for (const other of this.drones) {
        if (t === other || other.hp <= 0) continue
        const x = t.pos.x - other.pos.x,
          z = t.pos.z - other.pos.z,
          dist = Math.hypot(x, z)
        if (dist < 3 && dist > 0.001) {
          dx += ((3 - dist) * x) / dist
          dz += ((3 - dist) * z) / dist
        }
      }
      const factor = dt * (1 - t.charge * 0.88) * Math.min(t.age, 1)
      move(t.pos, dx * factor, dz * factor, t.r + 0.14, t.pos.y - t.r * 0.7)
      t.side = side
      if (!visible || d > 34) {
        t.charge = 0
        continue
      }
      t.delay -= dt
      if (t.delay <= 0) {
        if (t.charge === 0) emit('lock', t)
        t.charge += dt / (t.heavy ? 0.89 : 0.79)
        if (t.charge >= 1) {
          t.charge = 0
          t.delay = (t.heavy ? 0.95 : 2.8 + this.rng() * 1.32) - 0.16 * this.wave
          const vel = 9 + this.wave * 1.25,
            aim = dir.clone()
          for (let j = t.heavy ? -1 : 0; j <= (t.heavy ? 1 : 0); j++) {
            const q = aim.clone().applyAxisAngle(new Vector3(0, 1, 0), j * 0.145)
            this.bolts.push({ pos: t.pos.clone(), v: q, speed: vel, life: 4 })
          }
          emit('pulse', t)
        }
      }
    }
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const a = this.bolts[i],
        step = a.speed * dt
      a.life -= dt
      const wall = obstruction(a.pos, a.v, step + 0.001),
        hit = raySphere(a.pos, a.v, p.pos, 0.53)
      a.pos.addScaledVector(a.v, Math.min(step, wall))
      if (hit <= step && hit <= wall) {
        emit('hurt', a)
        a.life = 0
      } else if (wall <= step) {
        emit('spark', a)
        a.life = 0
      }
      if (a.life <= 0) this.bolts.splice(i, 1)
    }
  }
}

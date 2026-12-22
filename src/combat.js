import { Swarm, waveCount } from './ai.js'
import { soldier, updatePlayer } from './player.js'
import { gun } from './config.js'
export class Combat {
  p = soldier()
  ai = new Swarm()
  wave = 1
  score = 0
  kills = 0
  clock = 0
  shots = 0
  hits = 0
  slow = 0
  gap = 0
  over = ''
  chain = 0
  combo = 0
  constructor(events) {
    this.events = events
    this.ai.start(1, this.p)
  }
  emit = (name, data) => {
    if (name === 'shot') {
      this.shots++
      const v = data.victim
      if (v) {
        this.hits++
        this.slow = v.hp ? 0.024 : 0.065
        this.score += 10
        if (!v.hp) {
          this.kills++
          this.chain = this.combo > 0 ? Math.min(this.chain + 1, 5) : 1
          this.combo = 3
          this.points = (v.heavy ? 500 : 100) * this.chain
          this.score += this.points
          this.events('kill', v)
        }
      }
    }
    if (name === 'hurt') {
      if (this.p.damage > 0.21) return
      this.p.hp = Math.max(0, this.p.hp - 12)
      this.p.damage = 0.61
      this.p.shake = 0.135
      this.incoming = Math.atan2(data.v.x, data.v.z) - this.p.yaw
    }
    this.events(name, data)
  }
  tick(i, dt) {
    if (this.over) return
    if (this.slow > 0) {
      this.slow -= dt
      dt *= 0.18
    }
    this.clock += dt
    this.combo = Math.max(0, this.combo - dt)
    updatePlayer(this.p, i, dt, this.ai.drones, this.emit)
    if (!this.gap) {
      if (this.ai.drones.every((t) => t.hp <= 0)) {
        this.ai.bolts.length = 0
        if (this.wave === waveCount) {
          this.over = 'won'
          return
        }
        this.gap = 3.35
        this.emit('clear')
      } else this.ai.tick(this.p, dt, this.emit)
    } else {
      this.gap = Math.max(0, this.gap - dt)
      if (!this.gap) {
        this.p.hp = Math.min(100, this.p.hp + 30)
        this.p.load = 0
        this.p.ammo = gun.mag
        this.ai.start(++this.wave, this.p)
        this.emit('wave')
      }
    }
    if (!this.p.hp) this.over = 'lost'
  }
}

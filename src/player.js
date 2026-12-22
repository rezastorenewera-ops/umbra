import { Vector3 } from 'three'
import { arena, gun } from './config.js'
import { walk, facing, obstruction, raySphere } from './physics.js'
export function soldier() {
  return {
    pos: new Vector3(0, arena.eye, arena.startZ),
    yaw: 0,
    pitch: 0,
    vx: 0,
    vz: 0,
    bob: 0,
    lean: 0,
    stride: 0,
    hp: 100,
    ammo: gun.mag,
    delay: 0,
    load: 0,
    ads: 0,
    kick: 0,
    flash: 0,
    hit: 0,
    damage: 0,
    shake: 0,
  }
}
export function updatePlayer(p, i, dt, targets, emit) {
  i.look(p, dt)
  p.ads += ((i.aim && !p.load ? 1 : 0) - p.ads) * (1 - Math.exp(-16 * dt))
  walk(p, i, dt)
  p.kick *= Math.exp(-17 * dt)
  for (const k of ['flash', 'hit', 'damage', 'shake']) p[k] = Math.max(0, p[k] - dt)
  p.delay = Math.max(0, p.delay - dt)
  if (p.load) {
    p.load = Math.max(0, p.load - dt)
    if (!p.load) {
      p.ammo = gun.mag
      emit('rack')
    }
  }
  if (!p.load && (i.reload || !p.ammo) && p.ammo < gun.mag && p.delay < 0.05) {
    p.load = gun.reload
    emit('load')
  }
  if (p.load || p.ammo === gun.mag) i.reload = false
  if ((i.fire || i.tap) && !p.delay && !p.load && p.ammo) {
    const dir = facing(p.yaw, p.pitch + p.kick * 0.013)
    let dist = obstruction(p.pos, dir, gun.range),
      victim = null
    for (const t of targets) {
      if (t.hp <= 0) continue
      const len = raySphere(p.pos, dir, t.pos, t.r)
      if (len < dist) {
        victim = t
        dist = len
      }
    }
    p.ammo--
    p.kick += 1 - 0.48 * p.ads
    p.delay = gun.interval
    p.flash = 0.045
    if (victim) {
      p.hit = 0.12
      victim.hp--
      victim.hit = 0.12
    }
    emit('shot', { victim, point: p.pos.clone().addScaledVector(dir, dist), dist, dir })
  }
  if (p.delay === gun.interval || p.load) i.tap = false
}

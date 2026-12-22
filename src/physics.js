import { arena, blocks, clamp } from './config.js'
import { Vector3 } from 'three'
export function move(p, dx, dz, r = arena.radius, feet = 0) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.18))
  for (let i = 0; i < n; i++) {
    p.x += dx / n
    p.z += dz / n
    for (const b of blocks) {
      if (feet >= b.h || p.x < b.x0 - r || p.x > b.x1 + r || p.z < b.z0 - r || p.z > b.z1 + r) continue
      const u = p.x - clamp(p.x, b.x0, b.x1),
        v = p.z - clamp(p.z, b.z0, b.z1)
      const len = Math.hypot(u, v)
      if (len > 0 && len < r) {
        p.x += u * (r / len - 1)
        p.z += v * (r / len - 1)
      }
    }
    p.x = clamp(p.x, r - arena.x, arena.x - r)
    p.z = clamp(p.z, r - arena.z, arena.z - r)
  }
}
// Parametric slab intersection shared by gun, drone LOS and projectiles.
export function obstruction(o, d, limit = 100) {
  let nearest = d.y < 0 ? Math.min(limit, -o.y / d.y) : limit
  const ix = 1 / (d.x || 1e-10),
    iy = 1 / (d.y || 1e-10),
    iz = 1 / (d.z || 1e-10)
  for (const b of blocks) {
    const x = (b.x0 - o.x) * ix,
      X = (b.x1 - o.x) * ix,
      y = -o.y * iy,
      Y = (b.h - o.y) * iy,
      z = (b.z0 - o.z) * iz,
      Z = (b.z1 - o.z) * iz
    const enter = Math.max(Math.min(x, X), Math.min(y, Y), Math.min(z, Z), 0)
    if (enter < nearest && enter <= Math.min(Math.max(x, X), Math.max(y, Y), Math.max(z, Z))) nearest = enter
  }
  return nearest
}
const delta = new Vector3()
export function raySphere(o, d, center, r) {
  const l = delta.subVectors(center, o).dot(d),
    q = r * r - (delta.lengthSq() - l * l)
  return q >= 0 && l >= 0 ? Math.max(0, l - Math.sqrt(q)) : Infinity
}
export function facing(yaw, pitch) {
  return new Vector3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch))
}
export function walk(p, input, dt) {
  const a = input.axis(),
    rot = p.yaw,
    mag = Math.min(1, Math.hypot(a.x, a.z)),
    speed = p.ads > 0.5 ? 3.65 : a.fast ? 8.8 : 5.8
  const f = (mag * speed) / (Math.hypot(a.x, a.z) || 1),
    blend = 1 - Math.exp(-dt * (mag ? 17 : 24))
  p.vx += ((a.x * Math.cos(rot) + a.z * Math.sin(rot)) * f - p.vx) * blend
  p.vz += ((a.z * Math.cos(rot) - a.x * Math.sin(rot)) * f - p.vz) * blend
  const x = p.pos.x,
    z = p.pos.z
  move(p.pos, p.vx * dt, p.vz * dt)
  const travel = Math.hypot(x - p.pos.x, z - p.pos.z)
  p.stride += travel * 1.85
  p.bob += (Math.min(1, travel / (dt * 5.8)) - p.bob) * blend
  p.lean += (a.x * mag - p.lean) * blend
}

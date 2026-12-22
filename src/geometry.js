import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
const v = new T.Vector3(),
  n = new T.Vector3(),
  normal = new T.Matrix3(),
  m = new T.Matrix4(),
  q = new T.Quaternion(),
  e = new T.Euler()
const cube = new T.BoxGeometry(),
  tube = new Map()
export const X = Math.PI / 2
export const paint = {
  steel: 0x41505b,
  dark: 0x202b34,
  black: 0x10171e,
  silver: 0x96a3a8,
  chalk: 0xd4d3c3,
  red: 0xe34415,
  orange: 0xfa6517,
  ice: 0x8df9ff,
  white: 0xfff6d5,
}
// Material index 0 = mineral, 1 = enamel, 2 = metal, 3 = luminous, 4 = ground, 5 = rubber.
export class Batch {
  constructor(cheap = false) {
    this.cheap = cheap
  }
  xyz = []
  norm = []
  tint = []
  index = []
  uv = []
  add(g, x, y, z, w, h, d, c, k, rx = 0, ry = 0, rz = 0, quat) {
    m.compose(v.set(x, y, z), quat || q.setFromEuler(e.set(rx, ry, rz, 'YXZ')), n.set(w, h, d))
    normal.getNormalMatrix(m)
    const a = g.attributes,
      first = this.xyz.length / 3,
      r = (c >> 16) / 255,
      b = (c & 255) / 255,
      green = ((c >> 8) & 255) / 255
    for (let i = 0; i < a.position.count; i++) {
      v.fromBufferAttribute(a.position, i).applyMatrix4(m)
      n.fromBufferAttribute(a.normal, i).applyNormalMatrix(normal)
      this.xyz.push(v.x, v.y, v.z)
      this.norm.push(n.x, n.y, n.z)
      this.tint.push(r, green, b, k)
      this.uv.push(a.uv?.getX(i) || 0, a.uv?.getY(i) || 0)
    }
    if (g.index) {
      for (let i of g.index.array) this.index.push(first + i)
    } else for (let i = 0; i < a.position.count; i++) this.index.push(first + i)
  }
  box(x, y, z, w, h, d, c, k = 1, rx = 0, ry = 0, rz = 0) {
    this.add(cube, x, y, z, w, h, d, c, k, rx, ry, rz)
  }
  soft(x, y, z, w, h, d, c, k = 1, b = 0.012, rx = 0, ry = 0, rz = 0) {
    if (this.cheap && Math.min(w, h, d) < 0.23) return this.box(x, y, z, w, h, d, c, k, rx, ry, rz)
    const g = new RoundedBoxGeometry(w, h, d, 1, b)
    this.add(g, x, y, z, 1, 1, 1, c, k, rx, ry, rz)
  }
  rod(from, to, r, c, k = 2, steps = 10, r2 = r) {
    if (this.cheap) {
      if (r < 0.04 && steps <= 5) return
      steps = steps === 5 ? 3 : 6
    }
    const a = new T.Vector3(...from),
      b = new T.Vector3(...to),
      mid = a.clone().lerp(b, 0.5),
      len = a.distanceTo(b)
    const key = steps + '_' + r2 / r
    if (!tube.has(key)) tube.set(key, new T.CylinderGeometry(r2 / r, 1, 1, steps, 1, steps <= 5))
    const rot = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize())
    this.add(tube.get(key), mid.x, mid.y, mid.z, r, len, r, c, k, 0, 0, 0, rot)
  }
  ring(x, y, z, r, t, c, k = 2, rx = 0, ry = 0, rz = 0, segments = 24) {
    if (this.cheap && r > 0.22) return
    if (this.cheap) segments = 8
    this.add(new T.TorusGeometry(r, t, 6, segments), x, y, z, 1, 1, 1, c, k, rx, ry, rz)
  }
  mesh(mat, parent) {
    const g = new T.BufferGeometry()
    for (const [name, data, count] of [
      ['position', this.xyz, 3],
      ['normal', this.norm, 3],
      ['tint', this.tint, 4],
      ['uv', this.uv, 2],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(data, count))
    g.setIndex(this.index)
    const obj = new T.Mesh(g, mat)
    parent?.add(obj)
    return obj
  }
}
export function glowTexture() {
  const a = document.createElement('canvas')
  a.width = a.height = 128
  const ctx = a.getContext('2d'),
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [p, alpha] of [
    [0, 1],
    [0.06, 0.85],
    [0.2, 0.4],
    [0.55, 0.1],
    [1, 0],
  ])
    g.addColorStop(p, 'rgba(255,255,255,' + alpha + ')')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(a)
}
let glow
export function halo(parent, x, y, z, w, h, color, opacity) {
  const s = new T.Sprite(
    new T.SpriteMaterial({
      color,
      map: (glow ??= glowTexture()),
      opacity,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
  )
  s.position.set(x, y, z)
  s.scale.set(w, h, 1)
  parent.add(s)
  return s
}

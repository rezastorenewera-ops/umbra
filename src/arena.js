import * as T from 'three'
import { Batch, paint as C, X, halo } from './geometry.js'
import { label, decal } from './textures.js'
import { blocks, random } from './config.js'
const { red, dark, steel, silver, black, chalk, orange, ice, white } = C
function contacts() {
  const w = 512,
    data = new Uint8Array(w * w)
  for (let i = 0; i < w * w; i++) {
    let x = (((i % w) + 0.5) / w - 0.5) * 42,
      z = ((Math.floor(i / w) + 0.5) / w - 0.5) * 50,
      d = 8
    for (const b of blocks) {
      const a = Math.max(0, b.x0 - x, x - b.x1),
        c = Math.max(0, b.z0 - z, z - b.z1)
      d = Math.min(d, a * a + c * c)
    }
    data[i] = 255 * (1 - 0.86 * Math.exp(-Math.sqrt(d) * 2.1))
  }
  const map = new T.DataTexture(data, w, w, T.RedFormat)
  map.minFilter = map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}
function skyline(s, mat, cheap = false) {
  const a = new Batch(),
    rng = random(131)
  for (let layer = 0; layer < (cheap ? 1 : 3); layer++) {
    const geo = new T.PlaneGeometry(1, 1, 280, 5),
      pa = geo.attributes.position
    const radius = 64 + layer * 39
    for (let i = 0; i < pa.count; i++) {
      const t = ((i % 281) / 280) * Math.PI * 2,
        h = Math.floor(i / 281) / 5
      let ridge =
        0.115 +
        0.048 * layer +
        0.059 * Math.sin(t * 7 + layer) +
        0.055 * Math.sin(t * 13 + 4 * layer) +
        0.022 * Math.sin(t * 37 + 1.4 * layer) +
        0.017 * Math.sin(t * 87)
      const cap = 1 - 0.53 * Math.exp(-Math.pow((t - 0.31) * 4, 2))
      const d = radius * (1 - 0.24 * h + 0.075 * Math.sin(t * 9) + rng() * 0.055)
      pa.setXYZ(
        i,
        Math.sin(t) * d,
        (ridge * cap * (1 - h) + 0.03 * rng() - 0.08 * h) * radius,
        -Math.cos(t) * d,
      )
    }
    geo.computeVertexNormals()
    a.add(geo, 0, 0, 0, 1, 1, 1, 0x222e3b, 0)
  }
  for (let i = 0; i < 86; i++) {
    const t = rng() * 6.28,
      d = 39 + rng() * 33,
      x = Math.sin(t) * d,
      z = -Math.cos(t) * d,
      h = 2 + Math.pow(rng(), 2) * 12
    if (t > 0.07 && t < 0.55) continue
    const w = 2 + rng() * 6
    a.box(x, h / 2 - 3, z, w, h + 6, w * 0.83, 0x435361, 0)
    a.box(x, h, z, w * 0.9, 0.35, w * 0.88, dark)
    if (i % 4 === 0) {
      a.rod([x, h, z], [x, h + rng() * 6, z], 0.14, steel)
      a.box(x, h - 1, z, w + 0.05, 0.16, w * 0.9, orange, 3)
    }
  }
  const m = a.mesh(mat, s)
  m.material.side = T.DoubleSide
  m.renderOrder = 2
  return m
}
function truss(a, x, z, h, w = 1.3) {
  if (a.cheap) {
    a.box(x, h / 2, z, 0.53, h, 0.53, steel)
    a.rod([x, h, z], [x, h + 3, z], 0.12, dark)
    for (let j = 2; j < h; j += 3) a.box(x, j, z, 1.24, 0.22, 1.24, dark)
    return
  }
  for (const dx of [-1, 1])
    for (const dz of [-1, 1]) a.box(x + (dx * w) / 2, h * 0.5, z + (dz * w) / 2, 0.16, h, 0.16, dark, 2)
  for (let j = 0; j < h - 1.9; j += 2) {
    for (const q of [-1, 1]) {
      a.rod([x - w / 2, j, z + (q * w) / 2], [x + w / 2, j + 2, z + (q * w) / 2], 0.065, steel, 2, 5)
      a.rod([x + w / 2, j, z + (q * w) / 2], [x - w / 2, j + 2, z + (q * w) / 2], 0.065, dark, 2, 5)
      a.rod([x + (q * w) / 2, j, z - w / 2], [x + (q * w) / 2, j + 2, z + w / 2], 0.07, dark, 2, 5)
    }
    a.box(x, j, z, w + 0.25, 0.13, w + 0.25, j % 6 ? steel : red)
  }
  a.box(x, h, z, w + 0.65, 0.25, w + 0.65, dark)
  a.rod([x, h, z], [x, h + 3, z], 0.087, dark)
  a.box(x, h + 3, z, 0.16, 0.25, 0.16, red, 3)
}
function cable(a, start, end, sag, r = 0.037) {
  let prev = start
  for (let i = 1; i <= 18; i++) {
    const t = i / 18,
      cur = start.map((n, j) => n + (end[j] - n) * t - (j === 1 ? sag * Math.sin(t * Math.PI) : 0))
    a.rod(prev, cur, r, black, 5, 5)
    prev = cur
  }
}
function mark(s, text, x, y, z, w, h, rot = 0, ink) {
  return decal(s, label(text, ink), x, y, z, w, h, rot)
}
function architecture(a, s, rng) {
  for (const b of blocks) {
    const { x, z, w, h, d, kind } = b
    if (a.cheap && kind === 'wall' && w < d) {
      a.box(x, h / 2, z, w, h, d, 0x62717a, 0)
      a.box(x, h, z, w + 0.17, 0.18, d + 0.17, dark)
      a.box(x, h - 0.5, z, w + 0.1, 0.19, d, red)
      continue
    }
    if (kind === 'wall') {
      a.box(x, h / 2, z, w, h, d, 0x62717a, 0)
      a.box(x, h, z, w + 0.17, 0.18, d + 0.17, dark)
      if (w < d) {
        const near = x - Math.sign(x) * 1.08
        for (let i = -24; i <= 24; i += 4) {
          a.box(near, 2.5, i, 0.28, 5, 0.4, steel)
          a.box(near, 4, i, 0.3, 0.08, 3.95, red)
          a.box(near, 4.7, i, 0.32, 0.17, 2.7, black)
          if (i % 8 === 0) a.box(near, 4.72, i, 0.37, 0.077, 2.35, white, 3)
        }
        for (let i = 0; i < 3; i++)
          a.rod(
            [x - 0.46 + i * 0.48, h + 0.3, -25],
            [x - 0.46 + i * 0.48, h + 0.3, 25],
            0.215,
            i === 0 ? red : dark,
          )
      } else {
        for (let i = -21; i <= 21; i += 3) {
          a.box(i, h + 0.52, z, 0.094, 1, 0.1, dark)
          if (z > 0) a.box(i, 1.84, z - 1, 0.45, 3.6, 0.5, steel)
        }
        for (let j = 0; j < 2; j++) a.box(x, h + 0.56 + j * 0.48, z, w, 0.08, 0.08, dark)
      }
      continue
    }
    if (kind === 'gate') {
      a.box(x, h * 0.5, z, w, h, d, 0x9a9e98, 0)
      a.box(x, h - 0.36, z, w + 0.29, 0.84, d + 0.48, dark)
      a.box(x, h + 0.08, z, w + 0.25, 0.12, d + 0.5, red)
      const f = z + d / 2
      a.box(x - w * 0.16, 2.1, f + 0.04, w * 0.47, 4.2, 0.12, dark)
      for (let j = 0; j < 13; j++)
        a.box(x - w * 0.16, 0.16 + j * 0.306, f + 0.16, w * 0.456, 0.27, 0.18, steel, 2)
      a.box(x - w * 0.16, 4.24, f + 0.3, w * 0.51, 0.32, 0.72, black)
      a.box(x - w * 0.16, 4.245, f + 0.68, w * 0.36, 0.09, 0.1, white, 3)
      if (h > 5) {
        mark(s, '07', x + w * 0.307, 3.85, f + 0.02, 4, 5.4, 0, '#343b40')
        mark(s, 'INTAKE', x + w * 0.307, 1.59, f + 0.021, 2.8, 1.08, 0, '#483f38')
      }
      for (let i = -w / 2 + 0.4; i < w / 2; i += 1.6) a.box(x + i, h + 0.65, z + 1, 0.07, 1.12, 0.07, black)
      a.box(x, h + 1.18, z + 1, w, 0.08, 0.08, steel)
      for (let i = 0; i < 3; i++) a.box(x - w / 3 + i * 1.4, h + 0.6, z, 1.2, 1, 2, steel)
      continue
    }
    const isSmall = kind === 'cover',
      isCrate = kind === 'cargo'
    a.box(
      x,
      h * 0.5,
      z,
      w - 0.08,
      h,
      d - 0.08,
      isSmall ? 0x9b9a91 : isCrate ? 0xb8390f : 0x676f72,
      isCrate ? 1 : 0,
    )
    a.box(x, 0.16, z, w + 0.02, 0.32, d + 0.02, black)
    a.box(x, h - 0.115, z, w + 0.04, 0.23, d + 0.04, dark)
    for (const q of [-1, 1]) {
      for (const l of [-1, 1])
        a.box(x + q * (w / 2 - 0.16), h * 0.5, z + l * (d / 2 - 0.16), 0.37, h, 0.37, dark, 2)
      const f = z + (q * d) / 2
      if (isCrate) {
        for (let u = -w / 2 + 0.61; u < w / 2 - 0.5; u += 0.39)
          a.box(x + u, h / 2, f, 0.19, h - 0.51, 0.13, 0x862b11)
        for (let u = -d / 2 + 0.55; u < d / 2 - 0.4; u += 0.39)
          a.box(x + (q * w) / 2, h / 2, z + u, 0.1, h - 0.51, 0.2, 0x892a0b)
        a.box(x - 0.085, h * 0.56, f, w * 0.51, 0.46, 0.2, 0xc44c1a)
        mark(s, '//  U M B R A', x, h * 0.56, f + 0.11 * q, 1.76, 0.43, q > 0 ? 0 : Math.PI)
      } else {
        a.box(x, h * 0.71, f, w - 0.38, isSmall ? 0.16 : 0.42, 0.12, red)
        a.box(x + (q * w) / 2, h * 0.71, z, 0.12, isSmall ? 0.16 : 0.42, d - 0.38, red)
        if (!isSmall) {
          a.box(x, 1.44, f, w - 0.88, 1.85, 0.18, black)
          for (let j = 0; j < 10; j++)
            a.box(x, 0.66 + j * 0.17, f + q * 0.098, w - 1, 0.09, 0.09, steel, 2, q * 0.32)
          for (let j = 0; j < 2; j++)
            a.box(x + (q * w) / 2, 1.48, z + (j - 0.5) * d * 0.405, 0.12, 1.92, d * 0.37, 0x35404a)
          a.box(x, 3.19, f, w - 0.64, 0.21, 0.2, dark)
          a.box(x, 3.205, f + q * 0.108, w * 0.43, 0.066, 0.04, white, 3)
          a.box(x + (q * w) / 2, h - 0.42, z, 0.14, 0.071, d * 0.39, ice, 3)
          for (let j = 0; j < 2; j++) {
            const px = x + q * (w / 2 + 0.066),
              pz = z + (j - 0.5) * d * 0.405
            a.box(px, 1.54, pz, 0.054, 1.75, d * 0.351, steel, 2)
            for (let k = 0; k < 6; k++) a.box(px + q * 0.03, 1.86 + k * 0.07, pz, 0.03, 0.039, 0.75, black)
            a.box(px + q * 0.03, 0.93, pz, 0.04, 0.1, d * 0.29, dark)
            a.box(px + q * 0.05, 0.93, pz - 0.17, 0.03, 0.032, 0.3, orange, 3)
          }
          a.box(x, h + 0.1, z, w - 0.72, 0.22, d - 0.86, black)
        } else
          for (let j = 0; j < 4; j++)
            a.box(x - 0.72 + j * 0.45, 0.58, f, 0.18, 0.39, 0.08, dark, 1, 0, 0, -0.47)
      }
      for (const l of [-1, 1])
        a.box(x + q * (w / 2 - 0.155), h - 0.31, z + l * (d / 2 - 0.155), 0.384, 0.123, 0.384, orange, 3)
    }
  }
  // Industrial landmarks, splayed service pipes and antenna wires
  for (const [x, z, h] of [
    [-18, -22, 19],
    [-7, -24, 12],
    [20, -20, 16],
    [23, 15, 21],
    [-22, 7, 15],
    [-9, 28, 13],
  ]) {
    truss(a, x, z, h)
    halo(s, x, h + 3, z, 1.7, 1.7, 0xff4019, 0.86)
  }
  for (const [u, v] of [
    [
      [-18, 18, -22],
      [-7, 11, -24],
    ],
    [
      [-18, 18, -22],
      [-22, 14, 7],
    ],
    [
      [20, 15, -20],
      [23, 20, 15],
    ],
    [
      [-22, 14, 7],
      [-9, 12, 28],
    ],
    [
      [23, 20, 15],
      [-9, 12, 28],
    ],
  ]) {
    cable(a, u, v, 2.2)
    cable(a, u, v, 3.3, 0.025)
    cable(a, u, v, 3.51, 0.025)
  }
  for (let i = 0; i < 4; i++) {
    const x = 14 + i * 2.18,
      z = -32 - rng() * 4,
      h = 9 + rng() * 5
    a.rod([x, 0, z], [x, h, z], 0.82, 0x64727c, 2, 16)
    for (let j = 0; j < 3; j++)
      a.rod([x, h - 1 - j * 2, z], [x, h - j * 2, z], 0.86, j === 0 ? red : chalk, 1, 16)
    for (let j = 0; j < 2; j++) a.ring(x, h - 0.55 - j * 4.5, z, 1, 0.08, dark, 2, X)
  }
  for (const [x, z] of [
    [-25, -10],
    [-26, 13],
    [26, -4],
    [14, 30],
    [-5, 35],
  ]) {
    const h = 7 + rng() * 10
    a.box(x, h / 2, z, 7, h, 9, 0x727e83, 0)
    for (let j = 0; j < 5; j++) a.box(x, h - j * 1.8, z, 7.3, 0.58, 9.3, dark)
    for (let i = 0; i < 7; i++) a.box(x, h + 0.8, z - 4 + i * 1.32, 7.6, 1.9, 0.9, steel)
    for (let i = 0; i < 3; i++)
      a.rod([x - 2 + i * 1.6, h, z], [x - 2 + i * 1.6, h + 2.7 + i * 0.9, z], 0.5, dark)
  }
  for (let j = 0; j < 3; j++) {
    const z = 25.9,
      y = 4.1 + 0.62 * j
    a.rod([-21, y, z], [21, y, z], 0.28, j === 2 ? red : steel, 2, 12)
    for (let x = -20; x < 21; x += 4) a.ring(x, y, z, 0.29, 0.059, black, 2, 0, X)
  }
  for (const [x, z, h, rot] of [
    [-20.67, -10, 9, X],
    [20.67, 9, 10, -X],
    [-13, 24.7, 9, Math.PI],
    [9, 24.7, 8, Math.PI],
    [-16, -21.8, 10, 0],
  ]) {
    const w = 2.55
    a.box(x, h - 3.8, z, w, 7.6, 0.07, 0xc3320e, 1, 0, rot)
    a.box(x, h, z, w + 0.44, 0.19, 0.16, dark, 2, 0, rot)
    const side = Math.sin(rot),
      f = Math.cos(rot)
    for (const dir of [-1, 1])
      a.box(
        x + f * 0.4 * dir + side * 0.06,
        h - 2.47,
        z - side * 0.4 * dir + f * 0.06,
        0.28,
        1.76,
        0.028,
        chalk,
        1,
        0,
        rot,
        dir * 0.46,
      )
    a.box(x + side * 0.06, h - 2.8, z + f * 0.06, 0.32, 0.32, 0.028, chalk, 1, 0, rot, 0.785)
    for (let i = 0; i < 3; i++)
      a.box(x + side * 0.06, h - 6.7 + i * 0.17, z + f * 0.06, w, 0.059, 0.028, chalk, 1, 0, rot)
  }
}
function striping(a) {
  for (let q of [-1, 1]) {
    for (const x of [2.85, 18.45]) {
      a.box(q * x, 0.005, 0, 0.074, 0.006, 49, 0xb7b7a2)
      a.box(q * (x + 0.15), 0.006, 0, 0.035, 0.006, 49, 0xd09435)
    }
    for (let i = -23; i <= 23; i += 2) {
      a.box(q * 3.23, 0.006, i, 0.32, 0.007, 0.063, 0xc9b884)
      a.box(q * 12.86, 0.004, i, 0.26, 0.006, 1.12, 0xd8a23c)
    }
    for (const z of [-19, -6, 6, 20]) {
      a.box(q * 10, 0.005, z, 13.8, 0.006, 0.11, 0xbab497)
      for (let j = 0; j < 9; j++)
        a.box(q * (3.6 + j * 0.5), 0.009, z + 0.31, 0.25, 0.007, 0.51, 0xdf8c2a, 1, 0, 0.46)
    }
  }
  for (let i = 0; i < 80; i++) {
    const t = (i * Math.PI) / 40
    for (const r of [5.45, 5.66])
      a.box(Math.sin(t) * r, 0.012, Math.cos(t) * r, r * 0.076, 0.005, 0.09, 0xe6ddbf, 1, 0, t)
  }
}
export function makeArena(r, s, l) {
  const rng = random(707),
    staticGroup = new T.Group()
  s.add(staticGroup)
  const a = new Batch()
  architecture(a, s, rng)
  const full = a.mesh(l.shader(), staticGroup)
  l.bake(r, staticGroup)
  l.uniforms.occlusion.value = contacts()
  const ground = new T.Group()
  s.add(ground)
  const g = new Batch()
  g.box(0, -0.06, 0, 42, 0.12, 50, 0x495967, 4)
  g.mesh(l.shader('FLOOR'), ground)
  const lines = new Batch()
  striping(lines)
  const stripes = lines.mesh(l.shader(), ground)
  stripes.material.polygonOffset = true
  stripes.material.polygonOffsetFactor = -2
  stripes.material.polygonOffsetUnits = -2
  const horizon = skyline(s, l.shader())
  const cheapA = new Batch(true)
  architecture(cheapA, new T.Group(), random(707))
  const simple = cheapA.mesh(full.material, staticGroup),
    reduced = skyline(s, horizon.material, true)
  l.detail = (fast) => {
    l.fast = fast
    full.visible = horizon.visible = !fast
    simple.visible = reduced.visible = fast
  }
  l.detail(false)
  s.add(l.sky)
  return ground
}

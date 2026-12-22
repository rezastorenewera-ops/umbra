import * as T from 'three'
import { Batch, paint as C, X, halo } from './geometry.js'
import { label, decal } from './textures.js'
import { gun } from './config.js'
const { silver, steel, black, dark, orange, ice, red, chalk } = C
const rubber = 0x171c24,
  grip = 0x343a40,
  bone = 0xc0bca8
function carbine(a) {
  // Receiver, barrel shroud, stock, and lower.
  a.soft(0, 0, -0.08, 0.118, 0.14, 0.52, dark, 2, 0.017)
  a.soft(0, 0.02, -0.12, 0.129, 0.083, 0.41, bone, 1, 0.014)
  a.soft(0, -0.059, 0.048, 0.115, 0.106, 0.353, black, 5)
  a.soft(0, 0.009, 0.17, 0.106, 0.116, 0.221, rubber, 5)
  a.soft(0, 0.065, -0.16, 0.103, 0.031, 0.54, black)
  for (let j = 0; j < 6; j++) a.box(0, 0.084, 0.017 + j * 0.021, 0.069, 0.009, 0.009, grip, 2)
  a.soft(0, -0.107, -0.202, 0.098, 0.074, 0.139, grip, 2)
  a.soft(0, -0.183, -0.22, 0.076, 0.172, 0.108, black, 2, 0.01, 0.18)
  a.rod([0, 0, -0.3], [0, 0, -0.787], 0.034, black, 2, 12)
  a.soft(0, 0.002, -0.45, 0.105, 0.114, 0.282, steel, 2, 0.016)
  a.soft(0, 0.004, -0.525, 0.108, 0.115, 0.152, orange, 1, 0.015)
  a.soft(0, 0.003, -0.612, 0.1, 0.113, 0.069, black, 2, 0.012)
  a.box(0, 0.065, -0.453, 0.073, 0.014, 0.366, dark, 2)
  for (let i = 0; i < 23; i++)
    a.box(0, 0.079, -0.617 + 0.024 * i, 0.076, 0.016, 0.012, i % 5 ? steel : dark, 2)
  for (let i = 0; i < 9; i++)
    a.rod([0, 0, -0.65 - i * 0.014], [0, 0, -0.657 - i * 0.014], 0.039, i === 5 ? orange : steel, 2, 12)
  a.rod([0, 0, -0.76], [0, 0, -0.82], 0.042, black, 2, 8)
  a.soft(0, 0.08, -0.593, 0.018, 0.065, 0.035, black, 2, 0.005)
  a.box(0, 0.114, -0.59, 0.008, 0.006, 0.014, orange, 3)
  for (const q of [-1, 1]) {
    a.soft(q * 0.064, 0.023, -0.243, 0.011, 0.077, 0.127, orange, 1, 0.006)
    a.box(q * 0.071, 0.034, -0.245, 0.006, 0.022, 0.099, black)
    for (let j = 0; j < 3; j++) a.box(q * 0.075, 0.034, -0.22 - j * 0.022, 0.002, 0.012, 0.008, ice, 3, 0.28)
    a.box(q * 0.065, 0.029, -0.038, 0.008, 0.029, 0.173, black)
    a.box(q * 0.069, 0.032, -0.035, 0.009, 0.012, 0.12, steel, 2)
    a.box(q * 0.072, 0.033, 0.004, 0.011, 0.012, 0.047, silver, 2)
    for (let j = 0; j < 6; j++)
      a.box(q * 0.055, 0.017, -0.566 + j * 0.037, 0.005, 0.025, 0.019, black, 5, -0.22)
    for (let j = 0; j < 4; j++)
      a.rod([q * 0.062, -0.006, 0.046 - j * 0.099], [q * 0.069, -0.006, 0.046 - j * 0.099], 0.006, dark, 2, 7)
    a.soft(q * 0.055, -0.044, 0.036, 0.018, 0.065, 0.175, grip, 2, 0.007)
    for (let j = 0; j < 10; j++)
      a.box(q * 0.065, -0.05, 0.11 - j * 0.014, 0.005, 0.028, 0.005, black, 2, -0.36)
    a.box(q * 0.049, 0.045, 0.154, 0.013, 0.023, 0.145, orange)
    for (let j = 0; j < 5; j++) a.box(q * 0.055, -0.01, 0.141 + j * 0.024, 0.01, 0.057, 0.011, grip, 5)
  }
  // Holographic lens in a faceted hood.
  a.soft(0, 0.092, -0.153, 0.119, 0.046, 0.132, black, 2, 0.009)
  for (let j = 0; j < 2; j++)
    a.ring(0, 0.158, -0.174 + j * 0.054, 0.059, 0.0108, j ? steel : dark, 2, 0, 0, 0, 12)
  for (let j = 0; j < 12; j++) {
    const t = (j * Math.PI) / 6 + Math.PI / 12
    a.box(0.058 * Math.sin(t), 0.158 + 0.058 * Math.cos(t), -0.149, 0.031, 0.014, 0.054, black, 2, 0, 0, -t)
  }
  a.ring(0, 0.158, -0.116, 0.054, 0.0037, rubber, 5, 0, 0, 0, 24)
  for (const q of [-1, 1]) {
    a.soft(q * 0.059, 0.124, -0.147, 0.025, 0.071, 0.085, dark, 2, 0.007, 0, 0, -q * 0.14)
    a.rod([q * 0.059, 0.126, -0.147], [q * 0.083, 0.126, -0.147], 0.022, black, 2, 14)
    a.rod([q * 0.08, 0.126, -0.147], [q * 0.085, 0.126, -0.147], 0.012, steel, 2, 8)
    a.box(q * 0.056, 0.157, -0.105, 0.007, 0.003, 0.002, ice, 3)
  }
  a.soft(0, 0.094, -0.078, 0.094, 0.047, 0.035, dark, 2, 0.005)
  a.box(0, 0.094, -0.059, 0.075, 0.037, 0.004, black)
  a.box(0, 0.069, -0.054, 0.045, 0.003, 0.004, orange, 3)
}
function glove(a) {
  a.rod([-0.231, -0.302, 0.129], [-0.085, -0.102, -0.361], 0.088, 0x303b40, 5, 10, 0.055)
  a.rod([-0.19, -0.248, 0.012], [-0.127, -0.149, -0.229], 0.09, 0x565348, 5, 10, 0.071)
  a.rod([-0.145, -0.182, -0.16], [-0.107, -0.133, -0.284], 0.08, black, 5, 10, 0.066)
  a.rod([-0.13, -0.156, -0.223], [-0.125, -0.153, -0.242], 0.078, orange, 1, 10)
  a.soft(-0.158, -0.132, -0.218, 0.082, 0.059, 0.11, steel, 2, 0.014, -0.32, -0.24, 0.06)
  a.soft(-0.064, -0.071, -0.381, 0.105, 0.099, 0.162, rubber, 5, 0.035, -0.13, -0.1)
  a.soft(-0.081, -0.014, -0.376, 0.05, 0.072, 0.135, grip, 5, 0.024, -0.42)
  a.soft(-0.07, 0.013, -0.415, 0.043, 0.048, 0.079, rubber, 5, 0.017, -0.28)
  for (let j = 0; j < 4; j++) {
    a.soft(-0.009, -0.071, -0.432 + j * 0.032, 0.143, 0.039, 0.032, grip, 5, 0.012)
    a.soft(0.063, -0.038, -0.432 + j * 0.032, 0.036, 0.08, 0.03, rubber, 5, 0.011)
  }
}
export function weapon(view) {
  const s = new T.Scene(),
    cam = new T.PerspectiveCamera(58, 1, 0.015, 8),
    gunRoot = new T.Group()
  s.add(gunRoot)
  const a = new Batch()
  carbine(a)
  glove(a)
  const model = a.mesh(view.l.shader('WEAPON', 'PROP'), gunRoot)
  const simple = new Batch(true)
  carbine(simple)
  glove(simple)
  const low = simple.mesh(model.material).geometry,
    full = model.geometry
  const glass = new T.Mesh(
    new T.CircleGeometry(0.052, 32),
    new T.MeshBasicMaterial({ color: 0x219ead, opacity: 0.18, transparent: true, depthWrite: false }),
  )
  glass.position.set(0, 0.158, -0.149)
  gunRoot.add(glass)
  const dot = halo(gunRoot, 0, 0.158, -0.112, 0.015, 0.015, 0xff3913, 1)
  const count = decal(gunRoot, label('28', '#8dffff'), 0, 0.094, -0.056, 0.043, 0.038)
  const nums = Array.from({ length: 29 }, (_, j) =>
    label(String(j).padStart(2, '0'), j < 7 ? '#ff5e23' : '#93faff', 72),
  )
  decal(gunRoot, label('V  /  2 8', '#292b2b'), -0.066, -0.006, -0.079, 0.105, 0.025, -X)
  const fire = new T.Group()
  gunRoot.add(fire)
  fire.position.set(0, 0, -0.84)
  halo(fire, 0, 0, 0, 0.48, 0.48, 0xff7c23, 0.94)
  halo(fire, 0, 0, 0, 0.22, 0.13, 0xfff6aa, 1)
  const f = new Batch()
  for (let j = 0; j < 7; j++) {
    const t = j * 2.4
    f.rod([0, 0, 0], [0.13 * Math.cos(t), 0.13 * Math.sin(t), -0.11], 0.023, 0xffce71, 3, 4, 0.001)
  }
  f.mesh(view.l.shader('WEAPON', 'PROP'), fire)
  let sway = 0,
    prev = 0
  return function render(p, time, dt, motion) {
    model.geometry = view.l.fast ? low : full
    const ads = p.ads,
      hip = 1 - ads,
      cycle = p.load / gun.reload,
      drop = Math.sin(cycle * Math.PI) ** 2
    sway += ((Math.abs(prev - p.yaw) < 0.3 ? prev - p.yaw : 0) - sway) * (1 - Math.exp(-dt * 11))
    prev = p.yaw
    cam.aspect = view.camera.aspect
    cam.fov = 58 + Math.max(0, 1.35 - cam.aspect) * 22
    cam.updateProjectionMatrix()
    const a = p.stride,
      b = p.bob * motion
    gunRoot.position.set(
      hip * (0.212 + 0.009 * b * Math.sin(a) + motion * (0.048 * sway + 0.002 * Math.sin(time * 1.7))) +
        0.087 * drop,
      -0.158 -
        hip * (0.094 + 0.009 * Math.sin(a * 2) * b + 0.003 * Math.sin(time * 2.3) * motion) -
        0.173 * drop -
        0.006 * p.kick,
      -0.389 + 0.098 * ads + 0.038 * p.kick + 0.035 * drop,
    )
    gunRoot.rotation.set(
      0.049 * hip + 0.065 * p.kick + 0.38 * drop,
      0.14 * hip + 0.58 * drop,
      -0.046 * hip - 0.014 * b * Math.sin(a) * hip - 0.65 * drop - 0.035 * p.lean * hip * motion,
      'YXZ',
    )
    count.material.map = nums[p.ammo]
    fire.visible = p.flash > 0
    fire.rotation.z = time * 59
    fire.scale.setScalar(0.98 - 0.59 * ads)
    dot.visible = ads < 0.94
    view.r.clearDepth()
    view.r.render(s, cam)
  }
}

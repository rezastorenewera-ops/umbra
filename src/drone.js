import * as T from 'three'
import { Batch, paint as C, X, halo } from './geometry.js'

const { steel, silver, chalk, red, black, orange, dark } = C
function sentry(heavy, hero, cheap) {
  const a = new Batch(cheap),
    shell = heavy ? 0xb8310a : 0xd4d0bb,
    secondary = heavy ? 0xe9e4cf : red
  // Armored central gimbal, visor, chin gun.
  a.soft(0, 0, 0, 1.01, 0.68, 1.02, dark, 2, 0.16)
  a.soft(0, 0.22, 0.03, 1.08, 0.34, 1.13, shell, 1, 0.11, 0.065)
  a.soft(0, 0.065, 0.466, 0.96, 0.325, 0.32, black, 2, 0.087)
  a.soft(0, 0.081, 0.64, 0.66, 0.078, 0.025, 0xff2105, 3, 0.022)
  a.rod([0, 0.09, 0.597], [0, 0.09, 0.699], 0.169, black, 2, 16)
  a.ring(0, 0.09, 0.707, 0.126, 0.018, steel, 2)
  a.rod([0, 0.09, 0.689], [0, 0.09, 0.72], 0.103, 0xff2004, 3, 16, 0.091)
  a.rod([0, 0.09, 0.714], [0, 0.09, 0.733], 0.061, 0xfff5bd, 3, 12)
  a.soft(0, -0.19, 0.235, 0.78, 0.196, 0.69, steel, 2, 0.069)
  a.rod([0, -0.287, 0.05], [0, -0.287, 0.66], 0.101, black, 2, 10)
  a.rod([0, -0.287, 0.588], [0, -0.287, 0.68], 0.108, silver, 2, 10)
  a.rod([0, -0.287, 0.65], [0, -0.287, 0.698], 0.071, black, 2, 10)
  a.box(0, 0.406, 0.003, 0.36, 0.05, 0.47, dark)
  for (let i = 0; i < 5; i++) a.box(0, 0.435, 0.175 - i * 0.09, 0.32, 0.024, 0.04, steel, 2)
  for (const side of [-1, 1]) {
    const b = side
    a.rod([b * 0.29, -0.041, 0.02], [b * 0.95, 0.098, -0.02], 0.18, steel, 2, 8)
    a.rod([b * 0.29, -0.041, 0.02], [b * 0.75, -0.18, -0.02], 0.081, black, 2, 8)
    a.soft(b * 0.416, 0.237, 0.389, 0.23, 0.27, 0.511, shell, 1, 0.058, 0.27, b * 0.08, b * 0.27)
    a.soft(b * 0.36, -0.17, 0.45, 0.154, 0.13, 0.316, shell, 1, 0.039, -0.13, 0, -b * 0.32)
    a.box(b * 0.24, -0.169, 0.586, 0.119, 0.031, 0.027, orange, 3)
    a.soft(b * 0.247, 0.326, 0.46, 0.056, 0.046, 0.273, secondary, 1, 0.006, 0.21)
    a.soft(b * 0.46, 0.143, -0.437, 0.21, 0.479, 0.35, dark, 2, 0.052)
    // Shoulder turbines, thrust rings and stabilizers.
    a.rod([b * 0.966, -0.18, -0.056], [b * 1.09, 0.34, -0.125], 0.251, dark, 2, 12, 0.28)
    a.rod([b * 0.963, -0.24, -0.056], [b * 0.977, -0.166, -0.058], 0.202, orange, 3, 12, 0.231)
    a.rod([b * 0.954, -0.29, -0.05], [b * 0.969, -0.248, -0.055], 0.217, black, 2, 12, 0.221)
    a.soft(b * 1.047, 0.186, -0.033, 0.507, 0.457, 0.922, shell, 1, 0.108, 0.19, 0.083 * b, -0.22 * b)
    a.soft(b * 1.073, 0.019, 0.371, 0.417, 0.29, 0.152, black, 2, 0.047, 0.23, 0.09 * b, -0.22 * b)
    for (let j = 0; j < 4; j++)
      a.box(
        b * 1.07,
        -0.079 + j * 0.055,
        0.432 + j * 0.014,
        0.314,
        0.025,
        0.044,
        j === 2 ? red : steel,
        j === 2 ? 3 : 2,
        0.19,
        0.09 * b,
        -b * 0.195,
      )
    a.soft(b * 1.29, 0.233, -0.118, 0.08, 0.252, 0.61, secondary, 1, 0.032, 0.13, 0.062 * b, -b * 0.22)
    a.soft(b * 1.21, 0.431, -0.466, 0.15, 0.6, 0.333, dark, 2, 0.039, -0.49, 0.08 * b, -b * 0.46)
    a.box(b * 1.325, 0.636, -0.567, 0.153, 0.144, 0.338, shell, 1, -0.49, 0.08 * b, -b * 0.46)
    a.box(b * 1.35, 0.681, -0.598, 0.158, 0.047, 0.341, orange, 3, -0.49, 0.08 * b, -b * 0.46)
    a.rod([b * 0.97, -0.14, -0.197], [b * 1.205, -0.56, -0.46], 0.085, steel, 2, 6, 0.048)
    a.rod([b * 1.205, -0.56, -0.46], [b * 1.21, -0.69, -0.336], 0.051, black, 2, 6, 0.026)
    if (heavy) {
      a.soft(b * 0.631, 0.43, -0.27, 0.23, 0.206, 0.858, steel, 2, 0.042, 0.11)
      a.rod([b * 0.611, 0.425, -0.12], [b * 0.674, 0.812, -0.612], 0.025, black)
      a.rod([b * 0.63, 0.423, -0.189], [b * 0.666, 0.683, -0.616], 0.014, black)
      a.soft(b * 0.583, -0.232, 0.115, 0.177, 0.193, 0.737, black, 2, 0.035)
      for (let j = 0; j < 2; j++)
        a.rod(
          [b * (0.556 + j * 0.071), -0.232, 0.359],
          [b * (0.556 + j * 0.071), -0.232, 0.651],
          0.031,
          steel,
          2,
          8,
        )
    }
    if (hero) {
      for (let j = 0; j < 7; j++) {
        a.box(b * 1.341, 0.211, -0.38 + j * 0.063, 0.012, 0.131, 0.026, black, 2, 0.29, 0.05 * b, -b * 0.22)
        a.box(b * 0.537, 0.28, 0.224 - j * 0.059, 0.02, 0.077, 0.031, black, 2, -0.29)
      }
      for (let j = 0; j < 3; j++) {
        a.rod([b * 0.424, 0.32, 0.602 - j * 0.054], [b * 0.424, 0.33, 0.621 - j * 0.054], 0.015, black, 2, 6)
        a.rod(
          [b * 0.87, -0.135, 0.009 + j * 0.066],
          [b * 0.51, -0.159, 0.03 + j * 0.066],
          0.019,
          secondary,
          2,
          7,
        )
      }
    }
  }
  return a
}
export function factory(v) {
  const cache = {}
  return function drone(heavy = false, hero = false) {
    const key = hero ? 'hero' : heavy ? 'elite' : 'basic'
    if (!cache[key]) cache[key] = sentry(heavy, hero).mesh(v.l.shader('PROP'))
    const source = cache[key],
      root = new T.Group(),
      material = v.l.shader('PROP')
    const body = new T.Mesh(source.geometry, material)
    root.add(body)
    if (!hero && !cache[key + 'lite'])
      cache[key + 'lite'] = sentry(heavy, false, true).mesh(material).geometry
    const eye = halo(root, 0, 0.09, 0.759, 1.92, 1.19, 0xff1c00, 0.82)
    const streak = halo(root, 0, 0.09, 0.76, 2.45, 0.115, 0xff2602, 0.88)
    const jet = []
    for (const q of [-1, 1]) jet.push(halo(root, q * 0.969, -0.339, -0.051, 0.51, 0.96, 0xff6416, 0.86))

    const size = hero ? 1 : heavy ? 1.36 : 0.82
    root.scale.setScalar(size)
    function update(time, hit, charge) {
      body.geometry = !hero && v.l.fast ? cache[key + 'lite'] : source.geometry
      material.uniforms.hit.value = hit * 4.6
      eye.scale.set(1.8 + charge * 2, 1.1 + charge, 1)
      streak.material.opacity = 0.71 + 0.08 * Math.sin(time * 4) + 0.21 * charge
      for (const j of jet) j.scale.y = 0.79 + 0.09 * Math.sin(time * 44) + charge * 0.42
    }
    return { root, update }
  }
}

import * as T from 'three'
import { random } from './config.js'
export function grain() {
  const rng = random(4435),
    size = 512,
    data = new Uint8Array(size * size * 4)
  const field = new Float32Array(size * size)
  for (let f = 4; f <= size; f *= 2) {
    const grid = Float32Array.from({ length: f * f }, () => rng() - 0.5)
    for (let y = 0; y < size; y++) {
      const gy = (y * f) / size,
        top = Math.floor(gy) * f,
        bot = (top + f) % (f * f),
        b = gy % 1
      for (let x = 0; x < size; x++) {
        const gx = (x * f) / size,
          i = Math.floor(gx),
          j = (i + 1) % f,
          a = gx % 1
        field[y * size + x] +=
          ((grid[top + i] * (1 - a) + grid[top + j] * a) * (1 - b) +
            (grid[bot + i] * (1 - a) + grid[bot + j] * a) * b) *
          Math.pow(f / 4, -0.42)
      }
    }
  }
  for (let k = 0; k < field.length; k++) {
    const v = field[k],
      i = k * 4
    data[i] = Math.max(0, Math.min(255, v * 135 + 126))
    data[i + 1] = rng() * 255
    data[i + 2] = Math.max(0, Math.min(255, 127 + (field[(k + 1) % field.length] - v) * 600))
    data[i + 3] = Math.max(0, Math.min(255, 127 + (field[(k + 512) % field.length] - v) * 600))
  }
  const tex = new T.DataTexture(data, size, size)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.generateMipmaps = true
  tex.minFilter = T.LinearMipMapLinearFilter
  tex.magFilter = T.LinearFilter
  tex.needsUpdate = true
  return tex
}
export function label(text, ink = '#f4eee0', size = 128, weight = 800) {
  const a = document.createElement('canvas'),
    ctx = a.getContext('2d')
  const font = weight + ' ' + size + 'px BarlowCond, sans-serif'
  ctx.font = font
  a.width = Math.ceil(ctx.measureText(text).width) + 10
  a.height = size * 1.27
  ctx.font = font
  ctx.fillStyle = ink
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 5, a.height * 0.49)
  const tex = new T.CanvasTexture(a)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}
export function decal(parent, tex, x, y, z, w, h, ry = 0, rx = 0) {
  const m = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  )
  m.position.set(x, y, z)
  m.rotation.set(rx, ry, 0, 'YXZ')
  parent.add(m)
  return m
}

export const arena = { x: 21, z: 25, eye: 1.62, radius: 0.39, startZ: 17 }
export const gun = { interval: 0.108, mag: 28, reload: 1.42, range: 96 }
export const blocks = []
function wall(x, z, w, h, d, kind = 'wall') {
  blocks.push({ x, z, w, h, d, kind, x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 })
}
wall(-22, 0, 2, 5, 54)
wall(22, 0, 2, 5, 54)
wall(0, 26, 42, 3.7, 2)
wall(0, -26, 42, 1.1, 2)
for (const side of [-1, 1]) {
  wall(side * 8, side * 9, 4.7, 3.7, 4.1, 'relay')
  wall(side * 9, -side * 10, 5.4, 2.3, 3.3, 'cargo')
  wall(side * 16, -side * 1.6, 3.2, 3.5, 6, 'relay')
  wall(side * 4.5, side * 1, 3.4, 1.33, 2.2, 'cover')
  wall(side * 13, side * 17, 3.4, 1.33, 2.2, 'cover')
}
wall(-12, -23.5, 14, 7.4, 3, 'gate')
wall(16, -23.5, 8, 4.5, 3, 'gate')
export function random(seed = 17) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
export const clamp = (n, a, b) => Math.max(a, Math.min(n, b))

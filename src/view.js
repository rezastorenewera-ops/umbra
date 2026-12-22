import * as T from 'three'
import { makeArena } from './arena.js'
import { lights } from './lighting.js'
export function view(canvas) {
  const r = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false,
  })
  const s = new T.Scene(),
    camera = new T.PerspectiveCamera(68, 1, 0.045, 340),
    mirrorCam = camera.clone(),
    l = lights()
  const floor = makeArena(r, s, l)
  r.autoClear = false
  r.info.autoReset = false
  function resize(scale = 1, reflect = true) {
    const aspect = innerWidth / innerHeight,
      w = Math.round(Math.min(devicePixelRatio, 1700 / innerWidth, 1000 / innerHeight) * innerWidth * scale),
      h = Math.round(w / aspect)
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    r.setSize(w, h, false)
    l.uniforms.screen.value.set(w, h)
    l.mirror.setSize(Math.ceil(w * 0.41), Math.ceil(h * 0.41))
    l.uniforms.reflectOn.value = reflect ? 1 : 0
    l.detail(scale < 0.7)
    l.uniforms.fast.value = l.fast ? 1 : 0
  }
  resize()
  function draw() {
    r.info.reset()
    if (l.uniforms.reflectOn.value) {
      mirrorCam.copy(camera)
      mirrorCam.position.y *= -1
      mirrorCam.rotation.set(-camera.rotation.x, camera.rotation.y, -camera.rotation.z, 'YXZ')
      floor.visible = false
      r.setRenderTarget(l.mirror)
      r.clear()
      r.render(s, mirrorCam)
      r.setRenderTarget(null)
      floor.visible = true
    }
    r.clear()
    r.render(s, camera)
  }
  return { r, s, camera, l, draw, resize }
}

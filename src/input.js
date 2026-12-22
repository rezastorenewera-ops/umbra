export class Input {
  keys = new Set()
  sens = 1
  dx = 0
  dy = 0
  fire = false
  aim = false
  reload = false
  tap = false
  pad = { x: 0, z: 0 }
  constructor(canvas, active, pause) {
    this.canvas = canvas
    this.active = active
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return
      if (['Escape', 'KeyP'].includes(e.code) && active()) {
        e.preventDefault()
        pause()
      }
      if (!active()) return
      this.keys.add(e.code)
      if (e.code === 'KeyR') this.reload = true
      if (e.code === 'Space') {
        this.fire = this.tap = true
        e.preventDefault()
      }
    })
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code)
      if (e.code === 'Space') this.fire = false
    })
    window.addEventListener('blur', () => {
      this.clear()
      if (active()) pause()
    })
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && active()) pause()
    })
    canvas.addEventListener('pointerdown', (e) => {
      if (!active() || e.pointerType === 'touch') return
      if (!document.pointerLockElement) this.lock()
      if (e.button === 0) this.fire = this.tap = true
      if (e.button === 2) this.aim = true
    })
    window.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'touch') return
      if (e.button === 0) this.fire = false
      if (e.button === 2) this.aim = false
    })
    window.addEventListener('mousemove', (e) => {
      if (active() && (document.pointerLockElement || e.buttons)) {
        // Some pointer-lock hosts warp to the origin after every button event.
        const magnitude = Math.hypot(e.movementX, e.movementY)
        if (
          magnitude > Math.min(innerWidth, innerHeight) * 0.29 &&
          ((!e.clientX && !e.clientY) || this.justLocked || performance.now() - this.lockTime < 300)
        )
          return
        if (magnitude > 0) this.justLocked = false
        this.dx += e.movementX
        this.dy += e.movementY
      }
    })
    document.addEventListener('contextmenu', (e) => e.preventDefault())
    document.addEventListener('pointerlockchange', () => {
      if (this.locked && !document.pointerLockElement && active()) pause()
      this.locked = !!document.pointerLockElement
      this.justLocked = this.locked
      this.lockTime = performance.now()
    })
  }
  lock() {
    try {
      this.canvas.requestPointerLock?.()?.catch(() => {})
    } catch {}
  }
  clear() {
    this.resetStick?.()
    this.keys.clear()
    this.fire = this.aim = this.reload = this.tap = false
    this.dx = this.dy = this.pad.x = this.pad.z = 0
  }
  axis() {
    const k = (c) => Number(this.keys.has(c))
    return {
      x: k('KeyD') - k('KeyA') + this.pad.x,
      z: k('KeyS') - k('KeyW') + this.pad.z,
      fast: k('ShiftLeft') || k('ShiftRight'),
    }
  }
  look(p, dt) {
    const k = (c) => Number(this.keys.has(c)),
      s = (1 - 0.44 * p.ads) * this.sens
    p.yaw -= (this.dx * 0.0021 + (k('ArrowRight') - k('ArrowLeft')) * dt * 2.25) * s
    p.pitch = Math.max(
      -1.38,
      Math.min(1.38, p.pitch - (this.dy * 0.0021 + (k('ArrowDown') - k('ArrowUp')) * dt * 1.6) * s),
    )
    this.dx = this.dy = 0
  }
}
export function touchControls(input, el) {
  const stick = el('walk'),
    thumb = stick.firstElementChild
  function bind(node, fn) {
    const pointers = new Map()
    const end = (e) => {
      const prev = pointers.get(e.pointerId)
      if (!prev) return
      pointers.delete(e.pointerId)
      fn(e, 'end', prev)
    }
    node.addEventListener('pointerdown', (e) => {
      if (!input.active() || e.pointerType !== 'touch') return
      e.preventDefault()
      node.setPointerCapture(e.pointerId)
      const now = { x: e.clientX, y: e.clientY }
      pointers.set(e.pointerId, now)
      fn(e, 'start', now)
    })
    node.addEventListener('pointermove', (e) => {
      const prev = pointers.get(e.pointerId)
      if (!prev || !input.active()) return
      fn(e, 'move', prev)
      prev.x = e.clientX
      prev.y = e.clientY
    })
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) node.addEventListener(name, end)
  }
  bind(stick, (e, action) => {
    const a = stick.getBoundingClientRect(),
      r = a.width * 0.37
    const x = e.clientX - a.left - a.width / 2,
      z = e.clientY - a.top - a.height / 2
    const k = action === 'end' ? 0 : 1 / Math.max(r, Math.hypot(x, z))
    input.pad.x = x * k
    input.pad.z = z * k
    thumb.style.transform = 'translate(' + x * k * r + 'px,' + z * k * r + 'px)'
  })
  function drag(e, action, prev) {
    const k = (1.18 / Math.min(innerHeight, innerWidth)) * 670
    if (action === 'move') {
      input.dx += (e.clientX - prev.x) * k
      input.dy += (e.clientY - prev.y) * k
    }
  }
  bind(input.canvas, drag)
  bind(el('fire'), (e, action, prev) => {
    if (action === 'start') input.fire = input.tap = true
    if (action === 'end') input.fire = false
    drag(e, action, prev)
  })
  el('aim').onclick = () => {
    input.aim = !input.aim
    el('aim').classList.toggle('active', input.aim)
  }
  el('reload').onclick = () => (input.reload = true)
  input.resetStick = () => {
    thumb.style.transform = ''
    el('aim').classList.remove('active')
  }
}

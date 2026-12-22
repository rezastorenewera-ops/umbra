import * as T from 'three'
import { factory } from './drone.js'
import { halo, glowTexture } from './geometry.js'
import { gun, random } from './config.js'
import { weapon } from './weapon.js'
export function effects(v) {
  const { s, camera: c, l } = v,
    create = factory(v),
    wep = weapon(v),
    hero = create(true, true)
  const mobs = [],
    shadows = [],
    shots = [],
    rng = random(4722),
    party = new T.Group()
  s.add(hero.root, party)
  const contact = new T.MeshBasicMaterial({
    map: glowTexture(),
    color: 0x04070c,
    transparent: true,
    opacity: 0.91,
    depthWrite: false,
  })
  const disk = new T.PlaneGeometry(1, 1)
  const dust = new T.BufferGeometry(),
    flurry = []
  for (let i = 0; i < 355; i++) flurry.push((rng() - 0.5) * 42, rng() * 14, (rng() - 0.5) * 50)
  dust.setAttribute('position', new T.Float32BufferAttribute(flurry, 3))
  const motes = new T.Points(
    dust,
    new T.PointsMaterial({
      color: 0xffad50,
      size: 0.062,
      map: glowTexture(),
      blending: T.AdditiveBlending,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
    }),
  )
  s.add(motes)
  const particles = [],
    temp = new T.Object3D(),
    sparks = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 256)
  sparks.frustumCulled = false
  sparks.count = 0
  party.add(sparks)
  const flash = halo(party, 0, 0, 0, 1, 1, 0xff6e12, 0)
  let burn = 0
  function burst(loc, num, life, speed) {
    for (let i = 0; i < num; i++) {
      const vel = new T.Vector3(rng() - 0.5, rng() - 0.21, rng() - 0.5)
        .normalize()
        .multiplyScalar(speed * (0.1 + rng()))
      particles.push({
        pos: loc.clone(),
        vel,
        life: life * (0.45 + rng()),
        c: new T.Color([0xff4d0e, 0xffaf21, 0xfffb9b, 0xff7812][i % 4]),
      })
    }
  }
  function on(name, data, p) {
    if (name === 'shot') {
      if (data.dist < gun.range) burst(data.point, data.victim ? 17 : 8, 0.23, 5)
      l.uniforms.flashPoint.value.copy(p.pos).addScaledVector(data.dir, 1.1)
      l.uniforms.flashPoint.value.y -= 0.27
    }
    if (name === 'kill') {
      burst(data.pos, 67, 0.51, 9)
      flash.position.copy(data.pos)
      burn = 0.32
    }
    if (name === 'spark') burst(data.pos, 7, 0.2, 3)
  }
  function animate(dt) {
    burn = Math.max(0, burn - dt)
    flash.material.opacity = burn * 3.2
    flash.scale.setScalar(4 + burn * 5)
    let count = 0
    for (let j = particles.length - 1; j >= 0; j--) {
      const k = particles[j]
      k.life -= dt
      k.vel.y -= 8 * dt
      k.pos.addScaledVector(k.vel, dt)
      if (k.life <= 0 || k.pos.y < 0.01 || count >= 256) {
        particles.splice(j, 1)
        continue
      }
      temp.position.copy(k.pos)
      temp.lookAt(k.pos.clone().add(k.vel))
      const r = 0.027 * Math.min(1, k.life * 11)
      temp.scale.set(r, r, r * 5.6)
      temp.updateMatrix()
      sparks.setMatrixAt(count, temp.matrix)
      sparks.setColorAt(count++, k.c)
    }
    sparks.count = count
    sparks.instanceMatrix.needsUpdate = true
    if (sparks.instanceColor) sparks.instanceColor.needsUpdate = true
  }
  const boltBase = new T.CapsuleGeometry(0.077, 0.43, 3, 7),
    boltMat = new T.MeshBasicMaterial({ color: 0xffe7af })
  function draw(game, dt, menu, time, motion = 1, skip = false) {
    const { ai, p, clock } = game
    hero.root.visible = menu
    party.visible = !menu
    motes.position.set(Math.sin(time * 0.16) * 3, Math.sin(time * 0.53) * 0.4, Math.cos(time * 0.12) * 3)
    if (menu) {
      l.uniforms.flash.value = 0
      const portrait = c.aspect < 1
      c.position.set(0.41, 1.21, 16.71)
      c.rotation.set(portrait ? -0.021 : 0.09, portrait ? -0.397 : 0.106, 0, 'YXZ')
      c.fov = portrait ? 74 : 57
      const d = portrait ? Math.max(4.5, 2.79 / c.aspect) : Math.max(4.41, 7.31 / c.aspect)
      const center = new T.Vector3(portrait ? -0.049 : 0.416, portrait ? 0.304 : -0.166, -1)
      c.updateProjectionMatrix()
      hero.root.position.copy(
        center.unproject(c).sub(c.position).normalize().multiplyScalar(d).add(c.position),
      )
      hero.root.position.y += Math.sin(time * 1.65) * 0.058
      hero.root.rotation.set(
        0.105,
        -0.66 + Math.sin(0.71 * time) * 0.083,
        -0.205 + 0.05 * Math.sin(time * 1.2),
        'YXZ',
      )
      hero.update(time, 0, 0)
    } else {
      const shake = p.shake * motion
      c.fov = 68 - 23 * p.ads + Math.max(0, 1.3 - c.aspect) * 11
      c.position.copy(p.pos)
      c.position.y += Math.sin(clock * 2) * 0.002 * motion
      c.rotation.set(
        p.pitch + p.kick * 0.013 + Math.sin(clock * 164) * shake * 0.098,
        p.yaw + Math.sin(clock * 221) * shake * 0.067,
        (p.lean * 0.008 + Math.sin(p.stride) * p.bob * 0.005) * (1 - p.ads) * motion,
        'YXZ',
      )
      c.updateProjectionMatrix()
      l.uniforms.flash.value = p.flash * 7.1
      for (let j = 0; j < Math.max(ai.drones.length, mobs.length); j++) {
        const t = ai.drones[j]
        let a = mobs[j]
        if (!shadows[j]) {
          const shadow = (shadows[j] = new T.Mesh(disk, contact))
          shadow.rotation.x = -Math.PI / 2
          party.add(shadow)
        }
        const shadow = shadows[j]
        shadow.visible = !!(t && t.hp > 0)
        if (shadow.visible) {
          shadow.position.set(t.pos.x, 0.026, t.pos.z)
          shadow.scale.set(t.r * 5.2, t.r * 3.6, 1)
        }
        if (!t || t.hp <= 0) {
          if (a) a.root.visible = false
          continue
        }
        if (!a || a.heavy !== !!t.heavy) {
          if (a) party.remove(a.root)
          a = mobs[j] = create(!!t.heavy)
          a.heavy = !!t.heavy
          party.add(a.root)
        }
        const obj = a.root
        obj.visible = true
        obj.position.copy(t.pos)
        obj.lookAt(p.pos)
        obj.rotateX(0.06 + 0.075 * Math.sin(clock * 2 + t.phase))
        obj.rotateZ(0.096 * t.side + 0.04 * Math.sin(clock + t.phase))
        a.update(clock, t.hit, t.charge)
      }
      for (let j = 0; j < Math.max(shots.length, ai.bolts.length); j++) {
        const bolt = ai.bolts[j]
        if (!shots[j]) {
          const m = new T.Mesh(boltBase, boltMat)
          shots.push(m)
          party.add(m)
          halo(m, 0, 0, 0, 1.7, 1.7, 0xff2600, 1)
          halo(m, 0, 0, 0, 0.6, 0.56, 0xff4f00, 1)
        }
        const m = shots[j]
        m.visible = !!bolt
        if (bolt) {
          m.position.copy(bolt.pos)
          m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), bolt.v)
        }
      }
      animate(dt)
    }
    if (skip) return
    v.draw()
    if (!menu) wep(p, clock, dt, motion)
  }
  return {
    draw,
    on,
    reset() {
      particles.length = 0
      burn = 0
      sparks.count = 0
    },
  }
}

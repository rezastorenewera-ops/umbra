// Capture fixed-step inputs via the debug build. Victory and damage use the same simulation as release.
const assert = require('node:assert/strict'),
  fs = require('fs')
;(async () => {
  const b = await require('./launch.cjs')(),
    record = !!process.env.FILM
  try {
    const p = await b.newPage({
      viewport: record ? { width: 960, height: 540 } : { width: 1440, height: 810 },
    })
    const errors = []
    p.on('pageerror', (e) => {
      errors.push(e.message)
      console.log(e.message)
    })
    p.on('console', (m) => {
      if (m.type() === 'error') {
        errors.push(m.text())
        console.log(m.text())
      }
    })
    await p.addInitScript(() => {
      window.manualFrames = true
      localStorage.setItem('umbra-07', JSON.stringify({ quality: 'high' }))
      window.cues = []
    })
    await p.goto('file://' + process.cwd() + '/dist/UMBRA.html')
    await p.waitForFunction(() => !!window.stepFrame, null, { polling: 120 })
    const snap = async (name) => {
      await p.evaluate(() => redraw())
      await p.screenshot({ path: 'runs/' + name + '.png', timeout: 60000 })
    }
    await p.evaluate(() => {
      stepFrame(0.1)
      filmAudio.init = () => {}
      filmAudio.note = (...args) => cues.push([window.cursor || 0, ...args])
    })
    if (!record) await snap('06-title')
    await p.evaluate((skip) => {
      document.querySelector('#start').click()
      window.skipPresent = skip
    }, !record)
    await p.evaluate(() => {
      let lock = null,
        v = 0
      window.driveToNext = (n, dt) => {
        const g = inspectGame(),
          p = g.p
        if (g.over) return { over: g.over, ended: true }
        const t = n * dt
        window.cursor = t
        let fire = false,
          ads = false,
          dx = 0,
          dy = 0,
          x = 0,
          z = 0
        if (!lock || lock.hp <= 0) {
          lock = g.ai.drones
            .filter((d) => d.hp > 0)
            .sort((a, b) => a.pos.distanceTo(p.pos) - b.pos.distanceTo(p.pos))[0]
          v = t
        }
        if (lock) {
          const diff = lock.pos.clone().sub(p.pos).normalize()
          if (!g.gap && t - v > 0.16) {
            const a = Math.atan2(-diff.x, -diff.z) - p.yaw,
              b = Math.asin(diff.y) - p.pitch
            const err = Math.atan2(Math.sin(a), Math.cos(a))
            dx = err * (1 - Math.exp(-13 * dt))
            dy = b * (1 - Math.exp(-13 * dt))
            fire = t > 0.72 && Math.abs(err) < 0.068 && Math.abs(b) < 0.09 && t - v > 0.35
            ads = (g.kills === 1 || g.kills === 4 || !!lock.heavy) && t - v > 0.1
          }
          if (t < 0.9) z = -0.56
          if (t > 1.3 && t < 3.2) x = 0.56
          if (t >= 3.2 && t < 5.6) x = -0.55
          if (t > 6) x = Math.sin(t * 2.1) * 0.72
        } else {
          dx = -p.yaw * (1 - Math.exp(-dt * 3))
          dy = (0.014 - p.pitch) * (1 - Math.exp(-dt * 3))
        }
        drive(dx, dy, x, z, fire, ads)
        stepFrame(dt)
        return {
          time: +t.toFixed(2),
          wave: g.wave,
          shots: g.shots,
          hits: g.hits,
          kills: g.kills,
          ads: p.ads,
          flash: p.flash,
          yaw: p.yaw,
          life: p.hp,
          over: g.over,
          score: g.score,
        }
      }
    })
    let last = '',
      end,
      marks = new Set()
    if (record) fs.mkdirSync('frames', { recursive: true })
    const dt = record ? 1 / 24 : 1 / 7
    for (let j = 0; j < Math.ceil((record ? 11 : 40) / dt); j++) {
      const st = await p.evaluate(([i, delta]) => driveToNext(i, delta), [j, dt])
      const key = st.wave + '-' + st.kills
      if (key !== last || st.over) {
        console.log(JSON.stringify(st))
        last = key
      }
      if (record) {
        await p.screenshot({
          path: 'frames/' + String(j).padStart(4, '0') + '.jpg',
          type: 'jpeg',
          quality: 93,
          timeout: 20000,
        })
        if (j % 24 === 23) console.log('captured', j + 1)
      } else {
        for (const [name, test] of [
          ['06-arena', j === 3],
          ['06-fire', st.flash > 0 && st.shots > 0 && st.hits > 0],
          ['06-sight', st.ads > 0.9],
          ['06-wave2', st.wave === 2 && st.shots >= 11],
          ['06-warden', st.wave === 3 && st.shots >= 30],
          ['06-result', st.over],
        ]) {
          if (test && !marks.has(name)) {
            marks.add(name)
            await snap(name)
          }
        }
      }
      if (st.over) {
        end = st
        break
      }
    }
    if (record) {
      const audio = await p.evaluate(async () => {
        const rate = 24000,
          c = new OfflineAudioContext(1, rate * 11, rate)
        const out = c.createGain(),
          lim = c.createDynamicsCompressor()
        out.gain.value = 0.6
        out.connect(lim)
        lim.connect(c.destination)
        const noise = c.createBuffer(1, rate * 2, rate),
          d = noise.getChannelData(0)
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
        const wind = c.createBufferSource(),
          f = c.createBiquadFilter()
        wind.buffer = noise
        wind.loop = true
        wind.connect(f)
        f.type = 'lowpass'
        f.frequency.value = 325
        f.connect(out)
        wind.start()
        for (const hz of [46.25, 69.45]) {
          const o = c.createOscillator(),
            g = c.createGain()
          o.frequency.value = hz
          g.gain.value = 0.032
          o.connect(g)
          g.connect(out)
          o.start()
        }
        const a = new filmAudio.constructor()
        Object.assign(a, { ctx: c, out, ready: true, noise })
        for (const [t, h, h2, dur, vol, kind, delay] of cues)
          a.note(h, h2, dur, vol, kind || 'sine', t + (delay || 0))
        const arr = (await c.startRendering()).getChannelData(0)
        const bytes = new Uint8Array(arr.buffer)
        let str = ''
        for (let i = 0; i < bytes.length; i += 8192)
          str += String.fromCharCode(...bytes.subarray(i, i + 8192))
        return btoa(str)
      })
      fs.writeFileSync('frames/game.f32', Buffer.from(audio, 'base64'))
    } else {
      assert.equal(end?.over, 'won')
      assert.equal(end.kills, 14)
    }
    assert.deepEqual(errors, [])
    console.log('PASS')
  } finally {
    await b.close()
  }
})()

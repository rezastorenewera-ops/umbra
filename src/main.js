import { view } from './view.js'
import { Input, touchControls } from './input.js'
import { effects } from './effects.js'
import { Combat } from './combat.js'
import { hud, el, score } from './hud.js'
import { AudioBus } from './audio.js'

const touch = navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches
const pref = { sense: 100, quality: 'auto', motion: true, fpsToggle: false, best: 0, volume: 65, mute: false }
try {
  Object.assign(pref, JSON.parse(localStorage.getItem('umbra-07') || '{}'))
} catch {}
function save() {
  try {
    localStorage.setItem('umbra-07', JSON.stringify(pref))
  } catch {}
}
const audio = new AudioBus()
let state = 'home',
  panel = '',
  game,
  auto = touch ? 1 : 2,
  frame = 0,
  simTime = 0,
  carry = 0,
  last = 0,
  count = 0,
  span = 0,
  perfSpan = 0,
  perfCount = 0
const profile = () => (pref.quality === 'auto' ? auto : ['low', 'mid', 'high'].indexOf(pref.quality))
const running = () => state === 'play'
async function init() {
  document.body.classList.toggle('touch', touch)
  await Promise.all(
    ['800 80px BarlowCond', '600 16px Barlow', '500 12px Plex'].map((f) => document.fonts.load(f)),
  )
  const canvas = el('scene'),
    v = view(canvas),
    fx = effects(v),
    ui = hud(),
    input = new Input(canvas, running, pause)
  touchControls(input, el)
  function resize() {
    const q = state === 'home' && pref.quality === 'auto' ? 2 : profile()
    v.resize([0.56, 0.79, 1][q], q === 2)
  }
  function sound() {
    audio.muted = pref.mute || pref.volume === 0
    audio.volume = pref.volume / 100
    document.body.classList.toggle('off', audio.muted)
    audio.mix(running())
  }
  function setup() {
    input.sens = pref.sense * 0.01
    el('sensN').textContent = pref.sense + '%'
    el('volN').textContent = pref.volume + '%'
    el('fps').hidden = !pref.fpsToggle
    sound()
  }
  for (const name of ['sense', 'volume', 'motion', 'fpsToggle', 'quality']) {
    const e = el(name),
      check = e.type === 'checkbox'
    if (check) e.checked = pref[name]
    else e.value = pref[name]
    e.oninput = () => {
      pref[name] = check ? e.checked : name === 'quality' ? e.value : +e.value
      if (name === 'quality') {
        auto = touch ? 1 : 2
        resize()
      }
      if (name === 'volume') {
        pref.mute = false
        audio.init()
      }
      setup()
      save()
    }
    if (name === 'volume') e.onchange = () => audio.cue('ui')
  }
  function event(name, data) {
    audio.cue(name)
    if (name === 'shot' && data.victim) audio.cue('hit')
    fx.on(name, data, game.p)
    ui.event(name, data, game)
  }
  function mode(next) {
    state = next
    panel = ''
    input.clear()
    carry = 0
    perfSpan = perfCount = 0
    el('menu').hidden = next !== 'home'
    el('hud').hidden = next !== 'play'
    el('tools').hidden = running()
    el('backdrop').hidden = true
    el('damage').hidden = !running()
    if (!running() && document.pointerLockElement) document.exitPointerLock()
    if (running() && !touch) input.lock()
    el('best').textContent = score(pref.best)
    resize()
    sound()
  }
  function open(which) {
    panel = which
    el('backdrop').hidden = false
    for (const [key, id] of [
      ['controls', 'controlsPane'],
      ['settings', 'settingsPane'],
      ['summary', 'summary'],
    ])
      el(id).hidden = which !== key
    el('heading').textContent =
      which === 'summary' ? { paused: 'Paused', won: 'Sector clear', lost: 'Signal lost' }[state] : which
    el('closeBtn').hidden = which === 'summary' && state !== 'paused'
    el('tools').hidden = true
  }
  function summary() {
    open('summary')
    const results = el('results')
    results.replaceChildren()
    const accuracy = Math.round((100 * game.hits) / (game.shots || 1))
    for (const [text, n] of [
      ['Wave', game.wave + ' / 3'],
      ['Drones down', game.kills + ' / 14'],
      ['Accuracy', accuracy + '%'],
      ['Score', score(game.score)],
    ]) {
      const row = document.createElement('div'),
        b = document.createElement('b')
      row.textContent = text
      b.textContent = n
      row.append(b)
      results.append(row)
    }
    el('resume').textContent = state === 'paused' ? 'RESUME' : 'PLAY AGAIN'
  }
  function back() {
    if (panel === 'summary') {
      if (state === 'paused') mode('play')
      else mode('home')
    } else if (state === 'home') mode('home')
    else summary()
  }
  function start() {
    game = new Combat(event)
    ui.reset()
    fx.reset()
    mode('play')
    audio.init()
    sound()
    audio.cue('wave')
    last = performance.now()
  }
  function pause() {
    if (running()) {
      mode('paused')
      summary()
    }
  }
  for (const [id, fn] of Object.entries({
    start,
    pause,
    exit: () => mode('home'),
    resume: () => (state === 'paused' ? mode('play') : start()),
    closeBtn: back,
    help: () => open('controls'),
    settings: () => open('settings'),
    tune: () => open('settings'),
    soundBtn: () => {
      audio.init()
      if (!pref.volume) {
        pref.volume = 65
        el('volume').value = 65
        pref.mute = false
      } else pref.mute = !pref.mute
      setup()
      save()
    },
    fullBtn: async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else {
          await document.documentElement.requestFullscreen()
          if (touch) screen.orientation?.lock?.('landscape').catch(() => {})
        }
      } catch {
        el('fullBtn').hidden = true
      }
    },
  })) {
    el(id).onclick = () => {
      el(id).blur()
      if (id !== 'start' && id !== 'resume') audio.cue('ui')
      fn()
    }
  }
  if (!document.fullscreenEnabled) el('fullBtn').hidden = true
  document.addEventListener('visibilitychange', sound)
  window.addEventListener('resize', resize)
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.target.matches('select,input,button')) return
    if (e.code === 'KeyP' && state === 'paused' && panel === 'summary' && !e.defaultPrevented) mode('play')
    else if (e.code === 'Enter' && !panel && state === 'home') start()
    else if (e.code === 'Enter' && panel === 'summary') el('resume').click()
    else if (e.code === 'Escape' && panel && !e.defaultPrevented) back()
  })
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    pause()
    el('status').textContent = 'GRAPHICS INTERRUPTED · REOPEN TO RESTART'
    el('load').hidden = false
  })
  canvas.addEventListener('webglcontextrestored', () => location.reload())
  game = new Combat(event)
  setup()
  mode('home')
  const times = []
  let menuLast = -1e4
  function loop(ms) {
    if (!(__QA__ && window.manualFrames)) requestAnimationFrame(loop)
    if (document.hidden) {
      last = ms
      return
    }
    if (state === 'home' && ms - menuLast < 1000 / 32) return
    const elapsed = Math.max(0, ms - last) * 0.001,
      dt = Math.min(0.18, elapsed)
    last = ms
    simTime += dt
    if (running()) {
      carry += dt
      while (carry >= 1 / 120) {
        game.tick(input, 1 / 120)
        carry -= 1 / 120
      }
      audio.tick(game.p, game.clock)
      if (game.over) {
        pref.best = Math.max(pref.best, game.score)
        save()
        audio.cue(game.over)
        mode(game.over)
        summary()
      } else if (pref.quality === 'auto') {
        perfSpan += elapsed
        perfCount++
        if (perfSpan > 1.5 && perfCount >= 7) {
          if (auto > 0 && perfCount / perfSpan < 32) {
            auto--
            resize()
          }
          perfSpan = perfCount = 0
        }
      }
    }
    const home = state === 'home'
    if (home) menuLast = ms
    fx.draw(game, running() ? dt : 0, home, simTime, pref.motion ? 1 : 0, __QA__ && window.skipPresent)
    if (running()) ui.draw(game, v.camera)
    count++
    span += elapsed
    if (span >= 0.7) {
      el('fps').textContent = Math.round(count / span) + ' FPS'
      span = count = 0
    }
    if (!frame) el('load').hidden = true
    frame++
    if (__QA__) {
      times.push(elapsed * 1000)
      if (times.length > 150) times.shift()
    }
  }
  if (__QA__) {
    window.qa = () => ({
      state,
      frames: frame,
      pos: game.p.pos.toArray(),
      yaw: game.p.yaw,
      pitch: game.p.pitch,
      ads: game.p.ads,
      hp: game.p.hp,
      hits: game.hits,
      load: game.p.load,
      wave: game.wave,
      ammo: game.p.ammo,
      kills: game.kills,
      profile: profile(),
      ms: times.slice(-16),
      calls: v.r.info.render.calls,
      triangles: v.r.info.render.triangles,
    })
    window.redraw = () => {
      fx.draw(game, 0, state === 'home', simTime, pref.motion ? 1 : 0)
      if (running()) ui.draw(game, v.camera)
    }
    window.inspectGame = () => game
    window.stepFrame = (dt) => {
      loop(last + dt * 1000)
      return game.clock
    }
    window.drive = (yaw, pitch, x, z, fire, aim) => {
      input.dx = yaw / (-0.0021 * (1 - 0.44 * game.p.ads))
      input.dy = pitch / (-0.0021 * (1 - 0.44 * game.p.ads))
      input.pad = { x, z }
      input.fire = fire
      input.aim = aim
    }
    window.filmAudio = audio
  }
  last = performance.now()
  requestAnimationFrame(loop)
}
init().catch((err) => {
  console.error(err)
  el('status').textContent = 'Unable to start 3D graphics. Open in a browser with WebGL 2 enabled.'
})

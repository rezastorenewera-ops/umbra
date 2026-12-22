// Sound design uses short envelopes, filtered noise and a two-oscillator wind bed.
export class AudioBus {
  volume = 0.65
  muted = false
  ctx = null
  ready = false
  nextStep = 0
  nextBeat = 0
  init() {
    if (this.ctx) {
      this.ctx.resume().catch(() => {})
      return
    }
    if (!window.AudioContext) return
    const c = (this.ctx = new AudioContext()),
      out = (this.out = c.createGain()),
      lim = c.createDynamicsCompressor()
    out.connect(lim)
    lim.connect(c.destination)
    const length = c.sampleRate * 2
    this.noise = c.createBuffer(1, length, c.sampleRate)
    const a = this.noise.getChannelData(0)
    for (let n = 0; n < length; n++) a[n] = Math.random() * 2 - 1
    this.ready = true
    this.mix(false)
    const wind = c.createBufferSource(),
      filter = c.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 325
    wind.buffer = this.noise
    wind.loop = true
    wind.connect(filter)
    filter.connect(this.out)
    wind.start()
    for (const hz of [46.25, 69.45]) {
      const osc = c.createOscillator(),
        gain = c.createGain()
      osc.frequency.value = hz
      osc.type = 'sine'
      gain.gain.value = 0.032
      osc.connect(gain)
      gain.connect(this.out)
      osc.start()
    }
  }
  mix(play) {
    if (!this.ready) return
    this.out.gain.setTargetAtTime(
      this.muted || document.hidden ? 0 : this.volume * (play ? 0.74 : 0.24),
      this.ctx.currentTime,
      0.027,
    )
  }
  note(start, end, dur, vol, type = 'sine', delay = 0) {
    if (!this.ready || this.muted) return
    const c = this.ctx,
      t = c.currentTime + delay,
      g = c.createGain(),
      noise = type === 'noise',
      o = noise ? c.createBufferSource() : c.createOscillator()
    let freq
    if (noise) {
      const filter = c.createBiquadFilter()
      filter.type = 'lowpass'
      filter.Q.value = 0.5
      freq = filter.frequency
      o.buffer = this.noise
      o.connect(filter)
      filter.connect(g)
    } else {
      o.type = type
      freq = o.frequency
      o.connect(g)
    }
    freq.setValueAtTime(start, t)
    freq.exponentialRampToValueAtTime(end, t + dur)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(vol, t + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    g.connect(this.out)
    o.start(t)
    o.stop(t + dur + 0.01)
  }
  cue(event) {
    const n = (...a) => this.note(...a)
    switch (event) {
      case 'shot':
        n(161, 39, 0.34, 0.85)
        n(11900, 420, 0.22, 0.88, 'noise')
        n(740, 120, 0.13, 0.13, 'sawtooth')
        n(2900, 220, 0.43, 0.17, 'noise', 0.061)
        break
      case 'hit':
        n(2280, 781, 0.098, 0.22, 'triangle')
        n(1530, 992, 0.09, 0.16, 'square', 0.017)
        break
      case 'kill':
        n(105, 23, 0.63, 1.12)
        n(6700, 135, 0.78, 0.85, 'noise')
        n(880, 1144, 0.28, 0.16, 'triangle', 0.056)
        break
      case 'pulse':
        n(1120, 126, 0.38, 0.19, 'triangle')
        n(2740, 435, 0.33, 0.14, 'noise')
        break
      case 'lock':
        n(492, 773, 0.22, 0.057)
        break
      case 'hurt':
        n(141, 52, 0.46, 0.56, 'sawtooth')
        n(2800, 250, 0.49, 0.66, 'noise')
        break
      case 'load':
        n(3900, 700, 0.18, 0.45, 'noise')
        n(341, 145, 0.18, 0.17, 'square', 0.032)
        n(2400, 500, 0.18, 0.53, 'noise', 0.79)
        break
      case 'rack':
        n(6800, 1189, 0.22, 0.62, 'noise')
        n(409, 114, 0.09, 0.18, 'triangle')
        break
      case 'won':
      case 'clear':
      case 'wave':
        for (const [i, hz] of (event === 'won' ? [277, 370, 415, 554, 740] : [277, 415, 554]).entries())
          n(hz, hz, 0.57, 0.215, 'triangle', 0.115 * i)
        break
      case 'lost':
        n(138, 32, 1.8, 0.6, 'triangle')
        n(272, 41, 1.7, 0.38)
        break
      default:
        n(810, 520, 0.091, 0.13, 'triangle')
    }
  }
  tick(p, time) {
    if (this.last > time) {
      this.nextBeat = 0
      this.nextStep = 0
    }
    this.last = time
    if (p.bob > 0.35 && time > this.nextStep) {
      this.note(410, 92, 0.21, 0.57, 'noise')
      this.note(98, 51, 0.15, 0.16)
      this.nextStep = time + (0.26 + (0.95 - p.bob) * 0.1)
    }
    if (time > this.nextBeat) {
      this.note(73, 45, 0.44, p.hp < 30 ? 0.32 : 0.12)
      this.note(84, 51, 0.24, 0.089, 'sine', 0.17)
      this.nextBeat = time + (p.hp < 30 ? 0.58 : 1.1)
    }
  }
}

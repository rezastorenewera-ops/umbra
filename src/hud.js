import { Vector3 } from 'three'
import { gun, clamp } from './config.js'
import { obstruction } from './physics.js'
export const el = (id) => document.getElementById(id)
export const pad = (n) => String(n).padStart(2, '0'),
  score = (n) => String(n).padStart(6, '0')
function str(id, s) {
  if (el(id).textContent !== s) el(id).textContent = s
}
export function hud() {
  const tags = [],
    delta = new Vector3(),
    point = new Vector3(),
    vec = new Vector3()
  const hit = el('hit'),
    cross = el('cross')
  let killUntil = 0,
    bonusUntil = 0
  for (let n = 0; n < 4; n++)
    hit.children[n].style.transform = 'rotate(' + (n * 90 + 45) + 'deg) translateY(10px)'
  function event(name, data, g) {
    if (name === 'kill') {
      bonusUntil = g.clock + 1
      killUntil = g.clock + 0.18
      str('bonus', '+ ' + g.points + '  /  ' + (data.heavy ? 'WARDEN' : 'DRONE') + ' DOWN')
    }
  }
  function draw(g, c) {
    const { p, ai, clock, wave } = g
    str('scoreN', score(g.score))
    str('streak', g.combo && g.chain > 1 ? '×' + g.chain + ' CHAIN' : '')
    str('waveN', pad(wave))
    const left = ai.drones.filter((t) => t.hp > 0).length
    str('leftN', left + (left === 1 ? ' HOSTILE' : ' HOSTILES'))
    for (let i = 0; i < 3; i++)
      el('wave')
        .querySelectorAll('i')
        [i].classList.toggle('lit', i < wave)
    str('hpN', String(p.hp))
    el('hpbar').firstChild.style.width = p.hp + '%'
    el('health').style.color = p.hp <= 30 ? '#ff5a36' : ''
    str('ammo', pad(p.ammo))
    el('ammo').style.color = p.ammo < 7 ? '#ff7d38' : ''
    cross.classList.toggle('aiming', p.ads > 0.78)
    for (let j = 0; j < 4; j++) {
      const a = cross.children[j]
      a.style.transform = 'rotate(' + j * 90 + 'deg) translateY(' + (6 + p.kick * 4 + p.bob * 1.6) + 'px)'
      a.style.opacity = 1 - p.ads
    }
    hit.style.opacity = clamp(Math.max(p.hit, killUntil - clock) * 16, 0, 1)
    hit.classList.toggle('dead', clock < killUntil)
    el('damage').style.opacity = p.damage * 0.92
    el('alert').style.opacity = p.damage * 1.55
    el('alert').style.transform = 'translate(-50%,-50%) rotate(' + (-g.incoming || 0) + 'rad)'
    el('bonus').hidden = clock > bonusUntil || !bonusUntil
    el('reloadbar').hidden = !p.load
    el('reloadbar').querySelector('i').style.width = 100 * (1 - p.load / gun.reload) + '%'
    str(
      'notify',
      g.gap
        ? 'WAVE CLEAR   /   ' + Math.ceil(g.gap)
        : ai.drones[0].age < 1.45 && wave === 3
          ? 'FINAL WAVE'
          : '',
    )
    for (let j = 0; j < Math.max(ai.drones.length, tags.length); j++) {
      if (!tags[j]) {
        const t = document.createElement('div')
        t.className = 'tag'
        t.append(document.createElement('b'))
        tags.push(t)
        el('tags').append(t)
      }
      const t = tags[j],
        d = ai.drones[j]
      t.hidden = true
      if (!d || !d.hp) continue
      point.copy(d.pos)
      point.y += d.r * 1.06
      vec.copy(point).applyMatrix4(c.matrixWorldInverse)
      point.project(c)
      const off = vec.z > 0 || Math.abs(point.x) > 0.94 || Math.abs(point.y) > 0.91
      t.classList.toggle('edge', off)
      t.classList.toggle('charging', d.charge > 0)
      if (off) {
        const a = Math.atan2(vec.x, vec.z < 0 ? vec.y : -Math.abs(vec.z))
        const k = Math.min(innerWidth, innerHeight) * 0.327
        t.style.transform = 'translate(-50%,-50%) rotate(' + a + 'rad)'
        t.style.left = innerWidth / 2 + k * Math.sin(a) + 'px'
        t.style.top = innerHeight / 2 - k * Math.cos(a) + 'px'
      } else {
        const distance = delta.subVectors(d.pos, p.pos).length()
        if (
          (d.hp === d.max && !d.charge && !d.heavy) ||
          obstruction(p.pos, delta.normalize(), distance) < distance - 0.25
        )
          continue
        t.style.transform = ''
        t.style.left = (point.x + 1) * 50 + '%'
        t.style.top = (1 - point.y) * 50 + '%'
        t.firstChild.style.width = (100 * d.hp) / d.max + '%'
      }
      t.hidden = false
    }
  }
  return {
    event,
    draw,
    reset() {
      bonusUntil = killUntil = 0
    },
  }
}

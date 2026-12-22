const assert = require('node:assert/strict')
;(async () => {
  const b = await require('./launch.cjs')()
  try {
    const touch = !!process.env.TOUCH,
      width = touch ? 851 : 1280,
      height = touch ? 393 : 720
    const p = await b.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch })
    const read = () => p.evaluate(() => qa()),
      shot = (n) => p.screenshot({ path: 'runs/' + n + '.png', timeout: 30000 }),
      errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await p.goto('file://' + process.cwd() + '/dist/UMBRA.html')
    await p.waitForFunction(() => window.qa?.().frames >= 2)
    const tap = async (id) => (touch ? p.tap('#' + id) : p.click('#' + id))
    if (touch) {
      await shot('04-landscape')
      await tap('help')
      await shot('04-touch-help')
      await tap('closeBtn')
      await tap('start')
      await p.waitForFunction(() => qa().state === 'play')
      await shot('04-touch')
      const cdp = await p.context().newCDPSession(p)
      const point = async (id) => {
        const box = await p.locator('#' + id).boundingBox()
        return { x: box.x + box.width / 2, y: box.y + box.height / 2, id: id === 'fire' ? 2 : 1 }
      }
      const a = await point('walk'),
        d = await point('fire')
      async function multi(type, ...touchPoints) {
        await cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
      }
      await multi('touchStart', a)
      await multi('touchStart', a, d)
      await multi('touchMove', { ...a, y: a.y - 37 }, { ...d, x: d.x - 34 })
      await p.waitForFunction(() => qa().ammo < 28 && qa().pos[2] < 16.7 && qa().yaw > 0.04)
      console.log('touch move + drag fire', await read())
      await multi('touchEnd')
      await tap('aim')
      await p.waitForFunction(() => qa().ads > 0.85)
      await tap('pause')
      assert.equal((await read()).state, 'paused')
      await tap('resume')
      await tap('pause')
      await tap('exit')
      assert.equal((await read()).state, 'home')
    } else {
      await tap('settings')
      await p.selectOption('#quality', 'high')
      await tap('closeBtn')
      await tap('start')
      await p.waitForFunction(() => qa().state === 'play')
      console.log('before fire', await read())
      console.log('locked', await p.evaluate(() => Boolean(document.pointerLockElement)))
      await p.mouse.down()
      await p.waitForFunction(() => qa().kills > 0, null, { timeout: 7500 })
      await p.mouse.up()
      await shot('05-hit')
      await p.keyboard.down('w')
      await p.waitForFunction(() => qa().pos[2] < 15.7)
      await p.keyboard.up('w')
      await p.mouse.down({ button: 'right' })
      await p.waitForFunction(() => qa().ads > 0.8)
      await p.keyboard.down('ArrowRight')
      await p.waitForFunction(() => Math.abs(qa().yaw) > 0.1)
      await p.keyboard.up('ArrowRight')
      await shot('04-ads')
      await p.mouse.up({ button: 'right' })
      await p.keyboard.press('r')
      console.log('mouse combat', await read())
      await p.keyboard.press('p')
      assert.equal((await read()).state, 'paused')
      await shot('04-paused')
      await tap('tune')
      await p.selectOption('#quality', 'low')
      await tap('closeBtn')
      await tap('resume')
      await p.waitForFunction(() => qa().state === 'play')
      const frames = (await read()).frames
      await p.waitForFunction((f) => qa().frames > f + 35, frames)
      const t = await read()
      console.log('low', t, 'fps', (1000 * t.ms.length) / t.ms.reduce((a, b) => a + b, 0))
      await shot('04-low')
      await p.waitForFunction(() => qa().state === 'lost', null, { timeout: 75000 })
      await shot('04-lost')
      await tap('resume')
      await p.waitForFunction(() => qa().state === 'play')
      const after = await read()
      assert.equal(after.kills, 0)
      assert.equal(after.hp, 100)
    }
    assert.deepEqual(errors, [])
    console.log('PASS', touch ? 'touch' : 'desktop')
  } finally {
    await b.close()
  }
})()

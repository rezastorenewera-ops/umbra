const assert = require('node:assert/strict')
;(async () => {
  const b = await require('./launch.cjs')()
  try {
    const p = await b.newPage({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } })
    await p.addInitScript(() => (window.manualFrames = true))
    await p.goto('file://' + process.cwd() + '/dist/UMBRA.html')
    await p.waitForFunction(() => !!window.stepFrame, null, { polling: 120 })
    await p.evaluate(() => stepFrame(0.14))
    await p.screenshot({ path: 'runs/06-portrait.png', timeout: 60000 })
    await p.evaluate(() => document.querySelector('#start').click())
    await p.evaluate(() => stepFrame(0.14))
    await p.screenshot({ path: 'runs/06-vertical-play.png', timeout: 60000 })
    await p.evaluate(() => {
      drive(0, 0, 0, 0, true, false)
      stepFrame(0.08)
      drive(0, 0, 0, 0, false, false)
      document.querySelector('#reload').click()
      stepFrame(0.15)
    })
    assert.ok(await p.evaluate(() => qa().load > 0), 'touch reload')
    for (const [width, height] of [
      [390, 844],
      [851, 393],
      [667, 375],
      [568, 320],
      [360, 640],
      [768, 1024],
    ]) {
      await p.setViewportSize({ width, height })
      await p.evaluate(() => {
        dispatchEvent(new Event('resize'))
        stepFrame(0.11)
      })
      const issues = await p.evaluate(() => {
        const a = ['fire', 'aim', 'reload', 'walk', 'mag', 'health', 'pause', 'wave', 'score']
        const r = (id) => document.querySelector('#' + id).getBoundingClientRect()
        const issues = []
        a.forEach((id, i) => {
          const rect = r(id)
          if (
            rect.width === 0 ||
            rect.left < 0 ||
            rect.top < 0 ||
            rect.right > innerWidth ||
            rect.bottom > innerHeight
          )
            issues.push('clipped ' + id)
          for (const b of a.slice(i + 1)) {
            const other = r(b)
            if (
              rect.left < other.right &&
              rect.right > other.left &&
              rect.top < other.bottom &&
              rect.bottom > other.top
            )
              issues.push(id + ' overlaps ' + b)
          }
        })
        return issues
      })
      console.log(width, height, issues)
      if (issues.length) process.exitCode = 1
    }
  } finally {
    await b.close()
  }
})()

;(async () => {
  const b = await require('./launch.cjs')()
  try {
    const page = await b.newPage({ viewport: { width: 1280, height: 720 } })
    page.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text())
    })
    await page.addInitScript(
      (pref) => {
        localStorage.setItem('umbra-07', JSON.stringify(pref))
      },
      { quality: process.env.Q || 'low', mute: true },
    )
    await page.goto('file://' + process.cwd() + '/dist/UMBRA.html')
    await page.click('#start')
    await page.waitForFunction(() => qa().frames > 14)
    const data = await page.evaluate(async () => {
      const sample = []
      const t = performance.now()
      for (let i = 0; i < 50; i++) {
        const now = performance.now()
        await new Promise((r) => requestAnimationFrame(r))
        sample.push(performance.now() - now)
      }
      let ms = performance.now() - t
      sample.sort((a, b) => a - b)
      return {
        fps: Math.round(500000 / ms) / 10,
        medianMs: +sample[24].toFixed(1),
        p95Ms: +sample[47].toFixed(1),
        state: qa().state,
        triangles: qa().triangles,
        calls: qa().calls,
      }
    })
    console.log(data)
    await page.screenshot({ path: 'runs/' + (process.argv[2] || 'benchmark') + '.png' })
  } finally {
    await b.close()
  }
})()

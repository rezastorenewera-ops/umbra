;(async () => {
  const b = await require('./launch.cjs')()
  try {
    const w = +process.argv[3] || 1280,
      h = +process.argv[4] || 720
    const p = await b.newPage({
      viewport: { width: w, height: h },
      hasTouch: !!process.env.TOUCH,
      isMobile: !!process.env.TOUCH,
    })
    p.on('pageerror', (e) => console.log(e.message))
    p.on('console', (m) => console.log(m.text().slice(0, 1600)))
    await p.goto('file://' + process.cwd() + '/dist/UMBRA.html' + (process.env.MODE || ''))
    await p.waitForFunction(() => window.qa?.().frames > 3)
    await p.screenshot({ path: 'runs/' + process.argv[2] + '.png' })
    await p.waitForFunction(() => window.qa().frames > 13)
    console.log(await p.evaluate(() => qa()))
  } finally {
    await b.close()
  }
})()

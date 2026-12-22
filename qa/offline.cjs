const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const path = require('node:path')
;(async () => {
  const browser = await require('./launch.cjs')()
  try {
    const ctx = await browser.newContext({
      offline: true,
      viewport: { width: 850, height: 450 },
      acceptDownloads: false,
    })
    const p = await ctx.newPage(),
      errors = [],
      network = []
    const url = pathToFileURL(path.resolve('dist/UMBRA.html')).href
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    p.on('request', (r) => {
      if (r.url().startsWith('http')) network.push(r.url())
    })
    await p.goto(url)
    await p.waitForSelector('#menu:visible')
    assert.equal(await p.evaluate(() => typeof window.qa), 'undefined')
    await p.click('#soundBtn')
    assert.ok(await p.locator('body').evaluate((e) => e.classList.contains('off')))
    await p.click('#settings')
    await p.selectOption('#quality', 'low')
    await p.click('#closeBtn')
    await p.click('#start')
    await p.waitForSelector('#hud:visible')
    await p.keyboard.down('Space')
    await p.waitForFunction(() => +document.querySelector('#ammo').textContent < 28)
    await p.keyboard.up('Space')
    await p.keyboard.press('p')
    assert.equal(
      await p
        .locator('#heading')
        .innerText()
        .then((t) => t.toLowerCase()),
      'paused',
    )
    await p.keyboard.press('p')
    await p.waitForSelector('#hud:visible')
    await p.keyboard.press('p')
    await p.click('#exit')
    await p.waitForSelector('#menu:visible')
    await p.reload()
    await p.waitForSelector('#menu:visible')
    assert.equal(await p.inputValue('#quality'), 'low')
    assert.deepEqual(network, [])
    assert.deepEqual(errors, [])
    console.log(
      'PASS • release offline, no remote requests or debug hooks, local preferences, fire, pause, resume, exit',
    )
  } finally {
    await browser.close()
  }
})()

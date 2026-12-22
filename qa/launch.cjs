module.exports = async () => {
  const { default: exe } = await import('@sparticuz/chromium')
  return require('playwright').chromium.launch({
    executablePath: await exe.executablePath(),
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--enable-unsafe-swiftshader',
      '--use-gl=angle',
      '--use-angle=swiftshader',
    ],
  })
}

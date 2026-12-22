import { build } from 'esbuild'
import fs from 'node:fs'
const bundle = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  minify: true,
  write: false,
  legalComments: 'inline',
  format: 'iife',
  define: { __QA__: process.argv.includes('--qa') ? 'true' : 'false' },
})
const css = fs
  .readFileSync('src/ui.css', 'utf8')
  .replace(
    /woff\((.*?)\)/g,
    (_, path) =>
      'url(data:font/woff2;base64,' +
      fs.readFileSync('node_modules/@fontsource/' + path + '.woff2').toString('base64') +
      ')',
  )
const notices = ['three', '@fontsource/barlow', '@fontsource/barlow-condensed', '@fontsource/ibm-plex-mono']
  .map((pkg) => pkg + '\n' + fs.readFileSync('node_modules/' + pkg + '/LICENSE', 'utf8'))
  .join('\n\n')
fs.mkdirSync('dist', { recursive: true })
fs.mkdirSync('runs', { recursive: true })
fs.writeFileSync(
  'dist/UMBRA.html',
  fs
    .readFileSync('src/index.html', 'utf8')
    .replace('/*css*/', () => css + '\n/*\n' + notices + '\n*/')
    .replace('/*js*/', () => bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')),
)

import { build } from 'esbuild'
import { writeFileSync, mkdirSync, copyFileSync, cpSync } from 'node:fs'
import { pages } from './src/data.js'
mkdirSync('assets', { recursive: true })
await build({
  entryPoints: ['src/app.jsx'],
  bundle: true,
  external: ['../images/*'],
  format: 'iife',
  jsx: 'automatic',
  outfile: 'assets/app.js',
  minify: true,
  legalComments: 'eof',
  target: 'es2020',
  loader: { '.woff2': 'file' },
  assetNames: '[name]',
  define: { 'process.env.NODE_ENV': '"production"' },
})
mkdirSync('docs/licenses', { recursive: true })
for (const mod of [
  'bootstrap',
  'lucide-react',
  'react',
  'react-dom',
  'scheduler',
  '@fontsource-variable/manrope',
  '@fontsource-variable/inter',
]) {
  copyFileSync('node_modules/' + mod + '/LICENSE', 'docs/licenses/' + mod.split('/').pop() + '.txt')
}
for (const [page, label] of Object.entries(pages)) {
  writeFileSync(
    page + '.html',
    `<!doctype html>
<html lang="ru" data-page="${page}" data-reviews="local">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="TechStore — магазин электроники. Каталог устройств, отзывы и консультации по выбору техники.">
  <title>${label} — TechStore</title>
  <link rel="icon" href="images/brand.svg">
  <script>try { if (localStorage.getItem('techstore.theme')==='dark') document.documentElement.dataset.bsTheme='dark' } catch {}</script>
  <link rel="stylesheet" href="assets/app.css">
  <script defer src="assets/app.js"></script>
</head>
<body>
  <div id="root"></div>
  <noscript>Включите JavaScript для работы магазина.</noscript>
</body>
</html>
`,
  )
}

// Отдельная папка для статического хостинга.
mkdirSync('dist', { recursive: true })
for (const name of Object.keys(pages)) copyFileSync(name + '.html', 'dist/' + name + '.html')
for (const folder of ['assets', 'images']) cpSync(folder, 'dist/' + folder, { recursive: true })

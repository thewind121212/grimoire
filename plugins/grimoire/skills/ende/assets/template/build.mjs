// src/ -> dist/: one page and one script with relative addresses, so it works from any folder
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { build } from 'esbuild'
import { recipe } from './recipe.mjs'
import { readSpec } from './spec.mjs'
// Baked (scripts/bake.sh) and unchanged since: the finished shape goes along. Otherwise a draft that computes the shape on every opening: fine while working, too slow for others.
const { mark } = await recipe(), baked = existsSync('baked/mark') && readFileSync('baked/mark', 'utf8') === mark, page = readFileSync('src/index.html', 'utf8'), tag = '<script type="module" src="viewer.js"></script>'
mkdirSync('dist', { recursive: true }); rmSync('dist/object.bin', { force: true }); await build({ entryPoints: ['src/viewer.js'], bundle: true, minify: true, format: 'esm', target: 'es2022', outfile: 'dist/viewer.js', define: { BAKED: String(baked) } })
if (baked) copyFileSync('baked/object.bin', 'dist/object.bin')
writeFileSync('dist/index.html', baked ? page.replace('<style>', '<link rel="preload" href="object.bin" as="fetch" crossorigin><style>') : page)
// object.html: everything in one file, opens with a double click
const js = readFileSync('dist/viewer.js', 'utf8').replace(/<\/(script)/gi, '<\\/$1').replaceAll('<!--', '<\\!--')
writeFileSync('object.html', page.replace(tag, () => (baked ? `<script id="baked" type="text/plain">${readFileSync('baked/object.bin').toString('base64')}</script>` : '') + `<script type="module">${js}</script>`))
console.log(baked ? 'built with the baked shape' : 'built a DRAFT, slow to open: run bake.sh before the speed test and the quality gate')
// crowd.html: many copies in one scene, to try the near, middle and far versions. Only when spec.md asks for versions.
if (process.argv[2] === 'crowd' || (existsSync('spec.md') && readSpec('spec.md').budget?.every(Boolean))) { mkdirSync('dist-crowd', { recursive: true })
  await build({ entryPoints: ['src/crowd.js'], bundle: true, minify: true, format: 'esm', target: 'es2022', outfile: 'dist-crowd/crowd.js' })
  const many = readFileSync('dist-crowd/crowd.js', 'utf8').replace(/<\/(script)/gi, '<\\/$1').replaceAll('<!--', '<\\!--')
  writeFileSync('crowd.html', readFileSync('src/crowd.html', 'utf8').replace('<script type="module" src="crowd.js"></script>', () => `<script type="module">${many}</script>`)) }

// plan.json + objects/ + src/ -> dist/, and scene.html: everything in one file, opens with a double click
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { build } from 'esbuild'
import { objects, plan } from './files.mjs'
import { problems } from './src/plan.js'
const p = plan(), all = objects(), bad = problems(p, all); if (bad.length) { console.log('THE PLAN IS NOT POSSIBLE\n- ' + bad.join('\n- ')); if (!process.argv.includes('--anyway')) process.exit(1) }
const clean = { ...p, cameras: p.cameras.map(({ photo, ...c }) => (photo ? { ...c, size: photo.size } : c)) } // the reference photo and its measuring points stay here
rmSync('dist', { recursive: true, force: true }); mkdirSync('dist'); await build({ entryPoints: ['src/view.js'], bundle: true, minify: true, format: 'esm', target: 'es2022', outfile: 'dist/view.js' })
for (const id of Object.keys(all)) copyFileSync(`objects/${id}/object.bin`, `dist/${id}.bin`)
const data = JSON.stringify({ plan: clean, objects: all }).replaceAll('<', '\\u003c'), page = readFileSync('src/index.html', 'utf8').replace('<script id="plan" type="application/json"></script>', () => `<script id="plan" type="application/json">${data}</script>`), tag = '<script type="module" src="view.js"></script>'
writeFileSync('dist/index.html', page); const js = readFileSync('dist/view.js', 'utf8').replace(/<\/(script)/gi, '<\\/$1').replaceAll('<!--', '<\\!--')
writeFileSync('scene.html', page.replace(tag, () => Object.keys(all).map((id) => `<script id="bin-${id}" type="text/plain">${readFileSync(`objects/${id}/object.bin`).toString('base64')}</script>`).join('') + `<script type="module">${js}</script>`))
console.log(`built dist/ and scene.html (${(readFileSync('scene.html').length / 1e6).toFixed(1)} MB)`)

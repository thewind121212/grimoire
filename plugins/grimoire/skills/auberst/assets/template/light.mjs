// node light.mjs: works out daylight and lamp light, each once and apart, on this computer's graphics card. Writes light/sky.bin and lamp.bin (live.mjs mixes them on the page) and light.bin (final.mjs: one fixed time of day)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { build } from 'esbuild'
import { launch } from './browser.mjs'
import { objects, plan } from './files.mjs'
import { TIME } from './src/plan.js'
const all = objects(), p = plan(), js = (await build({ entryPoints: ['src/light.js'], bundle: true, minify: true, format: 'esm', target: 'es2022', write: false })).outputFiles[0].text
const page = `<!doctype html><body><script id="plan" type="application/json">${JSON.stringify({ plan: p, objects: all }).replaceAll('<', '\\u003c')}</script><script type="module" src="light.js"></script></body>`
const web = createServer((q, r) => { const f = q.url.split('/').pop(); if (f === 'light.js') return r.writeHead(200, { 'content-type': 'text/javascript' }).end(js); const id = f.replace('.bin', ''); if (all[id]) return r.end(readFileSync(`objects/${id}/object.bin`)); f ? r.writeHead(404).end() : r.writeHead(200, { 'content-type': 'text/html' }).end(page) }); await new Promise((ok) => web.listen(0, '127.0.0.1', ok))
const b = await launch(), g = await b.newPage(); g.on('pageerror', (e) => console.log('error', e.message)); g.on('console', (m) => /error|GL_/i.test(m.text()) && console.log(m.text().slice(0, 400)))
const t = Date.now(); await g.goto(`http://127.0.0.1:${web.address().port}/`); await g.waitForSelector('body[data-ready]', { timeout: 45000, state: 'attached' }); const r = await g.evaluate((n) => window.bakeLight(n), +(process.argv[2] ?? 512)); await b.close(); web.close()
mkdirSync('light', { recursive: true }); for (const k of ['sky', 'lamp']) writeFileSync(`light/${k}.bin`, Buffer.from(r[k].data, 'base64')); // final.mjs shows one time of day: both layers put together into one
const T = TIME[p.time] ?? TIME.day, hex = parseInt((p.finish?.lamp?.color ?? '#ffbc79').slice(1), 16), lamp = [16, 8, 0].map((k) => (((hex >> k) & 255) / 255) ** 2.2 * (T.lamp / 8)), sky = T.color.map((v, i) => (v / TIME.day.color[i]) * T.sky), A = Buffer.from(r.sky.data, 'base64'), B = Buffer.from(r.lamp.data, 'base64'), one = Buffer.alloc(A.length); let sum = 0
for (let i = 0; i < A.length / 4; i++) for (let c = 0; c < 4; c++) { const s = (A[i * 4 + c] / 255) ** 2 * 4, l = (B[i * 2 + (c === 3 ? 1 : 0)] / 255) ** 2 * 4, v = s * (c === 3 ? sky[1] : sky[c]) + l * (c === 3 ? lamp[1] : lamp[c]); sum += v; one[i * 4 + c] = Math.min(255, Math.round(Math.sqrt(v / 4) * 255)) }
const mean = sum / A.length; writeFileSync('light/light.bin', one); writeFileSync('light/light.json', JSON.stringify({ tall: r.tall, points: r.points, sky: r.sky.mean, base: r.base, lamp: r.lamp.mean, mean, auto: Math.round(Math.min(4, Math.max(0.4, T.level / mean)) * 100) / 100 })); console.log(`${r.points} points, ${r.triangles} triangles, ${r.lamps} lamps,${r.patches ? ' ' + r.patches + ' sunlit places,' : ''} mean sky ${r.sky.mean.toFixed(3)}, lamps ${r.lamp.mean.toFixed(3)}, ${((Date.now() - t) / 1000).toFixed(0)} s`)

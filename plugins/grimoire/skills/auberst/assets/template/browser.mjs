// The test browser for light.mjs, final.mjs, look.mjs and try.mjs. Chromium and playwright-core are the ones review.sh has set up
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
const cache = (process.env.XDG_CACHE_HOME ?? homedir() + '/.cache') + '/object-3d', shows = homedir() + '/.cache/ms-playwright'
export async function launch(weak = false) { const at = (existsSync(shows) ? readdirSync(shows) : []).filter((d) => /^chromium-\d+$/.test(d)).sort((a, b) => a.slice(9) - b.slice(9)).flatMap((d) => ['chrome-linux64', 'chrome-linux'].map((l) => `${shows}/${d}/${l}/chrome`)).filter(existsSync).at(-1), exe = process.env.CHROME ?? at
  if (!exe || !existsSync(cache + '/node_modules/playwright-core')) { console.log('no test browser yet: run review.sh of the auberst skill once, it sets it up'); process.exit(1) }
  const { chromium } = createRequire(cache + '/package.json')('playwright-core'); return chromium.launch({ executablePath: exe, env: { ...process.env, LD_LIBRARY_PATH: cache + '/libs/usr/lib/x86_64-linux-gnu' }, args: weak ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-gl=angle', '--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu', '--enable-unsafe-swiftshader'] }) }
export async function serve(dir) { const type = { js: 'text/javascript', html: 'text/html' }, web = createServer((q, r) => { const f = `${dir}/${q.url.split('?')[0].split('/').pop() || 'index.html'}`; existsSync(f) ? r.writeHead(200, { 'content-type': type[f.split('.').pop()] ?? 'application/octet-stream' }).end(readFileSync(f)) : r.writeHead(404).end() }); await new Promise((ok) => web.listen(0, '127.0.0.1', ok)); return { url: `http://127.0.0.1:${web.address().port}/`, close: () => web.close() } }

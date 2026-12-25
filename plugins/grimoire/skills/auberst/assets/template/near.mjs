// node near.mjs <name> [x,y,w,h ...]: the key photo and the scene close up, piece by piece, photo left, scene right. Without pieces: the whole photo in six. Pieces are in pixels of the photo
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'
import { launch, serve } from './browser.mjs'
import { plan } from './files.mjs'
const [, , name = 'near', ...own] = process.argv, c = plan().cameras.find((c) => c.photo?.file), out = 'review/' + name; if (!c) { console.log('no camera with a photo: nothing to compare close up'); process.exit(0) }
const [W, H] = c.photo.size, pieces = own.length ? own.map((p) => p.split(',').map(Number)) : [0, 1].flatMap((y) => [0, 1, 2].map((x) => [(x * W) / 3, (y * H) / 2, W / 3, H / 2])); mkdirSync(out, { recursive: true })
const { url, close } = await serve('dist-final'), b = await launch(), g = await b.newPage({ viewport: { width: 1300, height: Math.round((1300 * H) / W) }, deviceScaleFactor: 2 }), k = 2600 / W; let bad = false; g.on('pageerror', (e) => { bad = true; console.log('error', e.message) })
await g.goto(`${url}?still&cam=${c.id}`); await g.waitForSelector('body[data-ready]', { timeout: 45000, state: 'attached' }); await g.waitForTimeout(1200); await g.screenshot({ path: `${out}/large.png` }); await b.close(); close()
const cut = ([x, y, w, h], i) => { const t = Math.round((330 * h) / w) * 2, at = (s) => [w, h, x, y].map((v) => Math.floor(v * s)).join(':'); return `[0]crop=${at(1)},scale=660:${t},setsar=1[a${i}];[1]crop=${at(k)},scale=660:${t},setsar=1[b${i}];[a${i}][b${i}]hstack[p${i}]` }
const files = []; for (let i = 0; i < pieces.length; i += 3) { const some = pieces.slice(i, i + 3), f = `${out}/near${i ? '-' + (i / 3 + 1) : ''}.png`; execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', c.photo.file, '-i', `${out}/large.png`, '-filter_complex', some.map(cut).join(';') + ';' + some.map((_, j) => `[p${j}]`).join('') + (some.length > 1 ? `vstack=${some.length}` : 'copy'), '-frames:v', '1', f]); files.push(f) }
rmSync(`${out}/large.png`); console.log(`look at ${files.join(' and ')}: photo left, scene right`); process.exit(bad ? 1 : 0)

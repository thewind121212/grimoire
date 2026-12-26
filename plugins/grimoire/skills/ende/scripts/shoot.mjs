// Called by shoot.sh. Serves dist/ on a free local port and takes the views, three browsers at a time (each draws in software and uses a lot of processor).
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { chromium } from 'playwright-core'
const [, , dist, out, ...views] = process.argv, errors = []
const web = createServer(async (q, r) => { const f = basename(q.url.split('?')[0]) || 'index.html'; try { const d = await readFile(join(dist, f)); r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8' }).end(d) } catch { r.writeHead(404).end() } })
await new Promise((ok) => web.listen(0, '127.0.0.1', ok))
const todo = [...views], lane = async () => { for (let v; (v = todo.shift()); ) {
  const [name, query] = v.split(/=(.*)/s), b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  try { const p = await b.newPage({ viewport: { width: 1100, height: 1100 } }); p.on('pageerror', (e) => errors.push(`${name}: ${e.message}`))
    await p.goto(`http://127.0.0.1:${web.address().port}/?still&${query}`); await p.waitForSelector('body[data-ready]', { timeout: 60000 })
    await p.screenshot({ path: join(out, name + '.png'), timeout: 40000 }); console.log(name, await p.evaluate(() => document.body.dataset.ready)) }
  catch (e) { errors.push(`${name}: ${String(e.message).split('\n')[0]}`) } finally { await b.close() } } }
await Promise.all([lane(), lane(), lane()])
// The interactive page takes another path than a still: open it, turn it, and require that it still shows something.
{ const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  try { const p = await b.newPage({ viewport: { width: 390, height: 780 } }); p.on('pageerror', (e) => errors.push('live: ' + e.message)); p.on('console', (m) => /GL_INVALID|error|failed/i.test(m.text()) && errors.push('live: ' + m.text().slice(0, 160)))
    await p.goto(`http://127.0.0.1:${web.address().port}/`); await p.waitForSelector('body[data-ready]', { timeout: 60000 }); await p.waitForTimeout(1500)
    const before = await p.screenshot({ timeout: 40000 }); await p.mouse.move(150, 390); await p.mouse.down(); await p.mouse.move(280, 390, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(3000)
    const after = await p.screenshot({ path: join(out, 'live.png'), timeout: 40000 }); if (before.equals(after)) errors.push('live: dragging changed nothing')
    const row = await p.evaluate(() => document.body.dataset.set); if (after.length < (row ? 9000 : 30000)) errors.push(`live: the picture looks empty (${after.length} bytes; a drawn object is usually over 60000)`); console.log('live page turned and drawn')
    if (await p.locator('#save').count()) { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 25000 }), p.locator('#save').evaluate((b) => b.click())]), f = await readFile(await d.path()); if (f.subarray(0, 4).toString() !== 'glTF') errors.push('live: the downloaded file is not a GLB'); else { const j = JSON.parse(f.subarray(20, 20 + f.readUInt32LE(12))); if ((await p.evaluate(() => document.body.dataset.glass)) && !j.extensionsUsed?.includes('KHR_materials_transmission')) errors.push('live: the glass is missing in the GLB'); console.log(`GLB ${(f.length / 1e6).toFixed(1)} MB, ${j.meshes.length} meshes, ${j.images?.length ?? 0} textures`) } } }
  catch (e) { errors.push('live: ' + String(e.message).split('\n')[0]) } finally { await b.close() } }
web.close(); console.log(errors.length ? 'ERRORS\n' + errors.join('\n') : 'no page errors'); process.exit(errors.length ? 1 : 0)

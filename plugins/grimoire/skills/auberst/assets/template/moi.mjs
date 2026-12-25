// node moi.mjs: opens dist-live as a first visitor whose graphics card has nothing prepared yet. How long is the wait, and does the page stay sharp afterwards?
import { launch, serve } from './browser.mjs'
process.env.__GL_SHADER_DISK_CACHE = '0' // NVIDIA on Linux; elsewhere the wait may be measured too short
const { url, close } = await serve('dist-live'), b = await launch(), g = await b.newPage({ viewport: { width: 1920, height: 1080 } }), bad = []
g.on('pageerror', (e) => bad.push(e.message.slice(0, 200))); await g.addInitScript(() => new MutationObserver(() => { if (document.body?.dataset.ready && !window.readyAt) window.readyAt = performance.now() }).observe(document, { subtree: true, attributes: true, childList: true }))
await g.goto(url); const ok = await g.waitForFunction(() => window.readyAt, null, { timeout: 60000 }).catch(() => null)
if (!ok) bad.push('not ready after 60 s')
else { const width = () => g.evaluate(() => document.querySelector('#gl').width), wait = Math.round((await g.evaluate(() => window.readyAt)) / 1000), first = await width(); await g.waitForTimeout(6000); await g.mouse.move(900, 500); await g.mouse.down(); for (let i = 0; i < 50; i++) { await g.mouse.move(900 + Math.sin(i / 6) * 200, 500); await g.waitForTimeout(50) } await g.mouse.up(); const last = await width()
  console.log(`first visit: ${wait} s until the picture, ${first} dots wide, ${last} after looking round`); if (wait > 20) bad.push(`${wait} s of waiting, 20 at most: fewer different materials, or a second set of programs is prepared (mirror.js and lens.js must draw the same way)`); if (last < first * 0.95) bad.push(`the page made itself coarser (${first} to ${last}): too heavy for this computer, or start-up stutter was taken for slowness`) }
await b.close(); close(); for (const t of bad) console.log('BAD', t); process.exit(bad.length ? 1 : 0)

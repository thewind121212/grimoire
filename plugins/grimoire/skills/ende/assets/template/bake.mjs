// Computes the object once, here, instead of on every visitor's computer: baked/object.bin. Started by the skill's scripts/bake.sh, which finds the browser.
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { pack } from './pack.mjs'
import { recipe } from './recipe.mjs'
if (!process.env.CHROME || !process.env.TOOLS) { console.error('start this with: bash <skill>/scripts/bake.sh <this folder>'); process.exit(1) }
const { chromium } = createRequire(process.env.TOOLS + '/')('playwright-core'), { text, mark } = await recipe(), b = await chromium.launch({ executablePath: process.env.CHROME })
let d; try { const p = await b.newPage(); await p.addScriptTag({ content: text }); d = await p.evaluate(() => window.bake()) } catch (e) { console.error('NOT BAKED: ' + String(e.message).split('\n')[0].replace('page.evaluate: Error: ', '')); process.exitCode = 1 } finally { await b.close() }
if (d) {
  const { bytes, tris } = await pack(d)
  mkdirSync('baked', { recursive: true })
  writeFileSync('baked/object.bin', bytes)
  writeFileSync('baked/mark', mark)
  console.log(`baked: ${tris[0]} triangles -> ${tris[1]}, ${tris[2]} for weak computers; ${d.pictures.length} pictures; ${(bytes.length / 1e6).toFixed(1)} MB`)
}

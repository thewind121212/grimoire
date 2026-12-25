// node versions.mjs [near middle far]   makes the three versions fit the budget and writes src/tuned.js
// The budget is the "versions:" line of spec.md, e.g. "versions: near 150000, middle 50000, far 10000". Numbers given here are only for trying out.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import * as THREE from 'three'
import { quality } from './src/kit.js'
import { count, versions } from './src/lod.js'
import { createObject } from './src/object.js'
import old from './src/tuned.js'
import { NAMES, readSpec } from './spec.mjs'
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ width: 1 }), set: () => true }) }) }
const given = process.argv.slice(2).map(Number); let budget = given
if (given.length !== 3) { if (!existsSync('spec.md')) { console.log('no spec.md here'); process.exit(1) } const spec = readSpec('spec.md'); if (!spec.scene) { console.log('spec.md says no versions are needed'); process.exit(spec.problems.length ? 1 : 0) } const wrong = spec.problems.filter((p) => /versions|copies/.test(p)); if (wrong.length) { console.log(wrong.join('\n')); process.exit(1) }
  budget = spec.budget; if (!existsSync('budget.json')) writeFileSync('budget.json', JSON.stringify({ first: budget })) // what was agreed at the start; the gate compares with it
  const over = budget.some((b, i) => b > Math.min(spec.usual[i], JSON.parse(readFileSync('budget.json', 'utf8')).first[i])); if (over && spec.raised.length < 8) console.log(`NOTE: this budget is above the usual ${spec.usual.join(' / ')} for ${spec.copies} copies, or above the first one. The gate wants the line "budget raised, user agreed: <what they said>" in spec.md.`) }
const tris = (o) => { let t = 0; o.traverse((m) => { if (m.isMesh) t += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3 }); return t }
const make = (l, detail, thin) => { Object.assign(quality, { level: l, detail, thin, glass: 'light' }); const o = createObject(); Object.assign(quality, { level: 0, detail: 1, thin: 1, glass: 'full' }); return o }
const tuned = { detail: 1, thin: [1, 1, 1], limits: old.limits }, facts = [], bad = []
for (const l of [0, 1, 2]) { let o = make(l, 1, 1), t = tris(o.root), first = t, lo = l ? 0.2 : 0.5, v = 1
  if (t > budget[l]) { let hi = 1; for (let k = 0; k < 7; k++) { const mid = (lo + hi) / 2, p = make(l, l ? 1 : mid, l ? mid : 1), n = tris(p.root); if (n <= budget[l]) { lo = mid } else hi = mid } v = Math.round(lo * 100) / 100 - (lo > 0.21 ? 0.01 : 0); o = make(l, l ? 1 : v, l ? v : 1); t = tris(o.root); if (l) tuned.thin[l] = v; else tuned.detail = v }
  const box = new THREE.Box3().setFromObject(o.root); facts.push({ box, t }); console.log(`${NAMES[l]}: ${Math.round(first).toLocaleString('en')} -> ${Math.round(t).toLocaleString('en')} triangles, budget ${budget[l].toLocaleString('en')}${v < 1 ? (l ? `, ${Math.round(v * 100)}% of the loose pieces kept` : `, detail ${v}`) : ''}`)
  if (t > budget[l]) { bad.push(`${NAMES[l]} is over budget. Heaviest parts: ` + Object.entries(o.parts).map(([n, g]) => [n, tris(g)]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n, k]) => `${n} ${Math.round(k).toLocaleString('en')}`).join(', ')) } }
// facts before pictures: same size, same place on the ground
const size = facts[0].box.getSize(new THREE.Vector3()), tall = Math.max(size.x, size.y, size.z)
for (const l of [1, 2]) for (const e of ['min', 'max']) for (const a of ['x', 'y', 'z']) { const d = facts[l].box[e][a] - facts[0].box[e][a]; if (Math.abs(d) > tall * 0.06) bad.push(`${NAMES[l]}: ${e === 'min' ? 'lowest' : 'highest'} ${a} is ${d.toFixed(1)} cm off the near version`) }
const v = await versions(createObject, { tuned }); console.log('drawing steps: ' + v.map((p) => p.length).join(', '))
if (given.length !== 3 || !bad.length) writeFileSync('src/tuned.js', `// Written by versions.mjs. limits may be changed by hand: heights on screen in pixels where near and middle begin.\nexport default ${JSON.stringify(tuned).replaceAll(',"', ', "').replaceAll('":', '": ')}\n`)
if (bad.length) { console.log('NOT READY\n' + bad.join('\n') + '\nMake those parts simpler: the middle and far version with quality.level, the near one with fewer sides or pieces (references: versions). Do not raise the budget without asking the user.'); process.exit(1) } console.log('all three fit')

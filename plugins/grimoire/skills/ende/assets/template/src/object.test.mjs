import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as THREE from 'three'
import { quality } from './kit.js'
import { createObject } from './object.js'
import tuned from './tuned.js'
import { assemblyObject } from '../assembly.mjs'
import { clashObject } from '../clash.mjs'
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ width: 1 }), set: () => true }) }) } // labels only need a stand-in here
quality.detail = tuned.detail // the version people get
const o = createObject()
test('every named part has shapes and every number is finite', () => { for (const [n, g] of Object.entries(o.parts)) { let k = 0; g.traverse((m) => { if (!m.isMesh) return; k++; for (const v of m.geometry.attributes.position.array) assert.ok(Number.isFinite(v), n) }); assert.ok(k, n + ' is empty') } })
test('stands on the ground', () => { const b = new THREE.Box3().setFromObject(o.root); assert.ok(Math.abs(b.min.y) < 0.5, 'lowest point ' + b.min.y); console.log('size cm', b.getSize(new THREE.Vector3()).toArray().map((v) => v.toFixed(1)).join(' x ')) })
// set: true = several whole things side by side, every part one of them (five houses, four pines): the limit of draws then counts for each. Triangles are only printed: speed.sh measures the baked page, versions.mjs holds copies in a scene to their budget
test('few draws', () => { for (const [n, g] of o.set ? Object.entries(o.parts) : [['object', o.root]]) { let t = 0, d = 0; g.traverse((m) => { if (m.isMesh) { d++; t += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3 } }); console.log(o.set ? n : '', 'triangles', Math.round(t), 'draws', d); assert.ok(d < 60, `${n}: 60 draws at most`) } })
test('nothing goes through anything else', () => { const r = clashObject(o); for (const u of r.used) console.log('joined', u); assert.ok(!r.bad.length, 'GOES THROUGH EACH OTHER: ' + r.bad.join(' | ') + ' | move or reshape them; only a real joint may be named in joins') })
test('everything is held, every joint is sound', () => { const r = assemblyObject(o); for (const u of r.used) console.log('holds', u); assert.ok(!r.bad.length, 'NOT PUT TOGETHER: ' + r.bad.join(' | ')) })
test('teardown and inner name real parts', () => { for (const n of [...Object.keys(o.teardown ?? {}), ...(o.inner ?? [])]) assert.ok(o.parts[n], n) })

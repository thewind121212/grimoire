// node plug.mjs <object project> <id> <kind> [height of its top surface in cm]: puts a finished object of the ende skill into objects/, with its real size
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import * as THREE from 'three'
import { inward } from './inward.mjs'
const [from, id, kind, top] = process.argv.slice(2); if (!kind || !/^[a-z0-9-]+$/.test(id)) { console.log('usage: node plug.mjs <object project> <id: a-z 0-9 -> <kind, e.g. table> [height of its top surface]'); process.exit(1) }
const bin = `${from}/baked/object.bin`; if (!existsSync(bin) || !existsSync(`${from}/baked/mark`)) { console.log(`${from} is not baked: run bake.sh of the ende skill first`); process.exit(1) }
const b = readFileSync(bin), d = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0)).toString()), box = new THREE.Box3(), tri = [0, 0]
const go = (o, up) => { if (o.hidden) return; const m = up.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...o.move), new THREE.Quaternion(...o.turn), new THREE.Vector3(...o.size))); if (o.mesh != null) { const g = d.meshes[o.mesh], wide = g.count > 65535 ? 4 : 2, lo = new THREE.Vector3(...g.lo); box.union(new THREE.Box3(lo, lo.clone().add(new THREE.Vector3(...g.span))).applyMatrix4(m)); tri[0] += g.index[1] / wide / 3; tri[1] += (g.few ?? g.index)[1] / wide / 3 } o.children.forEach((c) => go(c, m)) }
if (d.far && kind !== 'shell') { console.log(`${from} was made to be seen from ${d.far} m on: it belongs into the far view (far.mjs), not into a slot. For near by, make it again with ende`); process.exit(1) }
go(d.tree, new THREE.Matrix4()); const size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3()), r1 = (v) => Math.round(v * 10) / 10
if (kind !== 'shell' && Math.abs(box.min.y) > 0.5) { console.log(`it does not stand on y = 0 (lowest point ${r1(box.min.y)} cm)`); process.exit(1) }
if (Math.hypot(mid.x, mid.z) > Math.max(size.x, size.z) * 0.12) console.log(`note: its middle is ${r1(mid.x)}, ${r1(mid.z)} cm off; it will sit off-centre in a slot`)
mkdirSync(`objects/${id}`, { recursive: true }); copyFileSync(bin, `objects/${id}/object.bin`)
if (kind !== 'shell') { const r = inward(b, true); if (r.found.length) { writeFileSync(`objects/${id}/object.bin`, r.file); console.log(`${id}: turned round, it looked inward: ${r.found.map((x) => `${x.part} ${Math.round(x.share * 100)} %`).join(', ')}`) } for (const x of r.unsure) console.log(`${id}: ${x.part} may be inside out, look whether it is dark`) }
// size counts from the object's own zero point, so an off-centre one still can't reach out of its slot
const o = { id, name: d.name, kind, size: [r1(2 * Math.max(-box.min.x, box.max.x)), r1(box.max.y), r1(2 * Math.max(-box.min.z, box.max.z))], top: r1(+top || box.max.y), triangles: tri, megabytes: r1(b.length / 1e6) }
writeFileSync(`objects/${id}/object.json`, JSON.stringify(o, null, 1)); console.log(`${o.name}: ${o.size.join(' x ')} cm, ${tri[0]} triangles (${tri[1]} light), ${o.megabytes} MB. Name it in "put" of a slot that accepts "${kind}"`)

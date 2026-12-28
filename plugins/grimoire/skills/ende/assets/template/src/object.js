// EXAMPLE: a pot of roses. Replace this file with the object from your own part sheet. Sizes in cm; this one is made up, not measured from a photo.
import * as THREE from 'three'
import { add, ball, leaf, mat, paint, petal, placed, quality, random, tinted, tube, turned } from './kit.js'
import { rose as simple } from './flowers.js'
const GOLD = (137.5 * Math.PI) / 180

function rose(seed, open, [from, to]) { // open: 0 bud .. 1 full bloom
  if (quality.level) return simple(seed, open, [from, quality.level === 2 ? new THREE.Color(to).multiplyScalar(0.72) : to]) // middle and far version; the far one is flat, so it needs the shade between the petals in its colour
  const r = random(seed), n = Math.round(18 + 20 * open), out = []
  for (let i = 0; i < n; i++) { const t = i / (n - 1), lean = (0.02 + 0.98 * open * t ** 1.35) * r(0.9, 1.1)
    out.push(placed(petal({ len: 2.5 + 0.7 * t, wide: 1.8 + 2.3 * t, wrap: 0.55 + 1.55 * t, curl: (0.03 + 0.62 * t * t) * (0.4 + 0.6 * open), ruffle: 0.012 + 0.03 * t, from, to, seed: seed * 50 + i }), { turn: [lean, i * GOLD + r(-0.15, 0.15), r(-0.06, 0.06)], move: [Math.sin(i * GOLD) * (0.08 + 0.42 * t), 0.35 - 0.35 * t, Math.cos(i * GOLD) * (0.08 + 0.42 * t)] })) }
  return out
}
export function createObject() {
  const root = new THREE.Group(), part = (name) => { const g = new THREE.Group(); g.name = name; root.add(g); return g }
  const pot = part('pot'), soil = part('soil'), stems = part('stems'), leaves = part('leaves'), roses = part('roses'), filler = part('filler'), r = random(5)
  // ribbed, glazed pot: outside wall up, over the lip, inside wall down
  const clay = turned([[0, 0], [5.6, 0], [5.9, 0.25], [6.6, 3], [7.6, 8], [8.3, 11.6], [8.5, 12], [9.1, 12.15], [9.3, 12.5], [9.3, 13.7], [9.1, 14.05], [8.7, 14.1], [8.4, 13.8], [8.1, 12], [6.4, 3], [5.6, 1], [0, 1]], 192), q = clay.attributes.position
  for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), y = q.getY(i), rad = Math.hypot(x, z); if (y > 0.6 && y < 11.8 && rad > 5.9 + y * 0.18) { const k = 1 + 0.011 * Math.cos(Math.atan2(z, x) * 32) * Math.min(1, (y - 0.6) * 0.8, (11.8 - y) * 1.2); q.setX(i, x * k); q.setZ(i, z * k) } }
  clay.computeVertexNormals(); add(pot, clay, mat('#dcd6cb', 0.3, 0, { clearcoat: 0.6, clearcoatRoughness: 0.2, side: THREE.DoubleSide }))
  add(soil, [paint(placed(ball(1, 40, 12), { move: [0, 11.6, 0], size: [8.1, 1, 8.1] }), '#3b2a20'), ...Array.from({ length: 260 }, () => { const a = r(0, 6.28), d = 7.6 * Math.sqrt(r()); return paint(placed(ball(1, 5, 4), { move: [Math.cos(a) * d, 12.5 - (d / 8) ** 2 * 0.7, Math.sin(a) * d], size: [r(0.15, 0.42), r(0.12, 0.3), r(0.15, 0.42)], turn: [r(0, 3), r(0, 3), 0] }), ['#3b2a20', '#4a3527', '#2f211a', '#57412f'][Math.floor(r(0, 4))]) })], tinted(0.95, { grain: 'cloth', relief: 0.4 }))
  // flowers on a loose dome; each has its own height, lean, opening and colour
  const COLOURS = [['#b8425f', '#e58fa4'], ['#c9687c', '#efb9c1'], ['#d5a9a0', '#efdcd2'], ['#a02f4c', '#d3667f']], wood = [], green = [], blooms = [], sepals = [], N = 21
  for (let i = 0; i < N; i++) { const t = Math.sqrt((i + 0.4) / N), a = i * GOLD + r(-0.25, 0.25), d = 11 * t, h = 29 - 9.5 * t * t + r(-0.9, 0.9), x = Math.cos(a) * d, z = Math.sin(a) * d, lean = 0.95 * t + r(-0.1, 0.1), foot = [x * 0.22, 11.8, z * 0.22], top = [x, h, z], mid = [x * 0.5, 11.8 + (h - 11.8) * 0.58, z * 0.5]
    const way_ = [foot, mid, [x * 0.9, h - 1.8 + t, z * 0.9], top], stem = new THREE.CatmullRomCurve3(way_.map((p) => new THREE.Vector3(...p))); wood.push(tube(way_, 0.27, 0.2))
    const head = new THREE.Matrix4().makeTranslation(...top).multiply(new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(Math.sin(a), 0, -Math.cos(a)), -lean)), full = i % 6 === 4 ? 0.3 : r(0.68, 1), size = r(1, 1.2)
    head.scale(new THREE.Vector3(size, size, size)); for (const g of rose(i + 3, full, COLOURS[Math.floor(r(0, 4))])) blooms.push(g.applyMatrix4(head))
    sepals.push(paint(placed(ball(1, 14, 10), { size: [0.62, 0.7, 0.62], move: [0, 0.1, 0] }), '#4c6b35').applyMatrix4(head)); for (let k = 0; k < 5; k++) sepals.push(placed(leaf({ len: 2.2, wide: 0.9, droop: -0.3 }), { turn: [1.5, k * 1.257, 0], move: [Math.sin(k * 1.257) * 0.35, -0.2, Math.cos(k * 1.257) * 0.35] }).applyMatrix4(head))
    for (let k = 0; k < 5; k++) { const v = r(0.4, 0.92), way = a + r(-1.5, 1.5), at = stem.getPoint(v < 0.58 ? v / 1.74 : 1 / 3 + (v - 0.58) / 0.96).toArray(); /* on the bent stem itself */ green.push(placed(leaf({ len: r(4.8, 7.2), wide: r(2.4, 3.5), droop: r(0.6, 2), fold: r(0.2, 0.5) }), { move: at, turn: [r(0.75, 1.35), Math.PI / 2 - way, r(-0.35, 0.35)] })) } }
  for (let k = 0; k < 14; k++) { const a = k * 0.449 + r(-0.15, 0.15); wood.push(tube([[Math.cos(a) * 3, 11.8, Math.sin(a) * 3], [Math.cos(a) * 3.8, 14.2, Math.sin(a) * 3.8], [Math.cos(a) * 5.1, 16, Math.sin(a) * 5.1]], 0.13, 0.09, 6)); green.push(placed(leaf({ len: r(6, 8.5), wide: r(3, 3.9), droop: r(1.5, 3), fold: r(0.2, 0.45) }), { move: [Math.cos(a) * 5, r(15.2, 16.4), Math.sin(a) * 5], turn: [r(0.7, 1), Math.PI / 2 - a, r(-0.3, 0.3)] })) }
  add(stems, [...wood], mat('#4d6b35', 0.65)); add(leaves, [...green, ...sepals], tinted(0.5, { thin: 0.35, grain: 'leaf' })); add(roses, blooms, tinted(0.62, { thin: 0.55, grain: 'petal', relief: 0.45, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ffd9de') }))
  // small white filler flowers on thin branches
  const twigs = [], dots = []; for (let i = 0; i < 22; i++) { const a = i * GOLD * 1.7, t = Math.sqrt((i + 0.5) / 22), d = 12.4 * t, h = 32 - 10 * t * t + r(-1, 2), base = [Math.cos(a) * d * 0.55, 21, Math.sin(a) * d * 0.55], tip = [Math.cos(a) * d, h, Math.sin(a) * d]; twigs.push(tube([[base[0] * 0.3, 11.8, base[2] * 0.3], base, [(base[0] + tip[0]) / 2, (21 + h) / 2 + 1, (base[2] + tip[2]) / 2], tip], 0.07, 0.05, 5))
    for (let k = 0; k < 9; k++) { const e = [tip[0] + r(-1.7, 1.7), tip[1] + r(-0.6, 2), tip[2] + r(-1.7, 1.7)]; if (quality.level === 2) { dots.push(placed(ball(1, 4, 2), { move: [e[0], e[1] + 0.06, e[2]], size: [0.36, 0.2, 0.36] })); continue } // far: one dot for a whole small flower
      twigs.push(tube([tip, [(tip[0] + e[0]) / 2, (tip[1] + e[1]) / 2 + 0.2, (tip[2] + e[2]) / 2], e], 0.045, 0.03, 4)); for (let m = 0; m < 6; m++) { const w = m * 1.05; dots.push(placed(ball(1, 6, 4), { move: [e[0] + Math.cos(w) * 0.19, e[1] + (m % 2) * 0.12, e[2] + Math.sin(w) * 0.19], size: [0.17, 0.13, 0.17] })) } } }
  add(filler, twigs, mat('#7d9163', 0.7)); add(filler, dots, mat('#ebe7de', 0.75))
  return { name: 'Chậu hoa hồng', root, parts: { pot, soil, stems, leaves, roses, filler }, teardown: null, grown: ['soil', 'stems', 'leaves', 'roses', 'filler'] }
}

// Vietnamese milk coffee: an old aluminium phin on a low glass, condensed milk below, coffee above. Sizes in cm, from parts.md.
import * as THREE from 'three'
import { add, ball, glass, mat, paint, placed, random, slab, surface, tinted, turned } from './kit.js'
const stirred = (m) => m
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const GLASS = { top: 8.6, floor: 1.15, wall: 0.17 }, MILK = 2.35, COFFEE = 4.25, PLATE = 8.62
const outer = (y) => 3.46 + 0.05 * y // outside of the glass, round part
const smooth = (points, n) => new THREE.SplineCurve(points.map((p) => new THREE.Vector2(...p))).getPoints(n).map((p) => [Math.max(0, p.x), p.y])

// --- drawn surfaces: height in cm -> relief, plus colour and roughness, all computed here ---
const TABLE = (() => { const r = random(29), t = new Float32Array(65536); for (let i = 0; i < 65536; i++) t[i] = r(); return t })(), hash = (i, j) => TABLE[(i & 255) | ((j & 255) << 8)] // whole numbers only; a table is many times faster than sin()
const noise = (x, y, wrap = 1e6) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), p = ((i % wrap) + wrap) % wrap, q = p + 1 === wrap ? 0 : p + 1, c = hash(p, j), d = hash(p, j + 1); return (c + (hash(q, j) - c) * u) * (1 - v) + (d + (hash(q, j + 1) - d) * u) * v }
const cloud = (x, y, wrap) => noise(x, y, wrap) * 0.55 + noise(x * 2, y * 2 + 9, wrap * 2) * 0.28 + noise(x * 4, y * 4 + 5, wrap * 4) * 0.17
function drawn(w, h, cm, height, tone, { tile = 1 } = {}) { // cm: [width, height] of the picture; tone(x, y, steepness) -> [brightness, roughness]
  if (typeof ImageData === 'undefined') return {}
  const H = new Float32Array(w * h), n = new Uint8ClampedArray(w * h * 4), px = cm[0] / w, py = cm[1] / h, W = w >> 1, K = h >> 1, c = new Uint8ClampedArray(W * K * 4), r = new Uint8ClampedArray(W * K * 4)
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) H[j * w + i] = height((i + 0.5) * px, (j + 0.5) * py, j * w + i)
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = (H[j * w + ((i + w - 1) % w)] - H[j * w + ((i + 1) % w)]) / (2 * px), b = (H[Math.max(0, j - 1) * w + i] - H[Math.min(h - 1, j + 1) * w + i]) / (2 * py), l = 127.5 / Math.hypot(a, b, 1), o = (j * w + i) * 4
    n[o] = 127.5 + a * l; n[o + 1] = 127.5 + b * l; n[o + 2] = 127.5 + l; n[o + 3] = 255; if (i & 1 || j & 1) continue
    const [t, q] = tone((i + 1) * px, (j + 1) * py, Math.hypot(a, b)), e = ((j >> 1) * W + (i >> 1)) * 4; c[e] = 255 * clamp(t); c[e + 1] = 253 * clamp(t); c[e + 2] = 249 * clamp(t); r[e] = r[e + 2] = 255; r[e + 1] = 255 * clamp(q); c[e + 3] = r[e + 3] = 255 }
  const picture = (d, w, h, srgb) => { const e = document.createElement('canvas'); e.width = w; e.height = h; e.getContext('2d').putImageData(new ImageData(d, w, h), 0, 0); const t = new THREE.CanvasTexture(e); t.flipY = false; t.wrapS = THREE.RepeatWrapping; t.repeat.x = tile; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t }
  return { normalMap: picture(n, w, h), map: picture(c, W, K, true), roughnessMap: picture(r, W, K) } }
const ridge = (d, w) => Math.exp(-((d / w) ** 2))
const line = (x, y, x0, y0, x1, y1) => { const a = x1 - x0, b = y1 - y0, t = clamp(((x - x0) * a + (y - y0) * b) / (a * a + b * b)); return Math.hypot(x - x0 - a * t, y - y0 - b * t) }
const fold = (angle, n) => { const s = TAU / n; return angle - Math.round(angle / s) * s }
const teeth = (r, a, n, at, tall) => { const w = (TAU * at) / n / 2, x = Math.abs(fold(a, n)) * at, up = (r - at) / tall; return up < 0 || up > 1 ? 0 : step(0, 0.05, w * (1 - up) * 0.85 - x) } // a ring of small pressed triangles
const RINGS = [[0.5, 0.03], [1.66, 0.035], [1.8, 0.035], [2.04, 0.03], [3.0, 0.025], [3.52, 0.025]], BIRD = [[-0.42, 0.02, -0.12, 0, 0.05], [-0.12, 0, 0.2, 0.03, 0.065], [0.2, 0.03, 0.36, 0.13, 0.04], [0.36, 0.13, 0.5, 0.08, 0.025], [-0.08, 0, -0.24, 0.24, 0.045], [0.06, 0.02, 0.0, 0.27, 0.045], [-0.02, -0.02, -0.18, -0.2, 0.04]]
function lidRelief(x, z) { const r = Math.sqrt(x * x + z * z); if (r > 4.16 && x < 2.4) return 0; const a = Math.atan2(z, x); let h = 0
  for (const [at, w] of RINGS) if (Math.abs(r - at) < 0.1) h += 0.02 * ridge(r - at, w)
  if (r < 0.46) { const f = fold(a, 8); h += 0.03 * ridge(line(r * Math.cos(f), r * Math.sin(f), 0.08, 0, 0.36, 0), 0.05) }
  if (r > 0.5 && r < 1.66) { const f = Math.abs(fold(a, 14)), px = r * Math.cos(f), py = r * Math.sin(f), e = TAU / 28; h += 0.026 * ridge(line(px, py, 0.58 * Math.cos(e), 0.58 * Math.sin(e), 1.56, 0), 0.032); h += 0.016 * ridge(line(px, py, 0.7, 0, 1.2, 0), 0.03); const g = Math.abs(fold(a + e, 14)); h += 0.016 * ridge(line(r * Math.cos(g), r * Math.sin(g), 1.1, 0, 1.55, 0), 0.04) }
  if (r > 1.8 && r < 2.04) h += 0.02 * ridge(Math.hypot(fold(a, 60) * r, r - 1.92), 0.045)
  if (r > 2.05 && r < 3) { h += 0.022 * teeth(r, a, 76, 2.12, 0.12); const x = fold(a, 12) * 2.6, y = r - 2.6; if (Math.abs(x) < 0.62) for (const [a0, b0, a1, b1, w] of BIRD) h = Math.max(h, 0.034 * ridge(line(x, y, a0, b0, a1, b1), w)) }
  if (r > 3 && r < 3.52) { h += 0.022 * ridge(r - 3.26 - 0.1 * Math.sin(a * 30), 0.032); const s = fold(a - TAU / 120, 60), up = Math.cos(a * 30 - Math.PI / 2) > 0 ? -1 : 1; h += 0.024 * ridge(Math.hypot(s * 3.26, r - 3.26 - up * 0.05), 0.05) }
  if (r > 3.52 && r < 3.75) h += 0.024 * teeth(r, a, 92, 3.58, 0.13)
  return h + 0.0011 * scratch(x * 2.2, z * 2.2) }
function plateRelief(x, z) { const r = Math.sqrt(x * x + z * z); if (r < 2.95 || r > 4.86) return 0; const a = Math.atan2(z, x), n = 30, k = Math.round((a / TAU) * n), u = fold(a, n) * 3.86, v = r - 3.86; let h = 0.022 * ridge(r - 4.36, 0.03)
  if (Math.abs(v) > 0.6) ; else if (((k % 5) + 5) % 5 === 0) { const d = Math.abs(u) + Math.abs(v); h += 0.03 * (ridge(d - 0.3, 0.04) + ridge(d - 0.14, 0.04)) } else for (const [p, q] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const t = clamp((u * p + v * q) / 0.52), d = Math.abs(u * q - v * p) * 0.707; h = Math.max(h, 0.036 * ridge(d, 0.028 + 0.05 * t) * step(0.02, 0.12, t) * (1 - step(0.8, 1, t))) }
  return h + 0.0011 * scratch(x * 2.2, z * 2.2) }
const scratch = (x, y) => 0.5 * ridge(noise(x * 0.6 + y * 5, y * 0.5 - x * 1.2) - 0.5, 0.012) + 0.4 * ridge(noise(x * 9 + 40, x * 0.7 + y * 0.8) - 0.5, 0.02) + 0.35 * noise(x * 22, y * 22)
const dots = (x, y, wrap) => { let k = 0; const i = Math.floor(x), j = Math.floor(y); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const u = (((i + a) % wrap) + wrap) % wrap, v = j + b, big = hash(u + 91, v + 60); if (big > 0.62) k = Math.max(k, step(0.1 + 0.34 * (big - 0.62) / 0.38, 0.03, Math.hypot((x - i - a - hash(u, v)) * (0.7 + 0.6 * hash(v, u)), y - j - b - hash(v + 9, u)))) } return k } // round little pits
const old = (x, y, wrap = 1e6) => { const patch = step(0.34, 0.7, cloud(x, y * 0.7, wrap)), where = step(0.45, 0.75, noise(x * 2 + 7, y * 0.9, wrap * 2)), pit = where && dots(x * 12, y * 8.3, wrap * 12) * where; return [0.97 - 0.13 * patch - 0.32 * pit - 0.05 * noise(x * 12, y * 12, wrap * 12), 0.29 + 0.17 * patch + 0.2 * pit + 0.07 * noise(x * 12, y * 12, wrap * 12)] }
const knit = (g, rows) => { const n = g.attributes.normal, last = n.count - rows, a = new THREE.Vector3(), b = new THREE.Vector3(); for (let i = 0; i < rows; i++) { a.fromBufferAttribute(n, i).add(b.fromBufferAttribute(n, last + i)).normalize(); n.setXYZ(i, a.x, a.y, a.z); n.setXYZ(last + i, a.x, a.y, a.z) } return g } // no line where a round shape closes
const flat = (g, size, dx = 0, dz = 0) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + dx) / size + 0.5, (p.getZ(i) + dz) / size + 0.5); return g } // picture laid on from above
const pressed = (size, relief, px = 1024) => drawn(px, px, [size, size], (x, z) => relief(x - size / 2, z - size / 2), (x, z, steep) => { const [t, q] = old(x * 0.7, z); return [t - 0.3 * step(0.1, 0.9, steep), q + 0.12 * step(0.1, 0.9, steep)] })
const metal = (maps, more = {}) => mat('#d3d6d8', maps.roughnessMap ? 1 : 0.4, 1, { side: THREE.DoubleSide, ...maps, ...more })

// thick glass shows dark lines where it turns away from the eye, and so does every drop on it (page only, not in the GLB)
const lined = (m, dark) => { m.userData.edge = dark; return m }
function glassBody() { // round wall; the thick base is cut to flat faces that meet in points
  const wall = [], N = 40; for (let i = 0; i <= N; i++) { const y = 0.12 + (GLASS.top - 0.24) * (i / N) ** 1.6; wall.push([outer(y), y]) }
  const T = GLASS.top, R = outer(T), g = turned([[0, 0.22], [1.6, 0.2], [2.35, 0.1], [2.7, 0], [2.95, 0.02], ...wall, [R - 0.02, T - 0.05], [R - 0.085, T], [R - 0.15, T - 0.05], ...Array.from({ length: 21 }, (_, i) => { const y = T - 0.15 - (T - 1.95) * (i / 20); return [outer(y) - GLASS.wall, y] }), ...smooth([[outer(1.8) - 0.18, 1.8], [3.2, 1.45], [2.85, 1.23], [2.2, 1.16], [0, GLASS.floor]], 16)], 192), p = g.attributes.position
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); if (y > 1.75 || r < outer(y) - 0.12) continue
    const a = fold(Math.atan2(x, z) + TAU / 16, 8), face = (2.86 + 0.52 * y) / Math.cos(a); if (face < r) { p.setX(i, (x / r) * face); p.setZ(i, (z / r) * face) } }
  g.computeVertexNormals(); return knit(g, p.count / 193) }
function liquids(milk, coffee) { const inside = (y) => outer(y) - GLASS.wall - 0.012, wave = (a) => 0.045 * Math.sin(a * 2 + 1) + 0.03 * Math.sin(a * 5) + 0.02 * Math.sin(a * 11 + 2) + 0.01 * Math.sin(a * 23)
  const bowl = smooth([[0, 1.17], [2.2, 1.18], [2.84, 1.25], [3.18, 1.47], [inside(1.82) - 0.01, 1.82]], 14), low = turned([...bowl, ...[2, 2.2, 2.4, 2.5].map((y) => [inside(y), y]), [0, 2.5]], 128), ivory = new THREE.Color('#efe2c0'), tan = new THREE.Color('#8f6038'), dark = new THREE.Color('#1a0a05'), amber = new THREE.Color('#5c2a0b'), c = new THREE.Color()
  add(milk, paint(low, ivory), stirred(tinted(0.6, { specularIntensity: 0.25 })))
  const rows = [[inside(MILK) + 0.005, MILK - 0.12], ...[-0.06, 0, 0.05, 0.1, 0.16, 0.24, 0.4].map((d) => [inside(MILK + d) + 0.005, MILK + d]), ...[3, 3.4, 3.8, 4.0, 4.12, 4.2].map((y) => [inside(y) + 0.005, y]), [inside(4.3), COFFEE + 0.075], [inside(4.3) - 0.05, COFFEE + 0.045], [inside(4.3) - 0.14, COFFEE + 0.012], [3.2, COFFEE]]
  for (let i = 1; i <= 60; i++) rows.push([3.2 * (1 - i / 60), COFFEE])
  const top = turned(rows, 160), p = top.attributes.position, k = top.attributes.color
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y0 = p.getY(i), r = Math.hypot(x, z), a = Math.atan2(x, z); let y = y0
    if (y0 < 3) y += wave(a) * (1 - step(2.6, 3, y0)); else if (r < 3.15 && y0 > 4.2) y += 0.035 * Math.cos(r * 11) * Math.exp(-r * 1.5) // rings from the last drop
    p.setY(i, y); const d = y0 - MILK; if (d < 0.4) c.copy(ivory).lerp(tan, step(-0.05, 0.05, d)).lerp(dark, step(0.02, 0.17, d)); else c.copy(dark).lerp(amber, y0 > 4.21 ? step(3.22, 3.46, r) * 0.75 : 0); k.setXYZ(i, c.r, c.g, c.b) }
  top.computeVertexNormals(); knit(top, rows.length); const face = top.clone(), at = rows.findIndex(([, y]) => y > 4.3), side = [], up = [], ix = top.index.array; for (let i = 0; i < ix.length; i += 3) (Math.max(ix[i] % rows.length, ix[i + 1] % rows.length, ix[i + 2] % rows.length) <= at ? side : up).push(ix[i], ix[i + 1], ix[i + 2])
  top.setIndex(side); face.setIndex(up); add(coffee, top, stirred(tinted(0.7, { specularIntensity: 0.12 }))); add(coffee, face, stirred(tinted(0.05, { specularIntensity: 0.4 }), true)) }

export function createObject() {
  const root = new THREE.Group(), part = (name) => { const g = new THREE.Group(); g.name = name; root.add(g); return g }, r = random(11)
  const tumbler = part('glass'), milk = part('milk'), coffee = part('coffee'), steam = part('steam drops'), plate = part('plate'), holder = part('holder'), chamber = part('chamber'), grounds = part('grounds'), press = part('press'), lid = part('lid'), drip = part('drip'), drop = part('drop')
  add(tumbler, glassBody(), lined(glass({ thickness: 0.9, attenuationColor: new THREE.Color('#cfe0da'), attenuationDistance: 14 }), 0.62)).castShadow = false
  liquids(milk, coffee)
  const SPAN = TAU * 3.72 / 3, tracks = [[0.13, 0.27, 4.4], [1.9, 0.11, 5.2], [3.7, 0.1, 6.1], [4.6, 0.16, 4.5], [6.6, 0.09, 5.6]], FW = 1536, FH = 768, wetness = new Float32Array(FW * FH), sprinkle = (n, seed) => { const s = SPAN / n, k = FW / SPAN, rows = Math.ceil(4.3 / s) // stamp each tiny drop once
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const R = (0.24 + 0.34 * hash(i + seed + 133, j)) * s * k, cx = (i + 0.2 + 0.6 * hash(i + seed, j)) * s * k, cy = (j + 0.2 + 0.6 * hash(j + 77, i + seed)) * s * k, tall = R / 0.85
      for (let y = Math.max(0, Math.ceil(cy - tall)); y <= Math.min(FH - 1, cy + tall); y++) for (let x = Math.ceil(cx - R); x <= cx + R; x++) { const d = R * R - (x - cx) ** 2 - ((y - cy) * 0.85) ** 2, o = y * FW + ((x + FW) % FW); if (d > 0) wetness[o] = Math.max(wetness[o], Math.sqrt(d) / k) } } }
  if (typeof ImageData !== 'undefined') { sprinkle(60, 0); sprinkle(130, 100) }
  const clear = (x, y) => { let k = 1; for (const [at, w, end] of tracks) k = Math.min(k, Math.max(step(0.75, 1.2, (1 / (w * (0.62 + 0.75 * noise(y * 2.1, at * 9) + 0.25 * noise(y * 9, at * 5 + (x > at && x < at + 1 ? 3 : 0))))) * Math.abs(((x - at + SPAN * 1.5) % SPAN) - SPAN / 2 - (w < 0.2 ? 0.09 : 0.05) * Math.sin(y * 2.3 + at * 5))), step(end, end - 0.12, y))); return k * step(4.42, 5.1, y + 0.35 * noise(x * (16 / SPAN), 3, 16)) * step(8.5, 8.3, y) }
  const film = drawn(FW, FH, [SPAN, 4.3], (x, v, o) => (wetness[o] ? 0.95 * clear(x, 4.3 + v) * wetness[o] : 0), (x, v) => [1, 0.03 + 0.17 * clear(x, 4.3 + v)], { tile: 3 }), sheet = new THREE.CylinderGeometry(outer(8.6) + 0.003, outer(4.3) + 0.003, 4.3, 160, 1, true).translate(0, 6.45, 0)
  add(steam, sheet, lined(glass({ side: THREE.FrontSide, thickness: 0.35, attenuationColor: new THREE.Color('#cfe0da'), attenuationDistance: 14, normalMap: film.normalMap, roughnessMap: film.roughnessMap, roughness: film.roughnessMap ? 1 : 0.1 }), 0.72)).castShadow = false
  // steam: flat drops on the wall above the coffee, with clear runs where drops slid down
  const runs = Array.from({ length: 9 }, (_, i) => ({ a: i ? (i * TAU) / 9 + r(-0.2, 0.2) : 0.035, w: i ? r(0.045, 0.075) : 0.085, end: i ? r(4.7, 6.6) : 4.5, bend: r(-0.05, 0.05) })), wet = [], taken = []
  const near = (a, y) => runs.some((q) => y > q.end && Math.abs(fold(a - q.a - q.bend * Math.sin(y * 2.2), 1)) < q.w)
  const stick = (a, y, s, tall = 1.15) => { const R = outer(y) + 0.004; wet.push(placed(ball(1, 7, 5), { move: [Math.sin(a) * R, y, Math.cos(a) * R], turn: [0, a, r(-0.4, 0.4)], size: [s, s * tall, s * 0.36] })) }
  for (const q of runs) stick(q.a + q.bend * Math.sin(q.end * 2.2), q.end, r(0.09, 0.12), 1.5)
  for (let i = 0; i < 2600 && wet.length < 900; i++) { const a = r(0, TAU), y = 4.55 + 3.85 * r() ** 0.8, big = r(), s = i < 260 ? r(0.05, 0.085) : r(0.03, 0.052); if (near(a, y) || (y < 5.4 && r() > (y - 4.4) * 0.9)) continue
    const x = a * 3.75; if (taken.some((t) => Math.abs(t[1] - y) < t[2] + s && Math.hypot(t[0] - x, t[1] - y) < (t[2] + s) * 0.98)) continue; taken.push([x, y, s]); stick(a, y, s, 1 + 0.35 * big) }
  add(steam, wet, lined(glass({ thickness: 0.25, roughness: 0.03 }), 0.6), { whole: true }).castShadow = false
  // plate that rests on the glass, its rolled edge, and the shallow cup with holes that hangs inside the glass
  add(plate, flat(turned([...smooth([[2.98, PLATE + 0.05], [3.3, PLATE + 0.07], [4.0, PLATE + 0.08], [4.45, PLATE + 0.12], [4.6, PLATE + 0.19]], 20), [4.68, PLATE + 0.24], [4.75, PLATE + 0.21], [4.77, PLATE + 0.14], [4.72, PLATE + 0.08], [4.62, PLATE + 0.08], [4.45, PLATE + 0.05], [3.6, PLATE], [2.98, PLATE - 0.02]], 160), 9.7), metal(pressed(9.7, plateRelief)))
  const ring = (R, n, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [x + R * Math.cos((i * TAU) / n), y + R * Math.sin((i * TAU) / n)])
  const sieve = (R, y, edge = ring(R, 96), skip = () => false, thick = 0.05) => placed(slab(edge, thick, 0, [[0, 0], ...[6, 12, 18, 24, 30, 36, 42].flatMap((n, k) => ring((k + 1) * 0.37, n))].filter(([a, b]) => Math.hypot(a, b) < R - 0.2 && !skip(a, b)).map(([a, b]) => ring(0.055, 7, a, b))), { turn: [-Math.PI / 2, 0, 0], move: [0, y, 0] })
  const worn = metal(drawn(1024, 512, [20.4, 4.6], (x, y) => 0.0015 * scratch(x * 1.6, y * 1.6) * step(0, 0.6, Math.min(x, 20.4 - x)) + 0.0012 * noise(x * 0.8, y * 26), (x, y) => { const [t, q] = old(x * (14 / 20.4), y, 14), stain = step(0.55, 0.8, cloud(x * (28 / 20.4), y * 0.5 + 3, 28)) * step(3.2, 4.5, y); return [t - 0.22 * stain - 0.1 * step(0.35, 0, y), q + 0.12 * stain] }))
  add(holder, [turned([...smooth([[3.02, PLATE + 0.04], [2.96, PLATE - 0.25], [2.9, PLATE - 0.7], [2.76, PLATE - 0.86]], 12), [2.62, PLATE - 0.88]], 128), sieve(2.68, PLATE - 0.92)], metal({}, { roughness: 0.5, color: '#a8a299' }))
  // tapered chamber with the small dents of long use
  const cup = turned([[2.6, PLATE - 0.56], [2.68, PLATE - 0.54], [2.72, PLATE - 0.46], [2.75, PLATE - 0.02], ...smooth([[2.8, PLATE + 0.05], [2.95, PLATE + 0.08], [3.03, PLATE + 0.18], [3.05, PLATE + 0.35]], 10), ...Array.from({ length: 46 }, (_, i) => [3.05 + (0.37 * (i + 1)) / 46, PLATE + 0.35 + (4.1 * (i + 1)) / 46]), [3.47, PLATE + 4.47], [3.51, PLATE + 4.52], [3.48, PLATE + 4.57], [3.42, PLATE + 4.55], [3.4, PLATE + 4.49]], 220).rotateY(Math.PI), q = cup.attributes.position, uv = cup.attributes.uv
  const dents = [[-0.5, 0.5, 0.5, 0.2, 0.05, 0.3], [0.36, 3.3, 0.16, 0.75, 0.045, 0.35], [0.1, 1.5, 0.9, 0.35, 0.03, -0.4], [1.7, 2.2, 0.9, 0.4, 0.06, 0.5], [2.9, 1.1, 0.3, 0.7, 0.05, 0.2], [-2.1, 3, 0.35, 0.9, 0.05, -0.5], [-1.3, 1.9, 1, 0.45, 0.045, 0.6]] // angle, height, two widths, depth, direction
  for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), a = Math.atan2(x, z), up = y - PLATE; let k = 1 + 0.0025 * Math.sin(a * 3 + up) + 0.0018 * Math.sin(a * 7 - up * 2); for (const [da, dy, w, t, deep, way] of dents) { const u = fold(a - da, 1) * 3.2, v = up - dy, m = (u * Math.cos(way) + v * Math.sin(way)) / w, o = (v * Math.cos(way) - u * Math.sin(way)) / t; k -= (deep / 3.2) * Math.exp(-m * m - o * o) } q.setX(i, x * k); q.setZ(i, z * k); uv.setXY(i, uv.getX(i), clamp(up / 4.6)) }
  cup.computeVertexNormals(); add(chamber, knit(cup, q.count / 221), worn)
  add(chamber, sieve(2.64, PLATE - 0.58), metal({}, { roughness: 0.5, color: '#a8a299' }))
  // wet grounds: a rough cake that fills the foot and the lower chamber, loose grains on top
  const B = PLATE - 0.5, bed = turned([[0, B], [2.4, B], [2.6, B + 0.06], [2.66, B + 0.25], [2.7, PLATE - 0.02], [2.9, PLATE + 0.14], [2.98, PLATE + 0.35], [3.03, PLATE + 0.8], [3.06, PLATE + 1.2], [3.0, PLATE + 1.27], ...Array.from({ length: 24 }, (_, i) => [2.95 * (1 - (i + 1) / 24), PLATE + 1.28])], 144), bp = bed.attributes.position, bc = bed.attributes.color, bu = bed.attributes.uv, c1 = new THREE.Color('#150d08'), c2 = new THREE.Color('#38261a'), c = new THREE.Color()
  for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i), a = Math.atan2(x, z), R = Math.hypot(x, z), n = 0.6 * noise(x * 7 + 90, z * 7 + y * 11 + 90) + 0.4 * noise(x * 17 + 90, z * 17 - y * 23 + 90), k = R > 2.3 ? 1 - 0.022 * n : 1; bu.setXY(i, x * 0.55 + a * 0.6, z * 0.55 + y * 0.9); bp.setXYZ(i, x * k, y + (y > PLATE + 1.25 ? 0.1 * (n - 0.55) : 0), z * k); c.copy(c1).lerp(c2, n); bc.setXYZ(i, c.r, c.g, c.b) }
  bed.computeVertexNormals(); knit(bed, bp.count / 145)
  add(grounds, [bed, ...Array.from({ length: 1700 }, (_, i) => { const a = r(0, TAU), s = r(0.018, 0.048), side = i % 3 === 0, y = side ? r(PLATE + 0.3, PLATE + 1.2) : PLATE + 1.27, R = side ? 2.95 + 0.06 * (y - PLATE) : 2.95 * Math.sqrt(r()); return paint(placed(ball(1, 4, 3), { move: [Math.sin(a) * R, y, Math.cos(a) * R], turn: [r(0, 3), r(0, 3), 0], size: [s, s * r(0.4, 0.9), s * r(0.6, 1.4)] }), ['#1a100a', '#2c1c12', '#4a3322', '#0f0805', '#24170f'][i % 5]) })], tinted(0.8, { specularIntensity: 0.7, grain: 'glitter', relief: 0.8 }), { whole: true })
  // press: thin disc with holes, two notches in the edge, a bent strap held by two rivets
  const D = PLATE + 1.36, disc = Array.from({ length: 180 }, (_, i) => { const a = (i * TAU) / 180, d = Math.min(Math.abs(fold(a, 1)), Math.abs(fold(a - Math.PI, 1))) * 2.98, cut = d < 0.17 ? Math.sqrt(0.17 ** 2 - d * d) * 1.2 : 0; return [(2.98 - cut) * Math.cos(a), (2.98 - cut) * Math.sin(a)] })
  const strap = (dy, turn) => surface(6, 60, (u, v) => { const t = (turn ? 1 - v : v) * 2 - 1, e = Math.abs(t), w = 0.4 * (e > 0.84 ? Math.sqrt(Math.max(0, 1 - ((e - 0.84) / 0.16) ** 2)) : 1 - 0.12 * step(0.6, 0.3, e)); return [t * 2.2, D + 0.06 + dy + 0.92 * (1 - step(0.4, 0.64, e)), (u * 2 - 1) * w] })
  const tin = metal(drawn(512, 512, [8.3, 8.3], (x, y) => 0.0011 * scratch(x * 2.2, y * 2.2), (x, y) => old(x * 0.7, y)))
  add(press, [flat(sieve(2.98, D, disc, (a, b) => Math.abs(b) < 0.5 && Math.abs(a) > 1.2), 8.3), flat(strap(0.07), 8.3), flat(strap(0, true), 8.3), ...[-1.92, 1.92].map((x) => flat(placed(ball(1, 28, 14), { move: [x, D + 0.12, 0], size: [0.24, 0.13, 0.24] }), 8.3))], tin, { whole: true })
  // lid: low dome with pressed pattern, rolled edge and a small tab
  const Y = PLATE + 4.38, dome = turned([...smooth([[0, Y + 1.24], [1.3, Y + 1.22], [2.1, Y + 1.16], [2.8, Y + 1.03], [3.35, Y + 0.8], [3.7, Y + 0.48], [3.87, Y + 0.2]], 60), ...smooth([[3.95, Y + 0.14], [4.05, Y + 0.1], [4.1, Y + 0.02], [4.06, Y - 0.05], [3.97, Y - 0.05], [3.9, Y + 0.02], [3.8, Y + 0.14]], 18)].reverse(), 200)
  const cover = metal(pressed(8.3, lidRelief, 1280)); add(lid, flat(dome, 8.3), cover)
  const tab = Array.from({ length: 25 }, (_, i) => { const t = (i / 24) * Math.PI - Math.PI / 2; return [0.42 + 0.42 * Math.cos(t), 0.5 * Math.sin(t)] }); add(lid, flat(placed(slab([[-0.35, -0.66], [0.12, -0.56], ...tab, [0.12, 0.56], [-0.35, 0.66]], 0.1, 0.035), { turn: [-Math.PI / 2 - 0.0, 0, -0.12], move: [4.0, Y - 0.04, 0] }), 8.3, -0.75, 3.5), cover)
  // coffee on its way: one drop hanging, one falling; splashes on the wall, foam at the edge, grounds on the plate
  const tear = (s) => turned([[0, -1], [0.5, -0.87], [0.86, -0.5], [1, 0], [0.88, 0.45], [0.6, 0.95], [0.3, 1.45], [0.1, 1.9], [0, 2.1]].map(([x, y]) => [x * s, y * s]), 32), brown = tinted(0.06, { clearcoat: 1, clearcoatRoughness: 0.03 })
  const bits = []; add(drop, paint(tear(0.16), '#2a1006'), brown).position.set(0.1, 5.75, 0.05) // its own part, so the page can let it fall
  for (let i = 0; i < 46; i++) { const a = r(0, TAU), y = r(4.7, 7.4), s = r(0.02, 0.05), R = outer(y) - GLASS.wall - 0.01; bits.push(paint(placed(ball(1, 7, 5), { move: [Math.sin(a) * R, y, Math.cos(a) * R], turn: [0, a, 0], size: [s, s * 1.3, s * 0.5] }), '#7a3b12')) }
  for (let i = 0; i < 150; i++) { const a = i < 100 ? r(-0.9, 0.9) * (i % 2 ? 1 : 0.6) + (i % 3) * 2.1 : r(0, TAU), s = r(0.02, 0.055), R = 3.42 - r(0.03, 0.16); bits.push(paint(placed(ball(s, 7, 5), { move: [Math.sin(a) * R, COFFEE + 0.05, Math.cos(a) * R] }), r() > 0.5 ? '#8f5524' : '#5e2f10')) }
  add(drip, bits, brown, { whole: true })
  add(plate, Array.from({ length: 34 }, () => { const a = r(0, TAU), d = 3.12 + 0.9 * r() ** 2.2, s = r(0.018, 0.045); return placed(ball(1, 5, 4), { move: [Math.sin(a) * d, PLATE + 0.095, Math.cos(a) * d], size: [s, s * 0.6, s * r(0.7, 1.3)], turn: [0, r(0, 3), 0] }) }), mat('#1c100a', 0.85), { whole: true })
  return { name: 'Cà phê sữa phin', root, parts: { glass: tumbler, milk, coffee, 'steam drops': steam, plate, holder, chamber, grounds, press, lid, drip, drop }, inner: ['grounds', 'press'],
    teardown: { plate: [0, 1.5, 0], holder: [0, 1.5, 0], chamber: [0, 3.6, 0], grounds: [0, 9.7, 0], press: [0, 11, 0], lid: [0, 10.3, 0] }, // plate and holder are one piece of metal
    look: { background: '#94867a', fill: 0.9, contact: 0.5, zoom: 1 } }
}

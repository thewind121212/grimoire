// Building blocks. Units: cm, y up. Every shape carries position, normal, uv and colour, so any of them can be joined.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { hook } from './hooks.js'
export const random = (seed) => { let s = (seed * 7919) % 2147483647 || 1; return (a = 0, b = 1) => a + (b - a) * (((s = (s * 16807) % 2147483647) - 1) / 2147483646) }
export const mat = (color, roughness = 0.6, metalness = 0, more = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness, ...more })
// Colour comes from the shape. thin 0..1: how much light passes through (petal 0.6, leaf 0.35, paper 0.5); grain: surface relief
export function tinted(roughness = 0.6, { thin = 0, grain: g, relief, ...more } = {}) { const m = mat('#ffffff', roughness, 0, { vertexColors: true, side: THREE.DoubleSide, ...(g ? grain(g, 1, relief) : {}), ...more })
  if (thin) { m.userData.thin = thin; hook(m, 'thin') }
  return m }
// See-through glass without the extra drawing pass: clear in the middle, solid where it shines or turns away
export function lightGlass() { const m = mat('#eef5f4', 0.04, 0, { transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 2.2 }); m.userData.lightGlass = true; return hook(m, 'lightGlass') }
// Clear glass. Model the inner wall too. edge 0..1: how dark it gets where it turns away; 0.6 for a thick tumbler, 0.3 for thin glass
export const glass = ({ edge = 0.4, ...more } = {}) => { if (quality.glass === 'light') return lightGlass(); const m = mat('#ffffff', 0.02, 0, { transmission: 1, thickness: 0.5, ior: 1.5, side: THREE.DoubleSide, envMapIntensity: 1.6, attenuationColor: new THREE.Color('#d5e4e2'), attenuationDistance: 18, ...more }); m.userData.edge = edge; return m }
// Relief drawn in code as a normal map (survives the GLB export): petal, leaf, cloth, wood, glitter. repeat: copies per uv unit; slab() has uv in cm, so wood there wants about 0.04
const HEIGHT = { petal: (u, v) => 0.5 * Math.sin(u * 94 + 2.2 * Math.sin(v * 6.283)) * (0.4 + 0.6 * v) + 0.35 * Math.sin(u * 207 + 1.3), leaf: (u, v) => { const s = Math.abs(u - 0.5) * 2; return -2.4 * Math.exp(-((s / 0.05) ** 2)) - 1.1 * Math.max(0, Math.cos((v * 9 - s * 2.2) * 6.283)) ** 8 }, cloth: (u, v) => 0.8 * Math.sin(u * 201) * Math.sin(v * 201), wood: (u, v) => 0.5 * Math.sin(u * 44 + 2.6 * Math.sin(v * 6.283)) * Math.sin(u * 18.85) + 0.3 * Math.sin(u * 169 + 1.5 * Math.sin(v * 12.566)) * Math.sin(u * 31.4 + 2) }
const made = new Map()
export function grain(kind, repeat = 1, relief = 1) { const id = kind + repeat; if (!made.has(id)) { const N = 128, d = new Uint8Array(N * N * 4), r = random(3), h = HEIGHT[kind]
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let a, b; if (h) { const u = x / N, v = y / N, e = 1 / N; a = (h(u - e, v) - h(u + e, v)) * 0.45; b = (h(u, v - e) - h(u, v + e)) * 0.45 } else { a = r(-1.4, 1.4); b = r(-1.4, 1.4) } const L = 127.5 / Math.hypot(a, b, 1), i = (y * N + x) * 4; d[i] = 127.5 + a * L; d[i + 1] = 127.5 + b * L; d[i + 2] = 127.5 + L; d[i + 3] = 255 }
    const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; made.set(id, t) }
  return { normalMap: made.get(id), normalScale: new THREE.Vector2(relief, relief) } }
// Detail 1 = full; 0.5 = about a quarter of the triangles, for small screens, far away or slow computers. Set before building.
// level 0 near, 1 middle, 2 far: same recipe and same places, simpler shapes. glass 'light' skips the costly see-through pass, for scenes.
// thin: share of small loose pieces (petals, leaves, crumbs) that stay; the rest grow to fill the gaps. versions.mjs finds the value.
export const quality = { detail: 1, level: 0, glass: 'full', thin: 1 }
const fine = (n, least, low = least) => (quality.level ? Math.max(Math.min(n, low), Math.round(n * quality.detail * (quality.level === 1 ? 0.45 : 0.2))) : Math.max(Math.min(n, least), Math.round(n * quality.detail)))
export const keep = (i, every = 2) => quality.level < 2 || i % every === 0 // thins out leaves in the far version
// Contact shading: crowded places get darker, once, into the vertex colours. It is how open a spot is, not a lamp, so the object still suits any light.
// Pass the result of the near version to the other versions, so all of them are shaded alike.
export function settle(root, depth = 0.62, like) { root.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3()), cell = Math.max(size.x, size.y, size.z) / 88, dim = [size.x, size.y, size.z].map((v) => Math.ceil(v / cell) + 7), [X, Y, Z] = dim, at = (x, y, z) => x + X * (y + Y * z), p = new THREE.Vector3(), n = new THREE.Vector3(), list = []
  let f = new Float32Array(X * Y * Z); root.traverse((m) => { if (m.isMesh && m.geometry.attributes.color && !m.material.transmission && !m.material.transparent) list.push(m) })
  const put = (a) => { f[at(Math.round((a.x - box.min.x) / cell) + 3, Math.round((a.y - box.min.y) / cell) + 3, Math.round((a.z - box.min.z) / cell) + 3)] = 1 }
  if (!like) for (const m of list) { const q = m.geometry.attributes.position; for (let i = 0; i < q.count; i++) put(p.fromBufferAttribute(q, i).applyMatrix4(m.matrixWorld)) }
  // blur along each axis with a running sum; cells outside count as empty
  if (!like) for (let pass = 0; pass < 2; pass++) for (const [step, count, a, na, b, nb] of [[1, X, X, Y, X * Y, Z], [X, Y, 1, X, X * Y, Z], [X * Y, Z, 1, X, X, Y]]) { const g = new Float32Array(f.length); for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) { const o = i * a + j * b; let s = f[o] + f[o + step]; for (let c = 0; c < count; c++) { if (c + 2 < count) s += f[o + (c + 2) * step]; if (c > 2) s -= f[o + (c - 3) * step]; g[o + c * step] = s / 5 } } f = g }
  const look = (x, y, z) => { x = (x - box.min.x) / cell + 3; y = (y - box.min.y) / cell + 3; z = (z - box.min.z) / cell + 3; const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z); if (a < 0 || b < 0 || c < 0 || a > X - 2 || b > Y - 2 || c > Z - 2) return 0; x -= a; y -= b; z -= c; const i = at(a, b, c), l = X, h = X * Y; return ((f[i] * (1 - x) + f[i + 1] * x) * (1 - y) + (f[i + l] * (1 - x) + f[i + l + 1] * x) * y) * (1 - z) + ((f[i + h] * (1 - x) + f[i + h + 1] * x) * (1 - y) + (f[i + h + l] * (1 - x) + f[i + h + l + 1] * x) * y) * z }
  const read = (look, reach) => list.map((m) => { const q = m.geometry.attributes.position, w = m.geometry.attributes.normal, out = new Float32Array(q.count), both = m.material.side === THREE.DoubleSide; for (let i = 0; i < q.count; i++) { p.fromBufferAttribute(q, i).applyMatrix4(m.matrixWorld); n.fromBufferAttribute(w, i).transformDirection(m.matrixWorld).multiplyScalar(reach); const o = look(p.x + n.x, p.y + n.y, p.z + n.z); out[i] = both ? Math.min(o, look(p.x - n.x, p.y - n.y, p.z - n.z)) : o } return out })
  const field = like ?? { look, reach: cell * 2.4 }, vals = read(field.look, field.reach)
  if (!like) { const all = []; for (const v of vals) for (let i = 0; i < v.length; i += 7) all.push(v[i]); all.sort((a, b) => a - b); field.lo = all[Math.floor(all.length * 0.35)] ?? 0; field.hi = Math.max(all[Math.floor(all.length * 0.97)] ?? 1, field.lo + 0.14) }
  const { lo, hi } = field
  list.forEach((m, k) => { const c = m.geometry.attributes.color; m.material.vertexColors = true; for (let i = 0; i < c.count; i++) { const t = Math.min(1, Math.max(0, (vals[k][i] - lo) / (hi - lo))), s = 1 - depth * t * t * (3 - 2 * t); c.setXYZ(i, c.getX(i) * s, c.getY(i) * s, c.getZ(i) * s) } c.needsUpdate = true }); return field }
// The whole object: parts hidden inside others are shaded alone, or they would come out black when it is opened
export function shade({ root, parts, inner = [], look }) { const depth = look?.contact ?? 0.62; if (!depth) return; const homes = inner.map((n) => [parts[n], parts[n].parent]); for (const [g] of homes) g.removeFromParent(); settle(root, depth); for (const [g, home] of homes) { settle(g, depth * 0.6); home.add(g) } }

export function surface(nu, nv, point, color) { nu = fine(nu, 2, 1); nv = fine(nv, 3, 2); // point(u, v) -> [x, y, z], u and v 0..1
  const total = (nu + 1) * (nv + 1), pos = new Float32Array(total * 3), uv = new Float32Array(total * 2), col = new Float32Array(total * 3).fill(1), idx = new (total > 65535 ? Uint32Array : Uint16Array)(nu * nv * 6); let n = 0, m = 0
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, p = point(u, v), k = n * 3; pos[k] = p[0]; pos[k + 1] = p[1]; pos[k + 2] = p[2]; uv[n * 2] = u; uv[n * 2 + 1] = v; if (color) { const c = color(u, v); col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b } n++
    if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + nu + 1; idx[m] = a; idx[m + 1] = idx[m + 4] = a + 1; idx[m + 2] = idx[m + 3] = b; idx[m + 5] = b + 1; m += 6 } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals(); return g
}
const mix = (from, to) => { const a = new THREE.Color(from), b = new THREE.Color(to), c = new THREE.Color(); return (t) => c.copy(a).lerp(b, t) }
// wrap: radius it is rolled around (small = tight), curl: how far the tip bends outward (+z)
export function petal({ len = 3, wide = 2.6, wrap = 2, curl = 0.5, ruffle = 0.06, from = '#b5475f', to = '#e79aa9', seed = 1, fine: grid = [8, 10] } = {}) {
  const r = random(seed), p1 = r(0, 6), p2 = r(0, 6), tint = mix(from, to)
  return surface(...grid, (u, k) => { const v = 1 - (1 - k) ** 1.7, s = u * 2 - 1, // rows crowd toward the tip, which keeps its edge round
      w = (wide / 2) * (0.16 + 0.84 * Math.sin(Math.min(1, v * 1.25) * 1.571)) * (v > 0.7 ? Math.sqrt(Math.max(0.03, 1 - ((v - 0.7) / 0.303) ** 2)) : 1), a = (w * s) / wrap
    const edge = ruffle * len * v * v * Math.abs(s) * Math.sin(s * 2.6 + p1 + v * 2)
    return [wrap * Math.sin(a), len * (v - 0.1 * curl * v ** 3) + 0.04 * len * v * Math.sin(s * 3 + p2), wrap * (Math.cos(a) - 1) + curl * v ** 3 * (0.8 + 0.4 * s * s) + 0.12 * len * Math.sin(v * 3.14) + edge] }, (u, k) => tint(1 - (1 - k) ** 1.9))
}
export function leaf({ len = 6, wide = 2.8, fold = 0.35, droop = 1.2, from = '#2f4a26', to = '#5d7d43' } = {}) {
  const tint = mix(from, to)
  return surface(6, 14, (u, v) => { const s = u * 2 - 1, w = (wide / 2) * Math.sin(Math.PI * v ** 0.75) ** 0.85 * (1 + 0.025 * Math.sin(v * 50)); return [w * s, len * v, Math.abs(s) * w * fold - droop * -(v ** 2) + 0.05 * Math.sin(v * 22) * Math.abs(s)] }, (u, v) => tint(0.25 + 0.6 * Math.abs(u * 2 - 1) * (0.6 + 0.4 * Math.sin(v * 22) ** 2)))
}
const white = (g) => { if (!g.attributes.color) g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); return g }
export const paint = (g, color) => { const c = new THREE.Color(color), a = white(g).attributes.color; for (let i = 0; i < a.count; i++) a.setXYZ(i, c.r, c.g, c.b); return g } // one colour, for shapes joined under a tinted() material
export function tube(points, r0, r1 = r0, sides = 8) { sides = fine(sides, 4, 3); const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), n = Math.max(quality.level ? 2 : 4, fine(points.length * 5, 4, 2)), g = new THREE.TubeGeometry(curve, n, 1, sides), p = g.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3()
  for (let i = 0; i <= n; i++) { curve.getPointAt(i / n, c); const r = r0 + ((r1 - r0) * i) / n; for (let k = 0; k <= sides; k++) { const at = i * (sides + 1) + k; v.fromBufferAttribute(p, at).sub(c).multiplyScalar(r).add(c); p.setXYZ(at, v.x, v.y, v.z) } } return white(g) }
export const turned = (profile, sides = 96) => white(new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), quality.level ? fine(sides, 12, 10) : Math.max(Math.min(sides, 16), Math.round(sides * quality.detail))))
export function slab(outline, depth, bevel = 0.05, holes = []) { const v = (a) => a.map(([x, y]) => new THREE.Vector2(x, y)), s = new THREE.Shape(v(outline)); s.holes = holes.map((h) => new THREE.Path(v(h)))
  return white(new THREE.ExtrudeGeometry(s, { depth: quality.level ? depth : depth - bevel * 2, bevelEnabled: bevel > 0 && !quality.level, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: quality.level ? 6 : 32 }).translate(0, 0, quality.level ? 0 : bevel)) }
const balls = new Map() // flowers use thousands of tiny ones: make each kind once, then copy
export const ball = (r, w = 12, h = 8) => { const a = fine(w, 4, 5), b = fine(h, 3, 3), id = `${r},${a},${b}`; if (!balls.has(id)) balls.set(id, white(new THREE.SphereGeometry(r, a, b))); return balls.get(id).clone() }
const O = new THREE.Object3D()
export const matrix = ({ move = [0, 0, 0], turn = [0, 0, 0], size = 1 } = {}) => { O.position.set(...move); O.rotation.set(...turn, 'YXZ'); O.scale.set(...(Array.isArray(size) ? size : [size, size, size])); O.updateMatrix(); return O.matrix.clone() }
export const placed = (geo, how) => geo.clone().applyMatrix4(how?.isMatrix4 ? how : matrix(how))
const extent = (g) => { g.computeBoundingBox(); return g.boundingBox.min.distanceTo(g.boundingBox.max) }
// Only lists of light-through pieces (24 or more) or very many pieces (150 or more) count as loose, so boards, legs and rails stay. Large pieces stay too. For panes, slats or beads that must all stay: add(part, pieces, material, { whole: true })
function sparse(list, material, whole) { if (whole || quality.thin >= 1 || list.length < (material.userData.thin ? 24 : 150)) return list; const size = list.map(extent), limit = 3 * [...size].sort((a, b) => a - b)[size.length >> 1], grow = Math.min(1.7, Math.sqrt(1 / quality.thin)), c = new THREE.Vector3()
  return list.filter((g, i) => { if (size[i] > limit) return true; if ((i * 0.61803399) % 1 >= quality.thin) return false; g.boundingBox.getCenter(c); g.translate(-c.x, -c.y, -c.z).scale(grow, grow, grow).translate(c.x, c.y, c.z); return true }) }
export function add(part, geos, material, { whole = false, exact = false } = {}) { const list = sparse([geos].flat(), material, whole), flat = list.some((g) => !g.index) ? list.map((g) => (g.index ? g.toNonIndexed() : g)) : list, m = new THREE.Mesh(flat.length > 1 ? mergeGeometries(flat) : flat[0], material); m.castShadow = m.receiveShadow = true; if (exact) m.userData.exact = true; part.add(m); return m } // exact: baking leaves every triangle of this one
export function label(text, w, h, { font = '600 $px Georgia, serif', color = '#222' } = {}) { const k = 40, c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d'); g.font = font.replace('$', Math.round(c.height * 0.8)); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(text, c.width / 2, c.height / 2, c.width)
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 })) }

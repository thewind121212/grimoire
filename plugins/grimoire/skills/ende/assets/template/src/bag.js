// Loose triangles collected under one moving frame T; each bag becomes one mesh. cm, y up, colours linear [r, g, b]
import * as THREE from 'three'
export const T = { m: new THREE.Matrix4() }, V = (...a) => new THREE.Vector3(...a)
export function at(x, y, z, turn, fn) { const old = T.m.clone(); T.m.multiply(new THREE.Matrix4().makeRotationY(turn).setPosition(x, y, z)); fn(); T.m.copy(old) }
export class Bag {
  constructor() { this.p = []; this.f = []; this.c = []; this.n = 0 }
  v(x, y, z, k) { const q = V(x, y, z).applyMatrix4(T.m); this.p.push(q.x, q.y, q.z); this.c.push(k[0], k[1], k[2]); return this.n++ }
  quad(a, b, c, d) { this.f.push(a, b, c, a, c, d) }
  tri(a, b, c) { this.f.push(a, b, c) }
  // grid of points: fn(u, v) -> [x, y, z, colour]
  grid(nu, nv, fn) { const o = this.n; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [x, y, z, k] = fn(i / nu, j / nv, i, j); this.v(x, y, z, k) } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i; this.quad(a, a + 1, a + nu + 2, a + nu + 1) } }
  box(x0, x1, y0, y1, z0, z1, k) { const P = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]; for (const f of [[1, 0, 3, 2], [4, 5, 6, 7], [0, 4, 7, 3], [5, 1, 2, 6], [3, 7, 6, 2], [0, 1, 5, 4]]) { const o = f.map((i) => this.v(...P[i], k)); this.quad(...o) } }
  // beam from p to q, r thick, s sides
  beam(p, q, r, k, s = 4, r1 = r) { const a = V(...p), b = V(...q), d = b.clone().sub(a).normalize(), e = (Math.abs(d.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0)).cross(d).normalize(), g = V().crossVectors(d, e), o = this.n; for (const [w, rr] of [[a, r], [b, r1]]) for (let i = 0; i < s; i++) { const t = ((i + 0.5) / s) * 6.28319, c = Math.cos(t) * rr, n = Math.sin(t) * rr; this.v(w.x + e.x * c + g.x * n, w.y + e.y * c + g.y * n, w.z + e.z * c + g.z * n, k) } for (let i = 0; i < s; i++) { const j = (i + 1) % s; this.quad(o + i, o + j, o + s + j, o + s + i) } }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(this.n * 2), 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.f); g.computeVertexNormals(); return g }
}
export const times = (k, s) => [k[0] * s, k[1] * s, k[2] * s], lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

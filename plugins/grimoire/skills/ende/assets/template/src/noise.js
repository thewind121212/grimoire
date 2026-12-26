// smooth random numbers in 2 or 3 directions, the same on every run
const h = (x, y, z) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295 }, s = (t) => t * t * (3 - 2 * t), l = (a, b, t) => a + (b - a) * t
export const noise = (x, y, z = 0) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), a = s(x - i), b = s(y - j), c = s(z - k); return l(l(l(h(i, j, k), h(i + 1, j, k), a), l(h(i, j + 1, k), h(i + 1, j + 1, k), a), b), l(l(h(i, j, k + 1), h(i + 1, j, k + 1), a), l(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), a), b), c) - 0.5 }
export const fbm = (x, y, z = 0, n = 4) => { let r = 0, a = 1; for (let i = 0; i < n; i++) { r += a * noise(x, y, z + i * 17); x *= 2.03; y *= 2.03; z *= 2.03; a *= 0.5 } return r }
export const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

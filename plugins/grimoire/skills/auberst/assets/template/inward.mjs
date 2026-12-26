// node inward.mjs <object.bin> ... [--fix [--all]]: finds closed pieces whose surface looks inward (the volume they enclose is below zero). In a scene the stored light leaves them dark: a sink, a toilet and four sacks once stood black in a bright room.
// --fix turns them round in the file; its size stays the same. A lining that really is seen from inside (a fridge, a drawer): createObject() returns linings: { 'part': 'why' }, and it is left alone.
// Pieces with a small hole are only named: look at them, and if they are dark, --all turns those round too. Pieces with an open rim can't be judged like this.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
export function inward(raw, fix = false, every = false) {
  const buf = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length), n = new DataView(buf).getUint32(0, true), d = JSON.parse(Buffer.from(buf, 4, n).toString()), view = (T, [at, len]) => new T(buf, 4 + n + at, len / T.BYTES_PER_ELEMENT), found = [], unsure = [], linings = new Set(d.linings ?? [])
  for (const m of d.meshes) { if (linings.has(m.where)) continue
    const q = view(Uint16Array, m.position), W = m.count > 65535 ? Uint32Array : Uint16Array, I = view(W, m.index), F = m.few ? view(W, m.few) : null, N = view(Int8Array, m.normal), P = (i) => [0, 1, 2].map((k) => m.lo[k] + (q[i * 3 + k] * m.span[k]) / 65535)
    // points on one place are one point; what hangs together is one piece
    const same = new Int32Array(m.count), first = new Map(), up = Int32Array.from({ length: m.count }, (_, i) => i), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }
    for (let i = 0; i < m.count; i++) { const k = q[i * 3] * 4294967296 + q[i * 3 + 1] * 65536 + q[i * 3 + 2], f = first.get(k); if (f === undefined) { first.set(k, i); same[i] = i } else { same[i] = f; up[root(i)] = root(f) } }
    for (let t = 0; t < I.length; t += 3) { up[root(I[t])] = root(I[t + 1]); up[root(I[t + 2])] = root(I[t + 1]) }
    const pieces = new Map()
    for (let t = 0; t < I.length; t += 3) { const id = [I[t], I[t + 1], I[t + 2]], r = root(id[0]), c = pieces.get(r) ?? pieces.set(r, { volume: 0, area: 0, agree: 0, edges: new Map(), lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] }).get(r), [a, b, e] = id.map(P)
      for (const p of [a, b, e]) for (let k = 0; k < 3; k++) { c.lo[k] = Math.min(c.lo[k], p[k]); c.hi[k] = Math.max(c.hi[k], p[k]) }
      const u = b.map((v, k) => v - a[k]), w = e.map((v, k) => v - a[k]), X = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], area = Math.hypot(...X) / 2
      c.from ??= a; c.volume += (X[0] * (a[0] - c.from[0]) + X[1] * (a[1] - c.from[1]) + X[2] * (a[2] - c.from[2])) / 6; /* counted from a point of its own, so that a small hole hardly matters */ c.area += area; if (X[0] * N[id[0] * 4] + X[1] * N[id[0] * 4 + 1] + X[2] * N[id[0] * 4 + 2] > 0) c.agree += area
      for (let k = 0; k < 3; k++) { const x = same[id[k]], y = same[id[(k + 1) % 3]]; if (x !== y) { const s = x < y ? x * 4294967296 + y : y * 4294967296 + x; c.edges.set(s, (c.edges.get(s) ?? 0) + 1) } } }
    const bad = new Set(); let area = 0, all = 0, doubt = 0
    for (const [r, c] of pieces) { all += c.area; const box = c.hi.reduce((s, v, k) => s * Math.max(0.01, v - c.lo[k]), 1); if (c.volume > -0.02 * box || c.agree < c.area * 0.6) continue; let open = 0; for (const v of c.edges.values()) if (v === 1) open++; if (!open || (every && open / c.edges.size < 0.02)) { bad.add(r); area += c.area } else if (open / c.edges.size < 0.02) doubt += c.area }
    if (area / all > 0.02) found.push({ part: m.where, pieces: bad.size, share: area / all, area }); if (doubt / all > 0.1) unsure.push({ part: m.where, share: doubt / all })
    if (fix && bad.size) { for (const L of [I, F]) if (L) for (let t = 0; t < L.length; t += 3) if (bad.has(root(L[t]))) { const s = L[t + 1]; L[t + 1] = L[t + 2]; L[t + 2] = s } for (let i = 0; i < m.count; i++) if (bad.has(root(i))) for (let k = 0; k < 3; k++) N[i * 4 + k] = -N[i * 4 + k] } }
  return { found, unsure, file: Buffer.from(buf) } }
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) { const fix = process.argv.includes('--fix'), every = process.argv.includes('--all'); let bad = 0
  for (const f of process.argv.slice(2).filter((a) => !a.startsWith('--'))) { const r = inward(readFileSync(f), fix, every); for (const x of r.found) { bad++; console.log(`${f}  ${x.part}: ${x.pieces} pieces look inward, ${Math.round(x.share * 100)} % of it${fix ? ', turned round' : ''}`) } for (const x of r.unsure) console.log(`${f}  ${x.part}: nearly closed and perhaps inside out, look whether it is dark`); if (fix && r.found.length) writeFileSync(f, r.file) }
  process.exit(bad && !fix ? 1 : 0) }

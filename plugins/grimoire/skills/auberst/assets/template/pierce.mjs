// Which parts come out on the other side of what they go through? A leg set into its seat ends inside it: a joint. A knife that goes in above the plate and comes out below it: a fault.
// pierced(lists, found): lists as readBaked gives them, found as clashes() gives them -> [{ key, n, at }], only between parts of different names. Used by inner.mjs for old objects, whose joints nobody ever named
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], K = [0, 1, 2]
const finder = (n) => { const up = new Int32Array(n).map((_, i) => i), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }; return { root, join: (a, b) => { up[root(a)] = root(b) } } }

// the loose pieces, numbered exactly as clashes() numbers them: { part, P, tris: [corner numbers] }
function split(lists) { const out = []
  for (const { part, points: P, index: I } of lists) { const n = P.length / 3, same = new Map(), to = new Int32Array(n), f = finder(n), ids = new Map()
    for (let i = 0; i < n; i++) { const k = K.map((j) => Math.round(P[i * 3 + j] * 2e3)).join(); if (!same.has(k)) same.set(k, i); to[i] = same.get(k) }
    for (let t = 0; t < I.length; t += 3) { f.join(to[I[t]], to[I[t + 1]]); f.join(to[I[t + 1]], to[I[t + 2]]) }
    for (let t = 0; t < I.length; t += 3) { const v = [to[I[t]], to[I[t + 1]], to[I[t + 2]]]; if (v[0] === v[1] || v[1] === v[2] || v[0] === v[2]) continue; const r = f.root(v[0]); if (!ids.has(r)) { ids.set(r, out.length); out.push({ part, P, tris: [] }) } out[ids.get(r)].tris.push(...v) } }
  return out }

// a piece made ready to be asked: where does a line cross it, is a point inside, how near is it
function solid(piece) { if (piece.ask) return piece.ask; const { P, tris } = piece, at = (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], N = tris.length / 3, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], sides = new Map()
  for (let t = 0; t < N; t++) for (let e = 0; e < 3; e++) { const a = tris[t * 3 + e], b = tris[t * 3 + ((e + 1) % 3)], k = a < b ? a + ' ' + b : b + ' ' + a, p = at(a); sides.set(k, (sides.get(k) ?? 0) + 1); for (const j of K) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j] } }
  let open = 0; for (const n of sides.values()) if (n % 2) open++
  const g = Math.max(1e-3, Math.max(...K.map((j) => hi[j] - lo[j])) / Math.min(64, Math.max(4, Math.sqrt(N)))), cell = (v, j) => Math.floor((v - lo[j]) / g), dim = K.map((j) => cell(hi[j], j) + 1), grid = new Map()
  const each = (a, b, f) => { for (let x = Math.max(0, cell(a[0], 0)); x <= Math.min(dim[0] - 1, cell(b[0], 0)); x++) for (let y = Math.max(0, cell(a[1], 1)); y <= Math.min(dim[1] - 1, cell(b[1], 1)); y++) for (let z = Math.max(0, cell(a[2], 2)); z <= Math.min(dim[2] - 1, cell(b[2], 2)); z++) for (const t of grid.get((x * dim[1] + y) * dim[2] + z) ?? []) if (f(t) === true) return true; return false }
  const T = Array.from({ length: N }, (_, t) => [at(tris[t * 3]), at(tris[t * 3 + 1]), at(tris[t * 3 + 2])]); T.forEach((q, t) => { const a = K.map((j) => cell(Math.min(q[0][j], q[1][j], q[2][j]), j)), b = K.map((j) => cell(Math.max(q[0][j], q[1][j], q[2][j]), j)); for (let x = a[0]; x <= b[0]; x++) for (let y = a[1]; y <= b[1]; y++) for (let z = a[2]; z <= b[2]; z++) { const k = (x * dim[1] + y) * dim[2] + z; grid.has(k) ? grid.get(k).push(t) : grid.set(k, [t]) } })
  // where along A -> A + d does triangle t lie? null: nowhere
  const hit = (t, A, d) => { const [q, q1, q2] = T[t], f = sub(q1, q), h = sub(q2, q), p = cross(d, h), det = dot(f, p); if (Math.abs(det) < 1e-14) return null; const s = sub(A, q), x = dot(s, p) / det; if (x < 0 || x > 1) return null; const r = cross(s, f), y = dot(d, r) / det; if (y < 0 || x + y > 1) return null; return dot(h, r) / det }
  const face = (t) => { const v = cross(sub(T[t][1], T[t][0]), sub(T[t][2], T[t][0])), l = Math.hypot(...v) || 1; return v.map((c) => c / l) }
  const hits = (A, B) => { const d = sub(B, A), out = [], seen = new Set(); each(K.map((j) => Math.min(A[j], B[j])), K.map((j) => Math.max(A[j], B[j])), (t) => { if (seen.has(t)) return; seen.add(t); const m = hit(t, A, d); if (m != null && m >= 0 && m <= 1) out.push([m, face(t)]) }); return out.sort((p, q) => p[0] - q[0]) }
  // three lines in crooked directions. All three say the same: so it is. If not, there is a hole or an edge in the way, and the slow way decides
  const inside = (A) => { if (K.some((j) => A[j] < lo[j] || A[j] > hi[j])) return false; let yes = 0; for (const j of K) { const d = [0.0137, 0.0219, 0.0173]; d[j] = 1; const far = (hi[j] - A[j]) / d[j] + g, B = K.map((k) => A[k] + d[k] * far), seen = new Set(); let n = 0; each(K.map((k) => Math.min(A[k], B[k])), K.map((k) => Math.max(A[k], B[k])), (t) => { if (seen.has(t)) return; seen.add(t); const m = hit(t, A, d); if (m != null && m > 0) n++ }); yes += n % 2 } return yes === 3 || (yes > 0 && within(A)) }
  // with a hole in it (the unseen bottom of a base is left out): how much of the view all round is wall? More than half: inside. A sheet of paper never gets there
  const within = (A) => { if (K.some((j) => A[j] < lo[j] || A[j] > hi[j])) return false; let w = 0; for (const [q, q1, q2] of T) { const a = sub(q, A), b = sub(q1, A), c = sub(q2, A), la = Math.hypot(...a), lb = Math.hypot(...b), lc = Math.hypot(...c); w += 2 * Math.atan2(dot(a, cross(b, c)), la * lb * lc + dot(a, b) * lc + dot(b, c) * la + dot(c, a) * lb) } return Math.abs(w) > 2 * Math.PI }
  const near = (A, r) => each(A.map((v) => v - r), A.map((v) => v + r), (t) => gap(A, T[t]) < r)
  return (piece.ask = { hits, sheet: open > sides.size * 0.05, inside, near }) }
// distance from a point to a triangle
function gap(p, [a, b, c]) { const ab = sub(b, a), ac = sub(c, a), n = cross(ab, ac), nn = dot(n, n), ap = sub(p, a); if (nn > 1e-18) { const v = dot(cross(ap, ac), n) / nn, w = dot(cross(ab, ap), n) / nn; if (v >= 0 && w >= 0 && v + w <= 1) return Math.abs(dot(ap, n)) / Math.sqrt(nn) }
  let best = 1e9; for (const [s, e] of [[a, b], [b, c], [c, a]]) { const d = sub(e, s), l = dot(d, d), m = l ? Math.min(1, Math.max(0, dot(sub(p, s), d) / l)) : 0; best = Math.min(best, Math.hypot(...K.map((k) => s[k] + d[k] * m - p[k]))) } return best }

// does a go into the wall of b on one side and come out of the opposite one? Every edge of a that meets the surface of b steeply is a door, facing where the surface faces. Through: two doors that lead into the same inside bit of a, face against each other, and who stays on a and outside b has a long way round from one to the other (or none), much longer than straight through the wall.
// So a leg in its seat is a joint: all its doors are on one side. Two cushions pressed together are none either: round the corner is near. And a crack in b, or sauce that also runs round the rim, hides nothing: the way there is long
const STEEP = 0.4, CLEAR = 1 / 3, ROUND = 4
function through(a, b, limit) { const B = solid(b), margin = limit * CLEAR, { P, tris } = a, no = new Map(), ids = []; for (const i of tris) if (!no.has(i)) { no.set(i, ids.length); ids.push(i) } const n = ids.length, pt = ids.map((i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]), next = Array.from({ length: n }, () => []), cut = [], seen = new Set(), long = (v, w) => Math.hypot(pt[v][0] - pt[w][0], pt[v][1] - pt[w][1], pt[v][2] - pt[w][2])
  for (let t = 0; t < tris.length; t += 3) for (let e = 0; e < 3; e++) { const x = no.get(tris[t + e]), y = no.get(tris[t + ((e + 1) % 3)]), k = x < y ? x * n + y : y * n + x; if (seen.has(k)) continue; seen.add(k); const h = B.hits(pt[x], pt[y]); if (h.length) cut.push([x, y, h]); else { next[x].push(y); next[y].push(x) } }
  if (!cut.length) return false; const known = new Int8Array(n), isIn = (v) => (known[v] ||= B.inside(pt[v]) ? 1 : 2) === 1, bit = new Int32Array(n); let bits = 0
  const bitOf = (v) => { if (!bit[v]) { bit[v] = ++bits; for (const q = [v]; q.length;) for (const w of next[q.pop()]) if (!bit[w] && isIn(w)) { bit[w] = bits; q.push(w) } } return bit[v] }
  // from v along a, outside b, no further than far: { seen: point -> way, clear: does it get off the surface of b }
  const walk = (v, far) => { const way = new Map([[v, 0]]), todo = [[0, v]]; let clear = false; while (todo.length) { let m = 0; for (let i = 1; i < todo.length; i++) if (todo[i][0] < todo[m][0]) m = i; const [d, x] = todo[m]; todo[m] = todo[todo.length - 1]; todo.pop(); if (d > way.get(x)) continue; clear ||= !B.near(pt[x], margin); for (const w of next[x]) { const l = d + long(x, w); if (l <= far && l < (way.get(w) ?? Infinity) && !isIn(w)) { way.set(w, l); todo.push([l, w]) } } } return { way, clear } }
  // p, q: where the wall is met; v, w: the points of a outside it
  const round = (p, q, v, w) => { const far = ROUND * Math.max(limit, Math.hypot(...sub(p, q))) + Math.hypot(...sub(pt[v], p)) + Math.hypot(...sub(pt[w], q)), one = walk(v, far); return !one.way.has(w) && one.clear && walk(w, far).clear }
  const doors = new Map()
  for (const [x, y, h] of cut) { const d = sub(pt[y], pt[x]), l = Math.hypot(...d) || 1, lean = h.map(([, m]) => dot(d, m) / l), on = (m) => K.map((k) => pt[x][k] + d[k] * m)
    if (!isIn(x) && !isIn(y)) { if (h.length === 1 && B.sheet && Math.abs(lean[0]) > STEEP && round(on(h[0][0]), on(h[0][0]), x, y)) return true // a sheet has no inside
      for (let i = 1; i < h.length; i++) if (lean[i - 1] < -STEEP && lean[i] > STEEP && round(on(h[0][0]), on(h[h.length - 1][0]), x, y)) return true }
    for (const [inner, outer, i, way] of [[x, y, h.length - 1, 1], [y, x, 0, -1]]) if (isIn(inner) && !isIn(outer) && lean[i] * way > STEEP) { const r = bitOf(inner); (doors.get(r) ?? doors.set(r, []).get(r)).push([h[i][1], on(h[i][0]), outer]) } }
  for (const D of doors.values()) { const step = Math.ceil(D.length / 60); for (let i = 0; i < D.length; i += step) { let best = Infinity, to; for (const E of D) if (dot(D[i][0], E[0]) < -0.5) { const m = Math.hypot(...sub(D[i][1], E[1])); if (m < best) { best = m; to = E } } if (to && round(D[i][1], to[1], D[i][2], to[2])) return true } }
  return false }

export function pierced(lists, found, limit) { const out = []; let pieces
  for (const f of found) { const names = f.key.split(' + '); if (names.length < 2 || names[0] === names[1]) continue; pieces ??= split(lists); if (pieces.length !== f.pieces) throw Error('the pieces are counted differently here and in clash.mjs'); let n = 0
    for (const k of f.pairs) { const a = pieces[Math.floor(k / f.pieces)], b = pieces[k % f.pieces]; if (through(a, b, limit) || through(b, a, limit)) n++ } if (n) out.push({ key: f.key, n, at: f.at }) }
  return out }

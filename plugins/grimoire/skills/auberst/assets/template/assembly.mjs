// node assembly.mjs [baked]   Is it put together like the real thing? clash.mjs finds what goes through; this finds what should hold together and does not.
// 1. Every piece must be held: it touches, or is joined to, something that is held, down to the ground. How near counts as touching goes by the smaller piece: 0.06 cm for a ring, 0.3 cm for a blanket.
// 2. Every pair in joins (one set into the other) must really touch.
// 3. Joints that need play are named by createObject(), each kind with its own conditions, in cm and degrees:
//    joints: { 'ring + lug': { kind: 'linked', gap: [0, 0.1], at: [{ p: [x, y, z], axis: [x, y, z] }], back: [{ p, axis }], why: 'the ring runs through the eye of the lug' } }
//    rests    a lies on b                       touching, nothing else
//    through  a passes through a hole of b      at: middle of each hole and the way through it; gap at most
//    linked   both pass through each other      as through, and back: the hole of a that b passes. Cannot come apart: ring and lug, folded strap and ring
//    turns    a turns in b, or on it            as through, a gap at least and at most, and range: [from, to] degrees round the first axis, free all the way
//    slides   a slides in b                     a gap at least and at most, and travel: [x, y, z], free all the way
// 4. The plan in parts.md, written from the photos before building, is what was built: held: strap > ring > lug > body > ground. A planned part that is missing, a link that is not there and a part nobody planned are faults.
// What is held by nothing on purpose (steam, a flame): loose: { steam: 'why' }. Runs in npm test, after baking and in the gate.
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { agreed, isFar, load, readBaked } from './clash.mjs'

const KINDS = ['rests', 'through', 'linked', 'turns', 'slides'], HOLE = ['through', 'linked', 'turns'], TIGHT = ['turns', 'slides'], MOST = 0.5, RAYS = 72
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l) }, isPoint = (p) => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite), said = (s) => String(s ?? '').trim().length >= 12
const cm = (v) => v.toFixed(2), clamp = (v) => Math.min(1, Math.max(0, v)), touch = (size) => Math.min(0.3, Math.max(0.06, size / 300))

// ---- distance between two triangles, squared
function edges2(p, u, q, v) { const w = sub(p, q), a = dot(u, u), e = dot(v, v), f = dot(v, w); let s = 0, t = 0
  if (a > 1e-18 || e > 1e-18) { if (a <= 1e-18) t = clamp(f / e); else { const c = dot(u, w); if (e <= 1e-18) s = clamp(-c / a); else { const b = dot(u, v), d = a * e - b * b; s = d > 1e-18 ? clamp((b * f - c * e) / d) : 0; t = (b * s + f) / e; if (t < 0) { t = 0; s = clamp(-c / a) } else if (t > 1) { t = 1; s = clamp((b - c) / a) } } } }
  const x = w[0] + u[0] * s - v[0] * t, y = w[1] + u[1] * s - v[1] * t, z = w[2] + u[2] * s - v[2] * t; return x * x + y * y + z * z }
function face2(p, [a, b, c], n, nn) { if (nn < 1e-24) return Infinity; const w = sub(p, a), h = dot(w, n), q = [p[0] - (n[0] * h) / nn, p[1] - (n[1] * h) / nn, p[2] - (n[2] * h) / nn]; for (const [i, j] of [[a, b], [b, c], [c, a]]) if (dot(cross(sub(j, i), sub(q, i)), n) < 0) return Infinity; return (h * h) / nn } // only where the foot falls inside
function pierces(p, q, [a, b, c], n) { const h = dot(sub(p, a), n), k = dot(sub(q, a), n); if (h * k > 0 || h === k) return false; const t = h / (h - k), x = p.map((v, i) => v + (q[i] - v) * t); return [[a, b], [b, c], [c, a]].every(([i, j]) => dot(cross(sub(j, i), sub(x, i)), n) >= 0) }
// an edge of one goes at least deep cm in on one side and out on the other: lying against each other is not that
function cuts(A, B, deep) { for (const [P, Q] of [[A, B], [B, A]]) { const n = cross(sub(Q[1], Q[0]), sub(Q[2], Q[0])), l = Math.hypot(...n); if (l < 1e-12) continue; for (let i = 0; i < 3; i++) { const p = P[i], q = P[(i + 1) % 3]; if (Math.min(Math.abs(dot(sub(p, Q[0]), n)), Math.abs(dot(sub(q, Q[0]), n))) > deep * l && pierces(p, q, Q, n)) return true } } return false }
const corners = (T, t) => [0, 3, 6].map((k) => [T[t * 9 + k], T[t * 9 + k + 1], T[t * 9 + k + 2]])
export function apart2(A, B) { const nA = cross(sub(A[1], A[0]), sub(A[2], A[0])), nB = cross(sub(B[1], B[0]), sub(B[2], B[0])), a2 = dot(nA, nA), b2 = dot(nB, nB); let d = Infinity
  for (let i = 0; i < 3; i++) if ((b2 > 1e-24 && pierces(A[i], A[(i + 1) % 3], B, nB)) || (a2 > 1e-24 && pierces(B[i], B[(i + 1) % 3], A, nA))) return 0
  for (let i = 0; i < 3; i++) { d = Math.min(d, face2(A[i], B, nB, b2), face2(B[i], A, nA, a2)); for (let j = 0; j < 3; j++) d = Math.min(d, edges2(A[i], sub(A[(i + 1) % 3], A[i]), B[j], sub(B[(j + 1) % 3], B[j]))) } return d }

// ---- a tree of boxes over some triangles, to find near ones quickly
function tree(T, ids) { const n = ids.length, order = Int32Array.from(ids), lo = [], hi = [], kid = [], span = []
  const mid = (t, k) => T[t * 9 + k] + T[t * 9 + 3 + k] + T[t * 9 + 6 + k]
  const make = (from, to) => { const me = kid.length, l = [Infinity, Infinity, Infinity], h = [-Infinity, -Infinity, -Infinity]; kid.push(0); span.push([from, to]); for (let i = from; i < to; i++) for (let c = 0; c < 9; c++) { const v = T[order[i] * 9 + c], k = c % 3; if (v < l[k]) l[k] = v; if (v > h[k]) h[k] = v } lo.push(l); hi.push(h)
    if (to - from > 6) { const s = sub(h, l), k = s.indexOf(Math.max(...s)); order.subarray(from, to).sort((a, b) => mid(a, k) - mid(b, k)); const m = (from + to) >> 1; make(from, m); kid[me] = kid.length; make(m, to) } return me }
  if (n) make(0, n)
  // visits triangles whose box is nearer than reach() to the box l, h
  const visit = (l, h, reach, see) => { if (!n) return; const stack = [0]; while (stack.length) { const i = stack.pop(), a = lo[i], b = hi[i]; let d = 0; for (let k = 0; k < 3; k++) { const g = Math.max(0, a[k] - h[k], l[k] - b[k]); d += g * g } if (d > reach()) continue; if (kid[i]) stack.push(kid[i], i + 1); else for (let j = span[i][0]; j < span[i][1]; j++) see(order[j]) } }
  return { visit } }
const boxOf = (P) => { const l = [Infinity, Infinity, Infinity], h = [-Infinity, -Infinity, -Infinity]; for (const p of P) for (let k = 0; k < 3; k++) { if (p[k] < l[k]) l[k] = p[k]; if (p[k] > h[k]) h[k] = p[k] } return [l, h] }
function nearest(T, ids, other, most = Infinity) { let best = most * most; for (const t of ids) { const A = corners(T, t), [l, h] = boxOf(A); other.visit(l, h, () => best, (o) => { const d = apart2(A, corners(T, o)); if (d < best) best = d }); if (!best) break } return Math.sqrt(best) }

function into(T, ids, other, deep, move = (q) => q) { let at = null; for (const t of ids) { const A = corners(T, t).map(move), [l, h] = boxOf(A); other.visit(l, h, () => (at ? -1 : 0), (o) => { if (!at && cuts(A, corners(T, o), deep)) at = A[0] }); if (at) return at } return null }

// ---- triangles and the pieces they form
function shape(lists) { const T = [], part = [], piece = [], info = []
  for (const { part: name, points: P, index: I } of lists) { const n = P.length / 3, same = new Map(), up = Int32Array.from({ length: n }, (_, i) => i), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }, ids = new Map()
    for (let i = 0; i < n; i++) { const k = `${Math.round(P[i * 3] * 2e3)},${Math.round(P[i * 3 + 1] * 2e3)},${Math.round(P[i * 3 + 2] * 2e3)}`, s = same.get(k); if (s === undefined) same.set(k, i); else up[root(i)] = root(s) }
    for (let t = 0; t < I.length; t += 3) { up[root(I[t])] = root(I[t + 1]); up[root(I[t + 1])] = root(I[t + 2]) }
    for (let t = 0; t < I.length; t += 3) { const r = root(I[t]); let id = ids.get(r); if (id === undefined) { ids.set(r, (id = info.length)); info.push({ part: name, tris: [], lo: [Infinity, Infinity, Infinity], hi: [-Infinity, -Infinity, -Infinity] }) } const s = info[id]; s.tris.push(part.length); part.push(name); piece.push(id)
      for (let e = 0; e < 3; e++) for (let k = 0; k < 3; k++) { const v = P[I[t + e] * 3 + k]; T.push(v); if (v < s.lo[k]) s.lo[k] = v; if (v > s.hi[k]) s.hi[k] = v } } }
  for (const s of info) s.size = Math.max(...sub(s.hi, s.lo)); return { T: Float64Array.from(T), part, piece, info } }

// ---- does a pass through the hole of b at p, along axis? '' or what is wrong
// baking may leave a seam open by a hair just where p lies: then a plane 0.004 cm beside it tells
function passes(S, a, b, { p, axis }, bTris, locked) { const n = unit(axis); let first; for (const d of [0, 0.004, -0.004]) { const r = section(S, a, b, { p: p.map((v, k) => v + n[k] * d), axis }, bTris, locked); if (!r.why) return r; first ??= r } return first }
function section({ T, info }, a, b, { p, axis }, bTris, locked) { const n = unit(axis), u = unit(cross(n, Math.abs(n[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0])), v = cross(n, u)
  const cut = (tris) => { const out = []; for (const t of tris) { const C = corners(T, t).map((q) => sub(q, p)), h = C.map((q) => dot(q, n)), x = []; for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; if ((h[i] < 0) !== (h[j] < 0)) { const s = h[i] / (h[i] - h[j]), q = C[i].map((w, k) => w + (C[j][k] - w) * s); x.push([dot(q, u), dot(q, v)]) } } if (x.length === 2) out.push(x) } return out }
  const wall = cut(bTris), hit = (dx, dy) => { let best = Infinity; for (const [[ax, ay], [bx, by]] of wall) { const ex = bx - ax, ey = by - ay, d = dx * ey - dy * ex; if (Math.abs(d) < 1e-15) continue; const s = (ax * ey - ay * ex) / d, w = (ax * dy - ay * dx) / d; if (s > 1e-9 && w >= -1e-6 && w <= 1 + 1e-6 && s < best) best = s } return best }
  const rays = Array.from({ length: RAYS }, (_, i) => hit(Math.cos((i * 2 * Math.PI) / RAYS), Math.sin((i * 2 * Math.PI) / RAYS))), open = rays.filter((r) => r === Infinity).length; if (open > RAYS * 0.05) return { why: `${b} has no closed hole at ${p.map(cm).join(', ')}: open on ${Math.round((100 * open) / RAYS)} % of its rim` }
  // inside the material the walls are all round as well, but the way out along the axis is shut an odd number of times both ways
  const through = (s) => { let k = 0; const far = p.map((w, i) => w + (n[i] + u[i] * 0.0137 + v[i] * 0.0071) * s * 1e4); for (const t of bTris) { const C = corners(T, t); if (pierces(p, far, C, cross(sub(C[1], C[0]), sub(C[2], C[0])))) k++ } return k % 2 }; if (through(1) && through(-1)) return { why: `${p.map(cm).join(', ')} lies inside the material of ${b}, not in a hole` }
  let wide = Infinity; for (let i = 0; i < RAYS / 2; i++) wide = Math.min(wide, (rays[i] + rays[i + RAYS / 2]) / 2)
  let lo = Infinity, hi = -Infinity, in_ = false; for (const s of info) { if (s.part !== a) continue; const inside = cut(s.tris).some((x) => { const q = [(x[0][0] + x[1][0]) / 2, (x[0][1] + x[1][1]) / 2]; return hit(q[0], q[1]) > 1 }); if (!inside) continue; in_ = true; for (const t of s.tris) for (const q of corners(T, t)) { const h = dot(sub(q, p), n); if (h < lo) lo = h; if (h > hi) hi = h } }
  if (!in_) return { why: `${a} does not pass through the hole of ${b} at ${p.map(cm).join(', ')}` }
  return !locked && (hi < wide || -lo < wide) ? { why: `${a} only just enters the hole of ${b} at ${p.map(cm).join(', ')} and would slip out` } : { wide } }

const turnRound = (p, axis, deg) => { const n = unit(axis), c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180); return (q) => { const w = sub(q, p), x = cross(n, w), d = dot(n, w); return w.map((v, k) => p[k] + v * c + x[k] * s + n[k] * d * (1 - c)) } }

// the lines "held: a > b > ground" of parts.md
export const planOf = (text) => text.split('\n').map((l) => l.match(/^\s*(?:[-*]\s*)?held:\s*(.+)$/i)?.[1].split('>').map((s) => s.replace(/`/g, '').trim())).filter(Boolean)
// lists: [{ part, points, index }] in cm; o: what createObject() says about joints -> { bad, used }
export function assembly(lists, o, { slack = 0, plan } = {}) { const S = shape(lists), { T, piece, info } = S, bad = [], used = [], names = new Set(info.map((s) => s.part)), of = new Map([...names].map((n) => [n, info.filter((s) => s.part === n)])), trees = new Map(), trisOf = (n) => of.get(n).flatMap((s) => s.tris), near = (n) => trees.get(n) ?? trees.set(n, tree(T, trisOf(n))).get(n)
  const up = info.map((_, i) => i), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }, join = (a, b) => { up[root(a)] = root(b) }, key = (k) => k.split('+').map((s) => s.trim()), norm = (k) => key(k).sort().join(' + '), J = new Map(), whole = boxOf(info.flatMap((s) => [s.lo, s.hi]))
  // a and b belong together: which pieces, so that each piece still has to be held itself
  const tie = (a, b, most) => { for (const s of of.get(a)) for (const r of of.get(b)) if (nearest(T, s.tris, tree(T, r.tris), most + 1e-9) <= most) join(info.indexOf(s), info.indexOf(r)) }

  for (const k of Object.keys(o.joins ?? {})) { if (/ itself$/.test(k)) continue; const [a, b] = key(k); if (!names.has(a) || !names.has(b)) { bad.push(`${k}: joins names a part that does not exist`); continue } const g = nearest(T, trisOf(a), near(b)); if (g > 0.02 + slack) bad.push(`${k}: named in joins, but ${cm(g)} cm apart. Set one into the other, or name the right kind in joints`) }

  for (const [k, j] of Object.entries(o.joints ?? {})) { const [a, b] = key(k), say = (why) => bad.push(`${k} (${j.kind}): ${why}`), before = bad.length; J.set(norm(k), j)
    if (!names.has(a) || !names.has(b) || a === b) { say('needs two parts that exist, "a + b"'); continue } if (!KINDS.includes(j.kind)) { say(`kind is one of ${KINDS.join(', ')}; one set into the other goes into joins`); continue }
    if (!said(j.why)) say('say in why how it holds'); if (Object.keys(o.joins ?? {}).some((x) => norm(x) === norm(k))) say('also named in joins: it is set in, or it has play, not both')
    const [least, most] = j.kind === 'rests' ? [0, touch(Math.min(Math.max(...of.get(a).map((s) => s.size)), Math.max(...of.get(b).map((s) => s.size)))) + slack] : j.gap ?? []
    if (!(least >= 0 && most >= least)) { say('needs gap: [at least, at most] in cm'); continue } if (TIGHT.includes(j.kind) && !(least > 0)) say('a moving joint needs play: gap at least must be above 0')
    const holes = [j.at ?? []].flat(), sound = (list) => list.length && list.every((h) => isPoint(h?.p) && isPoint(h?.axis) && Math.hypot(...h.axis) > 0); if (HOLE.includes(j.kind) && !sound(holes)) { say('needs at: [{ p: middle of the hole, axis: the way through }]'); continue }
    let room = MOST; if (HOLE.includes(j.kind)) for (const h of holes) { const r = passes(S, a, b, h, trisOf(b), j.kind === 'linked'); if (r.why) say(r.why); else room = Math.min(room, r.wide) }
    if (j.kind === 'linked') { if (!sound([j.back ?? []].flat())) say(`needs back: [{ p, axis }], the hole of ${a} that ${b} passes`); else for (const h of [j.back].flat()) { const r = passes(S, b, a, h, trisOf(a), true); if (r.why) say(r.why) } }
    if (j.kind !== 'rests' && most > room) say(`gap at most ${most} cm is more than this joint can have (${cm(room)} cm)`)
    const g = nearest(T, trisOf(a), near(b)); if (g > most + slack) say(`${cm(g)} cm apart, ${cm(most)} at most`); else if (g < least - slack - 1e-6) say(`${cm(g)} cm apart, needs ${cm(least)} at least to move`)
    const cut = into(T, trisOf(a), near(b), 0.02 + slack); if (cut) say(`goes into ${b}, at ${cut.map(cm).join(', ')}`)
    const steps = []; if (j.kind === 'turns') { if (!(j.range?.length === 2 && j.range.every(Number.isFinite) && j.range[0] < j.range[1])) say('needs range: [from, to] in degrees'); else if (sound(holes)) for (const t of [0, 0.25, 0.5, 0.75, 1]) { const d = j.range[0] + (j.range[1] - j.range[0]) * t; steps.push([`turned ${Math.round(d)} degrees`, turnRound(holes[0].p, holes[0].axis, d)]) } }
    if (j.kind === 'slides') { if (!isPoint(j.travel) || !Math.hypot(...j.travel)) say('needs travel: [x, y, z] in cm'); else for (const t of [0.25, 0.5, 0.75, 1]) steps.push([`${Math.round(t * 100)} % out`, (q) => q.map((v, i) => v + j.travel[i] * t)]) }
    for (const [when, f] of steps) { const c = into(T, trisOf(a), near(b), 0.005 + slack, f); if (c) { say(`${when} it goes into ${b}, at ${c.map(cm).join(', ')}`); break } }
    tie(a, b, bad.length === before ? most + slack : MOST) // a joint already named as wrong is not named a second time as floating
    if (bad.length === before) used.push(`${k}: ${j.kind}, ${cm(g)} cm play, ${j.why}`) }

  // ---- everything is held by something, down to the ground
  const loose = o.loose ?? {}; for (const [n, why] of Object.entries(loose)) if (!names.has(n) || !said(why)) bad.push(`loose ${n}: name a real part and say why nothing holds it`); else used.push(`${n}: loose, ${why}`)
  const base = whole[0][1], floor = info.push({ part: 'ground', tris: [], size: 0 }) - 1; up.push(floor); info.forEach((s, i) => { if (i !== floor && (s.lo[1] <= base + 0.1 || (s.part in loose && said(loose[s.part])))) join(i, floor) })
  const reach = info.map((s) => (isFar(o) ? 2 : touch(s.size)) + slack), all = tree(T, piece.map((_, t) => t))
  for (let t = 0; t < piece.length; t++) { const me = piece[t], A = corners(T, t), [l, h] = boxOf(A), r2 = reach[me] ** 2; all.visit(l, h, () => r2, (q) => { const it = piece[q]; if (root(it) === root(me)) return; if (J.get([info[me].part, info[it].part].sort().join(' + '))) return; const r = Math.min(reach[me], reach[it]); if (apart2(A, corners(T, q)) <= r * r) join(me, it) }) }
  const sets = new Map(); info.forEach((s, i) => { if (i !== floor && root(i) !== root(floor)) sets.set(root(i), [...(sets.get(root(i)) ?? []), i]) })
  const floats = [], kinds = new Map(); for (const g of sets.values()) { const k = [...new Set(g.map((i) => info[i].part))].sort().join(' + '); kinds.set(k, [...(kinds.get(k) ?? []), g]) }
  for (const [k, gs] of kinds) { const g = gs.sort((a, b) => Math.max(...b.map((i) => info[i].size)) - Math.max(...a.map((i) => info[i].size)))[0], mine = new Set(g), [l, h] = boxOf(g.flatMap((i) => [info[i].lo, info[i].hi])); let best = Infinity, to = 'the ground'; for (const i of g) for (const t of info[i].tris) { const A = corners(T, t), [x, y] = boxOf(A); all.visit(x, y, () => best, (q) => { if (mine.has(piece[q])) return; const d = apart2(A, corners(T, q)); if (d < best) { best = d; to = info[piece[q]].part } }) }
    floats.push({ key: k, n: gs.length, size: Math.max(...sub(h, l)), gap: Math.sqrt(best), to, at: l.map((v, i) => (v + h[i]) / 2) })
    bad.push(`${k}: ${gs.length === 1 ? 'held by nothing' : `${gs.length} pieces held by nothing`}, the largest ${sub(h, l).map((v) => v.toFixed(1)).join(' x ')} cm at ${l.map((v, i) => ((v + h[i]) / 2).toFixed(1)).join(', ')}, ${cm(Math.sqrt(best))} cm from ${to}`) }

  // ---- the plan against what stands there
  if (plan) { const next = new Map(), gone = new Set(), checked = new Set(); if (!plan.length) bad.push('no plan: write in parts.md, from the photos, how each part is held: "held: strap > ring > lug > body > ground"')
    for (const chain of plan) { if (chain.length < 2 || chain.some((n) => !n)) { bad.push(`plan "${chain.join(' > ')}": write it as part > what holds it > ground`); continue }
      for (const n of chain) if (n !== 'ground' && !names.has(n) && !gone.has(n)) { gone.add(n); bad.push(`${n}: planned in parts.md, but never built`) }
      for (let i = 0; i + 1 < chain.length; i++) { const [a, b] = [chain[i], chain[i + 1]], k = a + ' > ' + b; next.set(a, [...(next.get(a) ?? []), b]); if (checked.has(k) || !names.has(a) || (b !== 'ground' && !names.has(b))) continue; checked.add(k)
        if (b === 'ground') { const low = Math.min(...of.get(a).map((s) => s.lo[1])) - base; if (low > 0.1) bad.push(`${k}: planned, but ${a} ends ${cm(low)} cm above the ground`); continue }
        if (J.has([a, b].sort().join(' + '))) continue // measured above, by its kind
        const big = (n) => Math.max(...of.get(n).map((s) => s.size)), most = touch(Math.min(big(a), big(b))) + slack, g = nearest(T, trisOf(a), near(b)); if (g > most) bad.push(`${k}: planned, but ${cm(g)} cm apart`) } }
    const down = (n, seen = new Set()) => n === 'ground' || (!seen.has(n) && (seen.add(n), (next.get(n) ?? []).some((m) => down(m, seen))))
    if (plan.length) for (const n of names) if (n !== 'unnamed' && !(n in loose) && !down(n)) bad.push(`${n}: ${next.has(n) ? 'its plan does not lead to the ground' : 'not planned: write in parts.md what holds it'}`) }
  return { bad, used, floats } }

export function shapesOf(o) { const names = new Map(Object.entries(o.parts).map(([n, g]) => [g, n])), lists = []; o.root.updateMatrixWorld(true); o.root.traverse((m) => { if (!m.isMesh) return; let part = 'unnamed'; for (let p = m; p; p = p.parent) if (names.has(p)) { part = names.get(p); break } const A = m.geometry.attributes.position, e = m.matrixWorld.elements, P = new Float64Array(A.count * 3); for (let i = 0; i < A.count; i++) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i); for (let k = 0; k < 3; k++) P[i * 3 + k] = e[k] * x + e[4 + k] * y + e[8 + k] * z + e[12 + k] } lists.push({ part, points: P, index: m.geometry.index ? m.geometry.index.array : Uint32Array.from({ length: A.count }, (_, i) => i) }) }); return lists }
export const assemblyObject = (o) => assembly(shapesOf(o), o)

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) { const o = await load('.'), baked = process.argv[2] === 'baked', chains = existsSync('parts.md') ? planOf(readFileSync('parts.md', 'utf8')) : [], old = !existsSync('assembly.mjs'), plan = old && !chains.length ? undefined : chains // projects from before this check carry no plan
  const r = baked ? assembly(readBaked('baked/object.bin').lists, o, { slack: 0.03, plan }) : assembly(shapesOf(o), o, { plan }); if (!plan) console.log('older project without a plan in parts.md: only what stands there is measured')
  for (const u of r.used) console.log('holds   ' + u); console.log(r.bad.length ? `NOT PUT TOGETHER${baked ? ' (after baking)' : ''}\n- ${r.bad.join('\n- ')}` : 'everything is held, every joint is sound')
  const ok = r.bad.length && agreed('.', 'assembly'); if (ok?.length >= 8) console.log('the user accepted it: ' + ok); process.exit(r.bad.length && !(ok.length >= 8) ? 1 : 0) }

// node --test tools/assembly.test.mjs   Every kind of joint, once right and in each way it can be wrong. Shapes in cm.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { assembly, planOf } from '../plugins/grimoire/skills/ende/assets/template/assembly.mjs'

const mesh = (part, points, index) => ({ part, points: Float64Array.from(points), index: Uint32Array.from(index) })
const box = (part, [x, y, z], [w, h, d]) => { const P = []; for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) P.push(x + (i - 0.5) * w, y + (j - 0.5) * h, z + (k - 0.5) * d); return mesh(part, P, [0, 1, 3, 0, 3, 2, 4, 6, 7, 4, 7, 5, 0, 4, 5, 0, 5, 1, 2, 3, 7, 2, 7, 6, 0, 2, 6, 0, 6, 4, 1, 5, 7, 1, 7, 3]) }
// a closed tube round a closed path in the plane u, v; sweep below 360 leaves it open
const ring = (part, c, R, r, u, v, sweep = 360) => { const n = 48, m = 12, P = [], I = [], w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], full = sweep === 360, N = full ? n : n + 1
  for (let i = 0; i < N; i++) { const a = (i / n) * sweep * (Math.PI / 180); for (let j = 0; j < m; j++) { const b = (j / m) * 2 * Math.PI, q = R + r * Math.cos(b); for (let k = 0; k < 3; k++) P.push(c[k] + (u[k] * Math.cos(a) + v[k] * Math.sin(a)) * q + w[k] * r * Math.sin(b)) } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + ((j + 1) % m), c2 = ((i + 1) % N) * m + j, d = ((i + 1) % N) * m + ((j + 1) % m); I.push(a, c2, b, b, c2, d) } return mesh(part, P, I) }
const rod = (part, c, r, len, axis = 2, inner = 0) => { const n = 48, P = [], I = [], put = (q, a, h) => { const p = [0, 0, 0]; p[(axis + 1) % 3] = q * Math.cos(a); p[(axis + 2) % 3] = q * Math.sin(a); p[axis] = h; P.push(...p.map((v, k) => v + c[k])) }
  const loop = inner ? [[r, -len / 2], [r, len / 2], [inner, len / 2], [inner, -len / 2]] : [[1e-4, -len / 2], [r, -len / 2], [r, len / 2], [1e-4, len / 2]]; for (const [q, h] of loop) for (let i = 0; i < n; i++) put(q, (i / n) * 2 * Math.PI, h)
  for (let s = 0; s < 4; s++) for (let i = 0; i < n; i++) { const a = s * n + i, b = s * n + ((i + 1) % n), c2 = ((s + 1) % 4) * n + i, d = ((s + 1) % 4) * n + ((i + 1) % n); I.push(a, b, c2, b, d, c2) } return mesh(part, P, I) }
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], bad = (lists, o = {}) => assembly(lists, o).bad, why = 'this is how the real one is held'
const good = (r) => assert.deepEqual(r, []), says = (r, what) => assert.match(r.join('\n'), what)

// ---- held at all
const ground = box('body', [0, 5, 0], [10, 10, 10])
test('one thing on the ground', () => good(bad([ground])))
test('set in without a word: held', () => good(bad([ground, box('knob', [0, 10.4, 0], [1, 1, 1])])))
test('1 mm above, not named: held by nothing', () => says(bad([ground, box('knob', [0, 10.6, 0], [1, 1, 1])]), /knob: held by nothing.*0\.10 cm from body/))
test('a second knob in the same part floats and is found', () => says(bad([ground, box('knob', [0, 10.4, 0], [1, 1, 1]), box('knob', [3, 11, 0], [1, 1, 1])]), /knob: held by nothing/))
test('the distance is the nearest of all pieces of a group, not of the first twenty', () => { const pile = Array.from({ length: 30 }, (_, i) => box('b', [0, 40.4 - i, 0], [1, 1.02, 1])), r = assembly([ground, ...pile], {}); says(r.bad, /b: held by nothing.*0\.89 cm from body/); assert.equal(r.floats.length, 1); assert.equal(r.floats[0].to, 'body') })
test('a chain held only by itself is not held', () => says(bad([ground, box('a', [0, 20, 0], [1, 1, 1]), box('b', [0, 20.9, 0], [1, 1, 1])]), /a \+ b: held by nothing/))
test('a blanket may lie 0.2 cm above, a small thing not', () => { good(bad([box('sofa', [0, 20, 0], [120, 40, 80]), box('blanket', [0, 40.7, 0], [100, 1, 60])])); says(bad([box('sofa', [0, 20, 0], [120, 40, 80]), box('coin', [0, 40.3, 0], [2, 0.2, 2])]), /coin: held by nothing/) })
test('steam is loose with a reason, not without', () => { const L = [ground, box('steam', [0, 15, 0], [1, 1, 1])]; good(bad(L, { loose: { steam: 'steam is not held by anything' } })); says(bad(L, { loose: { steam: 'ok' } }), /say why/) })

// ---- joins: set in
test('joins that touch', () => good(bad([ground, box('knob', [0, 10.4, 0], [1, 1, 1])], { joins: { 'knob + body': [1, why] } })))
test('joins with a gap: the fault clash.mjs lets pass', () => says(bad([ground, box('knob', [0, 10.6, 0], [1, 1, 1])], { joins: { 'knob + body': [1, why] } }), /named in joins, but 0\.10 cm apart/))

// ---- ring and lug, as on a camera: the lug is an eye on the body in the plane x y, the ring hangs in it in the plane y z
const lug = ring('body', [0, 10.45, 0], 0.5, 0.1, X, Y), hang = (gap, R = 0.8, sweep) => ring('ring', [0, 10.95 - 0.2 - gap + R, 0], R, 0.1, Y, Z, sweep) // the bottom of the ring goes through the eye; gap below the top bow of the lug
const eye = [{ p: [0, 10.45, 0], axis: Z }], link = (g, more) => ({ joints: { 'ring + body': { kind: 'linked', gap: [0, 0.15], at: eye, back: [{ p: [0, 10.95 - 0.2 - g + 0.8, 0], axis: X }], why, ...more } } })
const camera = (g) => [ground, lug, hang(g)]
test('linked with play: allowed', () => good(bad(camera(0.1), link(0.1))))
test('the same without naming the joint: found', () => says(bad(camera(0.1)), /ring: held by nothing/))
test('more play than named', () => says(bad(camera(0.1), link(0.1, { gap: [0, 0.05] })), /0\.10 cm apart, 0\.05 at most/))
test('ring beside the lug, 1 mm away, not through it: the camera strap', () => { const r = ring('ring', [0, 10.45, 0.2 + 0.8 + 0.1], 0.8, 0.1, Y, Z); says(bad([ground, lug, r], { joints: { 'ring + body': { kind: 'linked', gap: [0, 0.15], at: eye, back: [{ p: [0, 10.45, 1.1], axis: X }], why } } }), /does not pass through the hole/) })
test('a seam open by a hair after baking is still a ring', () => good(bad([ground, lug, ring('ring', [0, 10.95 - 0.2 - 0.1 + 0.8, 0], 0.8, 0.1, [0, -1, 0], Z, 359.9999)], link(0.1))))
test('an open ring can slip off', () => says(bad([ground, lug, hang(0.1, 0.8, 300)], link(0.1)), /no closed hole/))
test('play larger than the hole is refused', () => says(bad(camera(0.1), link(0.1, { gap: [0, 3] })), /more than this joint can have/))
test('a hole named inside the material is refused', () => says(bad([ground, box('rod', [0, 5, 0], [0.5, 0.5, 14])], { joints: { 'rod + body': { kind: 'through', gap: [0, 0.1], at: [{ p: [0, 5, 0], axis: Z }], why } } }), /inside the material/))

// ---- hinge: a pin along z in a bushing
const bush = rod('bush', [0, 1, 0], 1, 4, 2, 0.5), pin = (r, len = 6) => rod('pin', [0, 1, 0], r, len), turns = (more) => ({ joints: { 'pin + bush': { kind: 'turns', gap: [0.01, 0.05], at: [{ p: [0, 1, 0], axis: Z }], range: [0, 90], why, ...more } } })
test('pin with play', () => good(bad([bush, pin(0.47)], turns())))
test('pin too thin', () => says(bad([bush, pin(0.3)], turns()), /apart, 0\.05 at most/))
test('pin without play', () => says(bad([bush, pin(0.497)], turns()), /at least to move/))
test('play of 0 on a moving joint', () => says(bad([bush, pin(0.47)], turns({ gap: [0, 0.05] })), /must be above 0/))
test('pin missing from the bushing', () => says(bad([bush, rod('pin', [0, 1, 6], 0.47, 6)], turns()), /does not pass through/))
test('a pin that only enters slips out', () => says(bad([bush, rod('pin', [0, 1, 3], 0.47, 6.2)], turns()), /only just enters/))
const stop = box('bush', [1.5, 2.6, 2.5], [0.4, 0.4, 0.4]), arm = box('pin', [0, 1.9, 2.5], [0.3, 3, 0.3])
test('an arm that hits a stop on the way', () => { const L = [bush, pin(0.47), arm, stop]; says(bad(L, turns({ range: [-90, 0] })), /turned -?\d+ degrees it goes into bush/); good(bad(L, turns({ range: [0, 90] })).filter((x) => /goes into/.test(x))) })

// ---- drawer
const cabinet = [box('case', [0, 0.5, 0], [12, 1, 10]), box('case', [-5.5, 3, 0], [1, 4.2, 10]), box('case', [5.5, 3, 0], [1, 4.2, 10])], slide = (more) => ({ joints: { 'drawer + case': { kind: 'slides', gap: [0.05, 0.15], travel: [0, 0, 8], why, ...more } } })
test('drawer with play', () => good(bad([...cabinet, box('drawer', [0, 2.6, 0], [9.8, 3, 9.8])], slide())))
test('drawer that sticks', () => says(bad([...cabinet, box('drawer', [0, 2.52, 0], [9.8, 3, 9.8])], slide()), /at least to move/))
test('drawer that hits something on the way', () => says(bad([...cabinet, box('case', [0, 2.5, 9], [2, 5, 1]), box('drawer', [0, 2.6, 0], [9.8, 3, 9.8])], slide()), /% out it goes into case/))

// ---- the plan from parts.md
const plan = planOf('| lug | 1 cm |\nheld: ring > lug > body > ground\n'), eyeOf = { ...lug, part: 'lug' }, R1 = hang(0.1), J1 = { joints: { 'ring + lug': link(0.1).joints['ring + body'] } }, against = (lists, o, p = plan) => assembly(lists, o, { plan: p }).bad
test('built as planned', () => good(against([ground, eyeOf, R1], J1)))
test('planned, never built: the forgotten lug', () => says(against([ground, box('ring', [0, 10.4, 0], [1, 1, 1])], {}), /lug: planned in parts.md, but never built/))
test('a planned link that is not there', () => says(against([ground, box('lug', [0, 10.4, 0], [1, 1, 1]), box('ring', [3, 10.4, 0], [1, 1, 1])], {}), /ring > lug: planned, but 2\.00 cm apart/))
test('a part nobody planned', () => says(against([ground, eyeOf, R1, box('knob', [4, 10.4, 0], [1, 1, 1])], J1), /knob: not planned/))
test('a plan that ends nowhere', () => says(against([ground, eyeOf, R1], J1, planOf('held: ring > lug > body')), /body: not planned/))
test('no plan at all, and no plan asked for', () => { says(against([ground], {}, []), /no plan/); good(bad([ground])) })

// ---- lies on
test('rests', () => { const L = (g) => [ground, box('book', [0, 10.5 + g, 0], [5, 1, 5])], o = { joints: { 'book + body': { kind: 'rests', why } } }; good(bad(L(0.01), o)); says(bad(L(0.2), o), /apart, 0\.06 at most/) })
test('a flat strap straight through a flat bar: big triangles hide nothing', () => says(bad([ground, box('strap', [0, 12, 0], [4, 0.3, 12]), box('bar', [0, 12, 0], [1, 4, 1])], { joints: { 'strap + bar': { kind: 'rests', why } } }), /goes into bar/))
test('nonsense is refused, not passed over', () => { says(bad([ground], { joints: { 'x + body': { kind: 'rests', why } } }), /parts that exist/); says(bad([ground, box('k', [0, 10.4, 0], [1, 1, 1])], { joints: { 'k + body': { kind: 'glued', why } } }), /kind is one of/); says(bad([ground, box('k', [0, 10.4, 0], [1, 1, 1])], { joins: { 'k + bod': [1, why] } }), /does not exist/) })

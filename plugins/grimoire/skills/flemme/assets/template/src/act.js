// acting: the gaze goes first and fast, the head follows, a blink goes with a big look; every number swings softly to its goal
export const CHAN = ['squint', 'browOut', 'browIn', 'frown', 'smile', 'sneer', 'sad'], ONE = ['jaw', 'pucker', 'press']
const p2 = (x) => (Array.isArray(x) ? x : [x, x])
// a scene = keys [time, { goal }]; look: [left+, up+] radians, head: [turn, nod, tilt]
export const SCENES = [
  { name: 'At ease', keys: [[0, {}], [2.6, { look: [.30, .02], head: [.16, 0, .02] }], [5.2, { look: [-.22, -.05], head: [-.10, -.02, -.02] }], [7.4, { look: [0, 0], smile: .16, squint: .1 }], [10.5, {}]], long: 12 },
  { name: 'Smile', keys: [[0, {}], [.7, { smile: [.55, .48], squint: .35, head: [.03, .02, .03] }], [2.4, { smile: [.95, .88], squint: .75, browOut: .12, head: [.04, -.03, .05] }], [5, { smile: .3, squint: .2 }], [6.4, {}]], long: 7.4 },
  { name: 'Look round', keys: [[0, { look: [-.42, 0], head: [-.42, 0, -.03] }], [2.2, { look: [.46, 0], head: [-.30, 0, -.02] }], [2.65, { look: [.18, .02], head: [.42, .02, .05], browOut: .2 }], [4.4, { look: [-.05, .02], head: [.34, -.02, .07], smile: .35, squint: .25 }], [7, {}]], long: 8 },
  { name: 'Raised brows', keys: [[0, {}], [.6, { browOut: .95, browIn: .85, wide: .7 }], [2, { browOut: .3, browIn: .3, smile: .25 }], [3, { browOut: [1, .05], browIn: [.5, 0], smile: [.4, .1], head: [0, .02, -.09] }], [5.2, {}]], long: 6.2 },
  { name: 'Thinking', keys: [[0, {}], [.6, { frown: .9, squint: .5, look: [.25, .22], head: [.08, .06, .07], press: .5 }], [2.8, { frown: .7, squint: .4, look: [-.24, .2], head: [-.04, .06, .05], press: .8 }], [4.8, { frown: 0, browOut: .5, browIn: .6, smile: .35, look: [0, 0] }], [6.4, {}]], long: 7.4 },
  { name: 'Surprise', keys: [[0, {}], [.8, { browOut: 1, browIn: 1, wide: 1, jaw: .14, head: [0, .05, 0], pupil: .23 }], [2.6, { browOut: .4, browIn: .5, jaw: .05, smile: .6, squint: .4 }], [4.8, {}]], long: 6 },
  { name: 'Sad', keys: [[0, {}], [.8, { browIn: .95, frown: .45, sad: .8, squint: .25, look: [.1, -.24], head: [.08, -.13, .05] }], [3.6, { browIn: 1, frown: .4, sad: .65, look: [0, .02], head: [.02, -.09, .06] }], [6.2, { browIn: .3 }], [7.4, {}]], long: 8.4 },
  { name: 'Wink', keys: [[0, {}], [.7, { smile: [.35, .75], browOut: [.35, 0], head: [0, 0, .06] }], [1.15, { wink: 1, smile: [.4, .95], squint: [.1, .9], browOut: [.35, 0], head: [.03, -.02, .09] }], [1.6, { smile: [.5, .7], squint: .3, head: [.02, 0, .05] }], [3.6, {}]], long: 4.8 },
  { name: 'Blow on a hot cup', keys: [[0, {}], [.8, { look: [0, -.34], head: [0, -.17, 0] }], [1.6, { pucker: 1, look: [0, -.34], head: [0, -.19, 0], squint: .3 }], [3.4, { pucker: .9, look: [.04, -.33], head: [.02, -.18, 0], squint: .3 }], [4.1, { look: [0, -.2], head: [0, -.08, 0], smile: .3 }], [5.4, { smile: .5, squint: .35 }], [7, {}]], long: 8 },
  { name: 'Sleepy', keys: [[0, {}], [.8, { lids: .38, head: [0, -.04, .04], browIn: .3 }], [2.4, { lids: .72, head: [.02, -.15, .08], browIn: .35 }], [3.7, { lids: .98, head: [.03, -.22, .1] }], [4.7, { wide: .8, browOut: .7, browIn: .6, head: [0, .02, 0] }], [6, { smile: .3 }], [7.2, {}]], long: 8.2 },
  { name: 'Listening', keys: [[0, { head: [.05, 0, .06] }], [1.2, { head: [.05, -.07, .06], smile: .2 }], [1.6, { head: [.05, .02, .06], smile: .2 }], [2.0, { head: [.05, -.06, .06], smile: .25 }], [2.5, { head: [.03, 0, .04], browOut: .35, smile: .3 }], [4.4, { head: [-.03, -.05, 0], smile: .6, squint: .4 }], [6.2, {}]], long: 7 },
]
class Swing { constructor(v, hz) { this.x = v; this.v = 0; this.g = v; this.hz = hz } step(dt, hz = this.hz) { const w = hz * 6.283, n = Math.ceil(dt / .008), h = dt / n; for (let i = 0; i < n; i++) { this.v += (w * w * (this.g - this.x) - 2 * w * this.v) * h; this.x += this.v * h } return this.x } }
export function actor(F) {
  const S = {}, mk = (k, hz) => { S[k] = new Swing(0, hz) }; for (const k of CHAN) { mk(k + 0, 1.5); mk(k + 1, 1.35) } for (const k of ONE) mk(k, 1.5); mk('wide0', 2.4); mk('wide1', 2.4); mk('lids', 1.0); mk('h0', .85); mk('h1', .95); mk('h2', .7); mk('l0', 7); mk('l1', 7); mk('pu', .5); S.pu.x = S.pu.g = .19
  let cur = SCENES[0], t = 0, clock = 0, blink = -1, next = 1.6, wink = 0, at = -1, jit = [0, 0], jt = 0, double = false; const rnd = Math.random, listeners = []
  const goal = (g) => { for (const k of CHAN) { const [a, b] = p2(g[k] ?? 0); S[k + 0].g = a; S[k + 1].g = b } for (const k of ONE) S[k].g = g[k] ?? 0; S.wide0.g = S.wide1.g = g.wide ?? 0; S.lids.g = g.lids ?? 0; const h = g.head ?? [0, 0, 0], l = g.look ?? [0, 0]; const far = Math.hypot(l[0] - S.l0.g, l[1] - S.l1.g) > .16; S.l0.g = l[0]; S.l1.g = l[1]; h.forEach((x, i) => { S['h' + i].g = x }); wink = g.wink ?? 0; if (g.wink) blink = 0; S.pu.g = g.pupil ?? .19; if (far && blink < 0 && rnd() < .75) { blink = 0; wink = g.wink ?? 0 } }
  const play = (i) => { cur = SCENES[i]; t = 0; at = -1; listeners.forEach((f) => f(i)) }
  const shut = (b) => (b < 0 ? 0 : b < .085 ? Math.sin((b / .085) * 1.5708) ** 2 : b < .115 ? 1 : b < .32 ? 1 - Math.sin(((b - .115) / .205) * 1.5708) ** 1.3 : -1)
  const step = (dt) => { clock += dt; t += dt; const ks = cur.keys; while (at + 1 < ks.length && t >= ks[at + 1][0]) goal(ks[++at][1]); const over = t > cur.long
    if (blink >= 0) { blink += dt * (wink ? .45 : 1); if (shut(blink) < 0) { blink = -1; wink = 0; next = double ? .12 : 2.2 + rnd() * 3.6; double = !double && rnd() < .16 } } else if ((next -= dt) < 0) blink = 0
    if ((jt -= dt) < 0) { jt = .5 + rnd() * 1.4; jit = [(rnd() - .5) * .035, (rnd() - .5) * .022] }
    const b = Math.max(0, shut(blink)), lid = S.lids.step(dt), br = Math.sin(clock * 1.55), sl = (a, p) => Math.sin(clock * a + p) * .6 + Math.sin(clock * a * 1.63 + p * 2.1) * .4
    for (const k of CHAN) F[k] = [S[k + 0].step(dt), S[k + 1].step(dt)]; for (const k of ONE) F[k] = S[k].step(dt); F.wide = [Math.max(0, S.wide0.step(dt)), Math.max(0, S.wide1.step(dt))]
    F.squint = F.squint.map((x) => x + b * .12); F.press += .05 * sl(.31, 1); F.smile = F.smile.map((x, i) => x + .03 * sl(.23, 2 + i)); F.browOut = F.browOut.map((x) => x + .035 * sl(.4, 4)); F.jaw = Math.max(0, F.jaw)
    F.lid = [Math.min(1, lid + (wink ? 0 : b) * (1 - lid)), Math.min(1, lid + b * (1 - lid))]
    const h = [S.h0.step(dt) + .014 * sl(.5, 0), S.h1.step(dt) + .010 * sl(.61, 2) + .004 * br, S.h2.step(dt) + .010 * sl(.37, 5)]; F.head = h
    F.gaze = [Math.max(-.6, Math.min(.6, S.l0.step(dt) + S.h0.g * .55 - (h[0] - S.h0.g) * .55 - S.h0.g * .55 + jit[0])), Math.max(-.5, Math.min(.35, S.l1.step(dt) + jit[1]))]; F.pupil = S.pu.step(dt) + .004 * sl(1.1, 3); return over }
  return { step, play, get t() { return t }, get cur() { return SCENES.indexOf(cur) }, on: (f) => listeners.push(f) }
}

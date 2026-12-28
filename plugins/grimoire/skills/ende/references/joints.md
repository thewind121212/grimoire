# How parts are held

`assembly.mjs` runs in `npm test`, after baking and in the gate. It asks two things: is every piece held, down to the ground, and is every named joint one that works?

## The plan comes first
Write in `parts.md`, from the photos, before any shape exists:
```
held: strap > ring > lug > body > ground
held: lens > body
```
Read it as "is held by". Every part is in it, except what is `loose`. The names are those of `parts`. It is checked against the shapes: a planned part that was never built, a link that is not there, a part nobody planned. Do not write the plan from the finished shapes: then it repeats their mistakes. If a photo shows that the plan was wrong, change the plan and say so.

## Which kind
| The real thing | Write | Condition |
|---|---|---|
| Glued, screwed, welded, set in | `joins` | the two really touch |
| Lies or stands on it | nothing, or `rests` | touching |
| A pin, cord or cable goes through a hole | `through` | a closed hole, passed on both sides, gap at most |
| Ring in lug, chain, strap folded round a ring | `linked` | each passes the closed hole of the other: it cannot come off |
| Hinge, knob, wheel on its axle | `turns` | as `through`, gap at least and at most, free over the whole range |
| Drawer, lid in a groove, telescope tube | `slides` | gap at least and at most, free over the whole travel |

Parts that simply touch need no entry. Touching: nearer than 1/300 of the smaller piece, 0.06 cm at least and 0.3 cm at most.

## Writing it
In what `createObject()` returns, in cm and degrees, `a + b` in this order:
```js
joints: {
  'ring + lug': { kind: 'linked', gap: [0, 0.1], at: [{ p: [6, 9, 0], axis: [0, 0, 1] }], back: [{ p: [6.6, 9, 0], axis: [0, 1, 0] }], why: 'the ring hangs in the eye of the lug' },
  'pin + bracket': { kind: 'turns', gap: [0.01, 0.04], at: [{ p: [0, 4, 0], axis: [0, 0, 1] }], range: [0, 110], why: 'the lid swings on this pin' },
  'drawer + case': { kind: 'slides', gap: [0.05, 0.15], travel: [0, 0, 30], why: 'the drawer pulls out to the front' }
},
loose: { steam: 'steam is held by nothing' }
```
- `at`: the middle of each hole **of b** and the way through it; two straps with two rings are two holes. `back` (only `linked`): the hole **of a** that b passes.
- Take `p` from the numbers that build the shape, not from a guess.
- The gap is the play of the real thing. It can't be larger than the hole, nor above 0.5 cm for `slides`.

## A strap, step by step
1. Lug: an eye on the body, set in (`joins`).
2. Ring: closed, through the eye (`linked`).
3. Strap: through the ring and folded back until it meets itself, so that it is a closed loop (`linked`), then stitches or a rivet over the fold.
4. Between its two ends it hangs or lies; look at both ends from near.

## It refuses
- `held by nothing`: it says how far from what. Look at the real thing first: is an eye, a fold, a screw or a foot missing? Moving the part until it touches is right only if the real one touches.
- `does not pass through`, `no closed hole`: the shape is not there yet, or `p` or `axis` is wrong.
- `goes into`, also on the way: more play, or another shape.
- The user sees it and wants it so: `assembly accepted, user agreed: <their words>` in `spec.md`.

It does not measure strength, balance, or whether a screw has a thread.

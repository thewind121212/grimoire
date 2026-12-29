# Building the object

Units: 1 = 1 cm. y is up, the object stands on y = 0, its front faces +z. The GLB export converts to metres.

## Contents
- What `src/object.js` returns
- Flowers, Look
- Nothing goes through anything else
- What stays with the object and what belongs to the light
- Helpers in `src/kit.js`
- Recipes by material
- Natural variation
- Budget
- Known traps

## What `src/object.js` returns
```js
export function createObject() {
  return { name: 'Chậu hồng', root, parts: { pot, soil, stems, leaves, roses }, teardown: null, grown: ['soil', 'stems', 'leaves', 'roses'] }
}
```
`parts` are named groups under `root`. `teardown` is `null`, or `{ pot: [0, -12, 0], ... }`; then also `inner: ['soil']`, the parts nobody sees while it is closed. No lamps, instanced copies or functions in it: they can't be baked.

Also possible: `set: true` (several whole things side by side, limits count for each), `far: 60` (never seen from nearer than 60 m), `linings: { drawer: 'seen from inside' }` (a closed surface that looks inward on purpose).

## Helpers in `src/kit.js`
| Helper | Makes |
|---|---|
| `surface(nu, nv, point, color?)` | Any curved sheet from a formula: petals, leaves, cloth |
| `petal({ len, wide, wrap, curl, ruffle, from, to, seed })` | One petal, root at the origin, growing up |
| `leaf({ len, wide, fold, droop, from, to })` | One leaf with a folded middle |
| `tube(points, r0, r1)` | Stem, wire, cable, handle; can taper |
| `turned(profile)` | Anything round: pot, vase, glass, plate, candle. Draw outside **and** inside wall |
| `slab(outline, depth, bevel)` | Flat parts with a softened edge |
| `placed(geo, { move, turn, size })` | A positioned copy |
| `add(part, geos, material)` | Joins the pieces into one mesh, so many petals cost one draw |
| `paint(geo, colour)` | One flat colour for a shape that is joined with tinted ones |
| `tinted(roughness, { thin, grain, relief })` | Material for coloured shapes. `thin`: light passes through (petal 0.55, leaf 0.35). `grain`: `petal`, `leaf`, `cloth`, `wood`, `glitter` |
| `grain(kind, repeat, relief)` | The same relief for `mat()`: `mat('#eee', 0.6, 0, grain('wood', 0.05, 0.2))` |
| `glass({ edge })` | Clear or coloured glass. `edge` 0-1: how dark its outline is, 0.6 for a thick tumbler, 0.3 for thin glass. The page draws it in one pass; the GLB gets real glass |
| `hook(material, 'name')` | An own shader effect. Put it in `src/hooks.js`; written straight on the material it can't be baked |
| `add(..., { exact: true })` | Baking keeps every triangle of this piece |
| `quality.detail` | 1 full, 0.6 on weak devices, 0.4 for a copy seen from far away |
| `label(text, w, h, options)` | Printed text, drawn by the browser |
| `random(seed)` | Repeatable random numbers |

## Flowers: `src/flowers.js`
`rose`, `carnation`, `lily`, `daisy`, `mum`, `gerbera`, `sunflower`, `violet`, `spike` (stock, delphinium), `frond` (palm, fern), and `rings` for any other daisy-like flower.
- `put(flower, aim(at, direction, size, spin))` places one.
- `arrange(seed, where, items)` scatters many without overlap, biggest first; `fixed` pins the ones seen in the photo. `rad` must be the real radius at that size, or flowers grow through each other. `egg(centre, radii)` is a `where` for a bouquet.

## Nothing goes through anything else
`npm test` measures it. Set the room between parts while designing, not after:
- **Wraps** (paper, cloth, sleeve, label, lid): compute the inner thing first, then put the wrap **outside its largest radius, bumps included**, and let creases go outwards only. No filling, leaf or crumb where the wrap is. A twine or belt takes its path from the wrap's own function plus its own radius.
- **Cloth over furniture**: use the real size of what is under it, thickness and slope included, plus 0.2 cm. After smoothing push it out once more: smoothing pulls cloth back in.
- **Things in a glass or box**: a flat round slice of radius r fits only up to `sqrt(inside² - r²)` from the middle; spoon and straw stay inside at the bottom, not only at the top.
- **Handles, spouts, ears**: one continuous shape whose ends go about 0.1-0.2 cm into the wall. That is a joint.
- **Scattered things**: skip a place that is taken; lie on the surface, not in it.
- **Thin layers**: 0.05 cm apart at least (large cloth 0.1), or baking lets the lower one poke through.
- **Two walls of one sheet** (flat sleeve, folded paper): the hidden wall may be a plain band between the folds.

A real joint is named with how many pieces do it and why: `joins: { 'handle + pot': [1, 'both ends are set into the wall'] }`; one sheet through itself is `'sleeve itself'`. More pieces than named is a fault. Parts of **one living plant** (stems, leaves, petals, earth) may cross: `grown: ['stems', 'leaves']`; the plant against its pot, vase or neighbour is still measured. Never put anything else in `grown`. Never name a pair only to silence the test: a wrap and what it wraps, a glass and a loose thing in it, cloth and furniture are never joined. The user looks at exactly these places.

## Look
Return `look: { background, fill, sun, zoom }` with the object. White or glass objects need a mid-tone background; `fill` near 0.6 keeps flower colours deep.

## Recipes by material
- **Petal**: colour changes from root to tip; roughness 0.55-0.7 with light sheen; both sides visible.
- **Rose**: 25-40 petals, each turned 137.5 degrees from the last; inner ones upright and tightly wrapped, outer ones larger, leaning out, tip curled back.
- **Daisy, sunflower**: one or two flat rings of narrow petals and a dome of small seeds in the same 137.5 degree spiral.
- **Leaf**: fold on the middle line, droop at the tip, lighter underneath.
- **Glazed ceramic**: roughness 0.15-0.3 and clearcoat; unglazed clay 0.85 with no clearcoat.
- **Glass**: `glass()` with a real inner wall. It shows by what it reflects, so judge it on the stage, not alone. It doesn't bend what is behind it; if that is the point of the object, return `look: { glass: 'real' }` and measure the speed.
- **Cloth**: `surface` with folds that get deeper toward the hem; roughness 0.9, sheen.
- **Metal**: metalness 1; it only looks right with something bright to reflect, which the stage supplies.
- **Hard edges**: bevel every one, even 0.05 cm. A perfectly sharp edge catches no light and looks fake.

## Natural variation
Change size, lean, turn, openness and colour a little for each copy, from `random(seed)` so each build is identical. Mix stages: a bud, half open, fully open. Leave gaps; real bouquets aren't even balls.

## Budget
One object alone has no limit of triangles: it may be as fine as the look needs, as long as `speed.sh` says fast enough after baking. At most 60 draws. Copies in a scene keep the budget of `spec.md`. The test prints both numbers. Spend triangles on the outline and on what people zoom into.

## What stays with the object and what belongs to the light
Object: colour, roughness, relief, how much light passes through, and contact shading (the page adds this by itself; `look.contact` sets it, 0.5 for mostly white objects). Light: sun, sky, lamps, shadows, reflections of the surroundings. `?light=back|dusk|night` only tests that the materials answer well.
The light-through effect is a page shader and is not stored in the GLB file. Relief and contact shading are.

## Earth, sand, gravel in a pot, planter or bed
A smooth brown sheet looks like cloth from 1 m. Build it in layers:
- `const ground = (x, z) => ...`, waves of about 20, 6 and 2 cm; everything on it asks for its height. Points every 1-3 cm.
- Same material again as lumps, half sunk; slivers of bark, more along the rim; a few dead leaves of the plant itself; white grains in bought earth. Vary size, never spread evenly.
- A real scan (CC0) over sheet and lumps, uv in cm; the tint darker and greyer than you think.
- The rim closes **all round**; go along it once, also the side nobody sees in the photo. The sheet runs into the rim by 0.5-1.5 cm and lies 2-4 cm below its top. An end without a photo is closed, and marked inferred.
- Stems start below the surface, with a little hill round them.

## Fine skin, from very near
`const m = mat('#b9bcc0', 0.3, 1); m.userData.fine = ['steel', 1]; hook(m, 'fine')`: brush lines, scratches, pores, weave, crumbs, worked out while drawing. No download, and gone from afar. Kinds: `steel brass glaze paper crust leather woodx woody woodz cloth foam plastic stone enamel leaf` (wood: the way its grain runs); the number is the strength. It adds to shapes and relief, it replaces neither. Wood drawn into the points turns blurry (a blind judge marked it below plain `fine` wood): keep colour in the points broad and weak, let `fine` draw the fibres, and give a leg's top its own flat cap with arcs of year rings, not the ends of the side stripes meeting in a star.

## Known traps
- A closed piece whose points run the wrong way round looks right here and turns black in a scene. `bake.sh` names it (`inward.mjs`).
- In code on one line a `//` comment eats everything after it: use `/* */`.
- A computed colour below zero is black: clamp it.
- Old picture? Look at the time of the file before judging a change.
- Relief looks right far weaker than expected: 0.4-0.5 on petals, about 0.2 on painted wood. Stronger, it looks like a comb or corrugated iron.
- Leaves scattered through a bouquet come up through the big flowers. Skip any that start within a flower's radius.
- A garland or bouquet shows its core at first: lay leaves flat along it, make flowers about a third larger than measured, and paint the core nearly black-green.
- Petals with one shared angle look like a cabbage: vary lean and curl.
- Shapes joined under `tinted()` show white unless they carry a colour: use `paint`.
- Pure white (`#ffffff`) burns out. Use about `#e9e6e0` for white flowers and china.
- Lathe profiles run bottom to top on the outside, then top to bottom inside; reversed ones look inside out.
- Parts that are fixed together overlap slightly (0.05-0.1 cm), or light shows through the gap; name them in `joins` if the test asks. Parts that only lie on each other don't overlap.

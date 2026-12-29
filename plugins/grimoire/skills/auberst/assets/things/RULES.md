# Rules for everyone who makes objects for this scene

You make some of the objects of one 3D scene. The whole picture: `../photos/key.png` (or .jpg). Your crops: `<id>/photos/`. The scene is judged on whether it looks real beside that photo: likeness and natural detail first, weight second, but the weight has a hard limit.

**No quick stand-ins.** A pebble, a fence post and a house on the far hill are made with the same care as the cup; only the number of triangles changes. What grows has a stalk down to the soil, what stands has a foot, what hangs has a hook.

## Read first
`references/building.md` of the ende skill (its folder is written in `.object-3d`), and `src/kit.js` of your project; for plants, petals and cloth also `src/flowers.js`.

## Contract, so that it can be plugged in
- One folder per id. Replace `src/object.js` (delete the example); own extra files in `src/` are fine. Don't change kit.js, hooks.js, bake.js, load.js, viewer.js or anything outside your folders. Don't install packages.
- Centimetres, real size, y up, stands on y = 0, front towards +z, centred on x and z. Stay inside the largest size you were given.
- `createObject()` returns `{ name, root, parts, teardown: null, look }`. No lamps, no instanced meshes. At most 5 draws, a machine 7: join pieces with `add(part, [geos], material)`.
- Surfaces come from code: `DataTexture` (there is no `document` in the tests), at most 512 x 512, colour maps with `SRGBColorSpace`. Never the photo as a texture. No logos, no text.
- Shader effects only by the `hook` names that exist: `thin` for leaves and cloth, `glass({ edge })` for clear glass.
- No light, shadow or dirt of the photo painted in. A colour is the colour of the surface: usually a little lighter than in the photo. Material colours stay at 1 or below, or baking darkens them.
- Copies differ: size, lean, turn and colour from `random(seed)`.
- A pattern must stay calm from 3 m away: weave, grain and stains wider than a few threads get a quarter of the contrast you would give them up close.
- Build time under 5 seconds. Make noise tables once, outside the function that runs for every pixel.

## What people miss when they say "it lacks something"
- Shine: varnish, waxy leaves, glazed cups 0.25-0.45 roughness, polished metal 0.1-0.25, brushed metal 0.3-0.45. Steel is light grey, not dark; the scene gives it something to reflect.
- Cloth: 2-5 real creases and a dent where someone sat, in the shape itself. A thread pattern alone looks printed.
- Edges: every edge is a little round (0.1-0.4 cm) and catches light. Straight edges stay straight; no wavy grain along them.
- One or two traces of use: a turned corner, a loose end, a worn edge, a coffee splash.
- Grain and leaf veins: quieter than you think. Light veins on dark leaves differ by 10-15 %, not 50 %.

## Plants
Start at the soil: no pot, no earth. Every leaf is a real curved shape with outline, fold, droop and a slightly wavy edge: 40-150 triangles for a large leaf, 6-20 for a small one, no flat crossed cards. One drawn leaf texture per species plus a matching normal map. Leaves face the light and the viewer; old ones lower, larger, darker. Leave holes: a real plant is not a ball.

## Beds, pots, anything with earth, sand or water
The ring closes all round, also against a wall. Earth is no smooth sheet: a point every 3 cm, lumps, bark in drifts, dead leaves, all set on one `ground(x, z)`; name the part `soil` (or `dat`) so that the check finds it. Leave the scan to the page.

## Way of working, with few tokens
1. Look at the crops and the key photo once. Write 5-10 lines in `parts.md`: part, size, count, colour, seen or guessed. Count what can be counted (posts, levels, slats) in the photo, not from memory.
2. Build, `bash ../look.sh <id> "<view like the photo>" "<other side>" "<close-up>"`, open `sheet.png`. Name the 3 worst things and fix them. At most 4 rounds per object: outline first, then arrangement, then surface.
3. When it is right: `bash ../look.sh <id> bake ...`, then open `baked/compare.png` once; the bottom row must look like the top row.

A passing test says nothing about beauty: look before calling it finished, and say honestly what stayed weak. Don't run speed.sh, measure.sh, review.sh or gate.mjs; the main session does that for the whole scene. Don't publish anything, don't start servers.

## Report, at most 12 lines
For each id: size, triangles, MB of `baked/object.bin`, what is guessed, the weakest point you saw.

## When people walk through the room or take things in their hand
- All sides are finished: back, underside, inside of open things. Nothing is a bare box or a plain cylinder.
- Your object is photographed from as near as a visitor can come and judged by someone who doesn't know who made it; under 7 of 10 it comes back. Plain faces and black holes fail by measurement.
- Look at 2-3 photos of a real one before building (`references/photos.md` of ende; for measuring and looking only) and write in `spec.md` which. "No photo" is only an answer after searching.
- In the room it is darker than on your stage: copper, brass and bronze metalness 0.7 with a light colour (#cfae8c, roughness 0.3; pure metal turns black), black metal #4b4541 with 0.25, base colours not below #3c3835, inside of sinks and niches light.
- **Nothing goes through anything else**: `npm test` and baking measure it (`clash.mjs`). Repair the shape; `joins` is only for real joints, with count and reason, and is read by the main session. How: the building guide of `ende`.
- **The bar is the coffee cup** `assets/bar/cup.jpg` of the `ende` skill (its folder stands in `things/.object-3d`): look at it before building, and beside your own close-ups after. At most 20 % bare surface is measured.
- Before building, list at least 10 separate real parts per metre in `parts.md` (screws, feet, seams, hinges, spouts, rims, cords ...) and build them as shapes, not as a drawing on a surface.
- No letters, numbers or brands, also not on menus, books, clocks and machines.
- Thin clear glass: `glass({ edge: 0.4 })`. What glows by itself: `emissive` on its own part. The page adds the finish of cloth, varnish, steel and leaves; don't imitate it.
- **Done means: through the gate.** `review.sh`, two rounds, then `gate.mjs check`. It writes `gate.json`; the scene (`sources.mjs`) asks for it, also for one that stands far away; the library takes it along and says when it is missing.

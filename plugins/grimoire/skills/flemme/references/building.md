# How the head is built, and how to change it

## Contents
Order of steps · The one rule · A new shape · Something on the skin · A new hairstyle · Glasses, earrings, hats · Eyes · Speed and size

## Order of steps
| step | file | makes |
|---|---|---|
| 1 | `head/1-take.py` | base head and eyeballs out of the bundle |
| 2 | `head/2-map.py` | skin map with a magnifying glass over the face: about 100 pixels per cm at 4096 |
| 3 | `head/3-paint.py` | colour, relief, gloss |
| 4 | `head/4-shapes.py` | blink, smile, jaw ... |
| 5 | `head/5-out.py` | sculpts, computes shadowed hollows, writes `head.bin` |
| 6 | `head/6-hair.py` | lashes, brows, stubble, down, hair |

`./make.sh <n>` runs from step n. 3, 4+5 and 6 run side by side. Logs are in `data/*.log`.

## The one rule
All places (lips, brows, hairline) are found on the **base head**, in cm: x to the person's left, y up, z to the front. Eyes (±3.59, 31.0, 11.6), mouth y 23, tip of the nose y 26.6 z 16, chin y 19, ears x 8-10 y 26-33. `sculpt()` in `head/c.py` is applied only on the way out. So paint and hair keep fitting every face. Never put sculpted points into steps 3, 4 or 6.

## A new shape
Add a line to `sculpt()`: a soft bump `g(centre, size)` (`gs` for both sides) times `k('name')`. Keep bumps wider than 1.5 cm: narrow ones make creases (a chin that changed within 3 cm gave a pinch under the mouth). Let changes on the head fade by `headw`, or the neck is pulled along.

## Something on the skin
In `3-paint.py`: a mask from the coordinates, `mul(mask, (r,g,b))` for colour, `H+=` or `H-=` in cm for relief, `ro` for gloss. Give every border a little noise (`Xw,yw`). Pores are 0.005 cm deep, lines 0.006: more looks like leather. A scar needs all three: paler, shinier, 0.01 deep.

## A new hairstyle
A function in `6-hair.py` that ends in `add(threads, width, 2, root, shade)`. Start from `loose()` (falls) or `gathered()` (pulled to a point). What makes it hold:
- roots from `roots(scalp_place, N)`; the painted scalp uses the same `scalp_zone`, or shaved patches show;
- each step: wanted direction mixed with the last one, then `lying()` keeps it outside the head;
- `hug` pulls it to the skull until below the ear, or it stands off like a tent;
- length by `cut()` at a height, not by equal lengths;
- `locks()` at the ends, finer hair at the hairline, a few strays.
It prints how many threads never arrive. A few in a hundred are normal for a bun; long hair resting on the shoulders counts too.

## Glasses, earrings, hats
Build them with the `ende` skill as objects, then add them to `H.inner` in `src/main.js` so they follow the head. Under a hat, lower `lift` or the hair comes through.

## Eyes
In `src/head.js`: the iris lies behind a clear bulge and light is bent on its way in; the lids shade the ball; a line of tears lies on the lower lid. Lid shapes turn about the eyeball, which is why nothing within 2 mm of it may be sculpted.

## Speed and size
A draft head is about 45 MB before packing, mostly hair. For a scene: store places in 16 bits and hair as small steps in 8 bits, compress with meshopt and gzip, final skin 4096 for colour and 3072 for relief. That took one finished head and hands from 27 to 9 MB. Fewer, wider hairs from further off; no hair of the skin (kind 4) in a scene. Test on the weakest device named in the brief: 100,000 threads are heavy for phones.

## Blender transfer

Preserve the web shader as the reference. On a dedicated colour-only Principled copy with the original UVs, use scripts/blender_skin.py and call skin_maps(obj, normal, gloss, grain) for the face. Use repeats=25, hand=True for hands with the same packing as the web hand shader. The green channel is roughness, blue masks face pores and inverted red masks hand pores. Check this against the actual source shader before use. Preserve garment textures separately. Check the saved file at face and room scale under unchanged lights. Record any approximation of eyes, strand shape or animated expressions.

If skin reads flat with the maps restored, inspect the face at close range and compare the original occlusion attribute. Use cavity(obj, values) only on unchanged vertex order when the solver misses small folds. It attenuates base colour as an approximation, so inspect for double shadows. For a plain sweater copy use knit(obj, yarn) with a red-channel knit texture. Without a map, the procedural version approximates microrelief at the given pitch in metres. Check for shimmer at room distance. Inspect eyes and hair separately from skin.

Preserve UVs even when the draft uses a constant colour. If the export lacks them, restore corner UVs from the original indexed geometry only after verifying identical vertex order and topology. Otherwise re-export. Verify the knit pattern around the neck and at oblique angles.

For a static Blender preview with plain spherical eyes, eye_surface(eye, target) places iris and pupil on one continuous surface. Give both eyeballs the same world-space target after updating transforms. Remove any temporary floating iris discs. Check the turned head at an oblique angle for sideways drift. Retain the original refractive shader and gaze rig in animated delivery.

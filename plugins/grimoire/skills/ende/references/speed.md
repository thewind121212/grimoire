# Speed: opening, turning, slow computers

## When
Build and correct the look on the draft. Bake once it is right, then test the speed, then the quality gate. After every later change: bake, speed, gate again.

## What baking does
`bake.sh` runs `createObject()` and the contact shading once, in a browser on this computer, and stores points, triangles and pictures in `baked/object.bin`. The page only reads them. It also
- joins points that are the same and drops triangles whose loss moves the surface less than 1/7000 of the object's size (0.02 mm on a cup),
- keeps every point where the colour changes sharply,
- adds a much shorter list of triangles for computers without a graphics card,
- stores drawn surfaces as WebP.

`build.mjs` uses the baked shape as long as nothing in `object.js` or `kit.js` changed, and says `DRAFT` otherwise.

## What the page already does by itself
Guesses the computer's strength, measures ten pictures and lowers the sharpness at once if they are slow, shows a sharp picture when it rests, draws glass in one pass, leaves out hidden inner parts, and draws nothing while nothing changes.

## It looks different after baking
| Seen in `baked/compare.png` | Do |
|---|---|
| A colour line has teeth, a small shape is gone | `add(part, geo, material, { exact: true })` for that piece |
| An effect is missing | It is a shader written on the material: move it to `src/hooks.js` |
| Drawn surface is blurred | Draw that picture larger |

## Still too slow
Work on the line that `speed.sh` names, one change at a time, and measure again.
- **Opens slowly though baked**: too much data. Fewer or smaller drawn pictures (1024 is enough for most parts), fewer triangles.
- **Turns slowly**: what fills the screen costs most. Look for patterns computed per screen point (wood, clouds, steam): draw them once into a picture. Then real glass, then triangles.
- **Things that move by themselves** (steam, drops, flames): 30 pictures a second is enough, and stop them when the computer is slow.

## Measured
A coffee glass, on an imitated slow laptop: draft 5.1 s to open, baked 1.2 s. Without a graphics card: 12.5 s and 0.5 pictures a second before, 3.1 s and 18 after. The limits are 3 s and 6 s to open, and 8 pictures a second without a graphics card. These are imitations; ask the user to try their weakest device.

## A project from an older version of the skill
It has no `bake.mjs`. Make a new project with `new.sh` and copy `spec.md`, `parts.md`, `photos` and `src/object.js` into it. Own changes in `viewer.js` have to be carried over by hand.

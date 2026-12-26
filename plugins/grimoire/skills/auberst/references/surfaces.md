# Real surfaces: wood, cloth, earth, leaves

Surfaces drawn by code look like plastic from 1 m. These layers lie over the baked object (`page: live`), without baking again. Values that worked: the materials guide, start there.

## Photos: `finish.real`
```
"real": { "wall-right": { "photo": "walnut", "k": 0.9 }, "sofa": { "photo": "velvet", "k": 1.5 } }
```
| Photo | Goes on | Useful |
|---|---|---|
| `walnut` | what is wood-coloured in the object; grain runs upwards | `k` 0.85-0.9. `keep` 0.35-0.6: how much of the object's own light and dark stays. `tone` 0.8 darker. `board` `[width, start, 'x' or 'z']` in cm, the direction the wall runs in: every board its own piece, shade and joint; needed for walls and round ribs |
| `walnut-calm` | the same with quiet grain: walls, cupboard rows | `tone` 0.84, `keep` 0.75 |
| `velvet`, `linen` | everything in the object: only things nearly all cloth | `k` 1.2-1.5 |
| `soil` | by itself on dark earth in small pots; beds and planters: the earth guide | |

`finish.plaster = { "wall-front": 0.6 }`: a photo of plaster on all that is neither wood nor metal.

**Choose wood by the key photo**: veneer beside a crop at the same size, compare shade and grain. Lively grain on whole walls looks cheap. One wood photo on at most two large surfaces; doors a shade darker than the wall.

**Another surface**: a seamless top view, CC0 (Poly Haven, ambientCG), 1024 or 2048 wide, as `photos-real/<name>.webp`, a line in `photos-real/CREDITS.md`, its real width under `PHOTO` in `src/live.js`. Cloth in grey. Look at it first: "wool" may be a loud pattern.

## Plants: `finish.leaf`
By itself on every kind with plant, fern, tree, palm, flower, grass, bamboo, ivy or hanging in its name; `{ "kind or id": 0.6 }` weaker, 0 off. It can't cure shape: round leaves need 28 or more points round the rim.

## Learned
- Metal: light colour #cfae8c, metalness 0.7. At 0.35 bronze is orange paint, at 0.9 with a dark colour black. Beside wood it needs another lightness: a brass rail on walnut disappeared, a black one shows.
- A black side on finished metal: `finish.metal: { "id": [0.55, 0.45] }` = `[metalness, roughness]`.
- A long bare wall stays bare however good its wood: pictures, a shelf, a real mirror.
- Bumps from noise: limit the slope, no mask in the height, or its edge flashes white.
- Ribs: a dark strip behind, a profile at the lower end, `board`. Grain direction from the flat normal, never the smooth one, or dashed lines appear.

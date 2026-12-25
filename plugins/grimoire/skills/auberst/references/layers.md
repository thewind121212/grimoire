# Surfaces in layers

One picture on a wall is wallpaper. A real surface is a stack: the material, how it was put together, how it was used, what lies in its corners, and the room mirrored in it. `src/layers.js` builds that stack for walls, floors, frames and doors made by code. Scans are packed in `assets/surfaces/`; proven recipes for a wooden house: `assets/materials/wooden-house-skin.js`. Pages with `"page": "live"`: layers 4, 5 and 7 are on every object by themselves (`finish.wear`); scan and joints come from `finish.real`.

## The seven layers, in this order
| Layer | Setting | Without it |
|---|---|---|
| 1 Scan: colour, slope, roughness of one material | `photo`, `scale`, `tint`, `keep`, `relief` | plastic |
| 2 Joints: boards, tiles, mats, rails, with bevel | `board`, `tile`, `mats`, `rails` | wallpaper |
| 3 Every piece its own cut and shade | `tone`; `boards` in the scan | the pattern repeats |
| 4 Gloss that varies | `rough`, `vary` | one dead shine |
| 5 Use: feet polish the ways, hands dull the doors, fine scratches | `polish`, `hands`, `scratch` + the wear sheet | a showroom |
| 6 Corners: soft contact shadow, a little dirt, dust where nobody walks | `dirt`, `dust` + the wear sheet | things float |
| 7 The room itself mirrored, put right for where its walls are | `roomProbe`, `room` | nothing belongs together |

Layer 7 changes most for the least work: hobs, taps, polished concrete and window glass come alive at once.

## Do it
1. Put each large surface of the key photo beside the scans **at the same scale**. Knots, trowel strokes, width of boards must fit; colour is set by `tint`, so choose by pattern.
2. Copy the needed files of `assets/surfaces/` with `surfaces.json`. Another scan: CC0 only, `node scripts/surfaces.mjs <scans> <out>` after adding a line to its list, and a line in CREDITS.md.
3. One recipe per kind in a file of its own. The first uv of the mesh is in cm, grain along v.
4. Wear sheet (`assets/materials/wear.mjs`): same layout as the light pictures, three times as sharp; walking ways are worked out from doors and furniture.
5. After objects have loaded: `compileAsync`, then one room per frame with `roomProbe`, all shown together. Then `seat(material, room, lib)` on every finished object.
6. Photograph six rooms by day and in the evening before and after, same places. Look at each at full size.

## Learned
- **Grain follows the timber.** Posts stand, rails lie, the edge of a wall has boards running up it. Boards lying across a door jamb are seen at once. Posts and beams are solid timber: no board joints.
- **The user's words beat the scan.** Walls wanted "matt like paper": `keep` 0.13, `relief` 0.3, so the trowel is only felt.
- Wear is a whisper. If a visitor can name the scratch, halve it. A lived-in house is not a dirty one.
- `keep` 0.7 for wood, 0.2-0.3 for concrete and tiles. Higher looks like crushed ice on floors.
- Baked light already holds the soft light of the room: the room picture may add only shine to those surfaces, or everything turns pale.
- A wooden room dyes everything in it brown: ease the colour of the soft light by a quarter.
- Glass is blended after the picture has been turned to screen colours, so its shine needs about a sixth of the usual strength.
- One size for all room pictures and for the first stand-in light. Two sizes made every program be built twice: 1.7 s of standstill at the switch to evening.
- Contact shadow never fully black (0.4 at least): behind a tub it made a black halo.
- Draw one more picture when everything has come to rest. On a busy computer single pictures came out with parts of a stair missing; the next was always right. The cause was not found.
- Compare speed with the page before, same places, nothing else running.

# plan.json

Centimetres. x right, y up, z towards the viewer; `at` is the middle of the underside; `turn` in degrees, seen from above against the clock. Ground at y = 0.

## Fixed pieces: `boxes`
`{ "id", "name", "at", "size": [wide, high, deep] }` and optionally
| Key | Meaning |
|---|---|
| `floor: true` | People stand on it; may touch anything. `tile: 40` draws a grid |
| `roof: true`, `front: true` | Hidden from above |
| `outside: true` | Seen through windows; doesn't count for the size of the scene |
| `glass: true` | Lets daylight in |
| `side` | `back`, `front`, `left`, `right`: which wall it belongs to |
| `grey: "#aeb4b1"` | Its shade in the grey style |

Anything that isn't a box is an object or belongs to step 6.

## Slots
`{ "id", "name", "at", "turn", "size": [wide, high, deep], "accepts": ["table"], "put": "wood-table" }`
- `size`: the most an object may take up. `accepts`: kinds, any word, the same as in `plug.mjs`. `put`: left out while empty; may name an object not made yet.
- `on: "table-1"`: stands on that slot, `at` counts from the middle of its top. `by: "table-1"`: may reach under it, as a chair does. `hang: true`: `at` is the point it hangs from.
- At `turn: 0` an object faces z, the viewer. A chair stands on the far side of the table and looks at it.
- `soft: true`: may touch others (plants, cushions). `scale: 0.8` or `[x, y, z]`.

`shapes`: what a kind is solid of, boxes `[x, y, z, wide, high, deep]` from its foot: `"shapes": { "table": [[0, 70, 0, 75, 6, 75], [0, 0, 0, 9, 70, 9]] }`. Then a chair may stand under the top, but not in the leg.

## Paths and cameras
- `paths: [{ "id", "y": floor height, "points": [[x, z], ...], "width" }]`: free from ankle to head.
- `cameras: [{ "id", "name", "from", "look", "fov" }]`: 4-6 at most; one as the key photo, one sitting, one close to the main object. `"stand": false` circles round its object. `start: [x, y, z, turn]`: where walking begins.

## Measuring from one photo
1. One thing of known size near the main wall gives cm per pixel **at that depth only**; compare the same thing at two depths.
2. Write 8-13 clear corners at different depths into the key camera as `photo.points`, run `match.mjs`. One bad point: that size is wrong. All a little bad: the depth of the room is wrong.
3. What no photo shows is a guess; write it down as one.

Good: lines along the edges in `overlay.png`, average under 1.2 % of the picture's width. Eye heights over 2 m happen.

## Usual sizes in cm
Table 72-76, seat 45, chair 78-85 high, Vietnamese street stool 25-35 with tables of 45-55. Cafe table 60 x 60 for two, 120 x 70 for four; 60 wide per person. Guests' path 70-90, waiters' 90-120. Chair pulled back 45-60. Door 200-210 x 80-90, counter 105-110, eye 160.

## How it is seen
`"cover": "full", "move": "spots", "time": "evening"`
- `cover`: `one`, `half`, `around`, `full`. The check names directions, ceiling and floor where nothing was built. A garden: `"openSky": true`.
- `move`: `spots`, `walk`. `time`: `day`, `evening`, `night`; evening and night need a lamp, day a way in for light.
- `node check.mjs detail`: how near people come to each kind.

## Turned from outside, walls cut
`"view": "above"` opens with it. Walls in the way sink to `"cut": 22` cm, the ceiling is gone.
- Every box of a wall gets its `side`, windows and doors too; a wall with openings is several boxes.
- A slot with `"wall": "right"` goes with that wall (pictures, shelves, tall plants before it); `"top": true` or `"hang": true` with the ceiling.
- After `node build.mjs`, `?still&style=grey&doll=<degrees>` gives a picture; look at four, 90 degrees apart.
- The room object needs the same pieces: one per wall, ceiling, floor.

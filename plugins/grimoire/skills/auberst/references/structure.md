# Structure: the building before any object

Written after a house with good objects whose user called the scene bad: "the logic of the structure, the walls, the sizes". Its plan was loose boxes. Nothing knew what a room or a door was, so doors were missing, walls had 14 thicknesses, a clock hung in a doorway and the stair ended in a closed shaft, while every check said OK. The architect's drawing lay in the project and had never been laid over the walls.

**No furniture, no light, no materials until `node structure.mjs` says `STRUCTURE OK` and the user has approved the empty house.** A street corner or a garden without walls needs only its levels, ways and outlines.

## Order
1. **Find a drawing.** Search for a floor plan and section of the place (architect's page, magazine). Look at every picture; plans are often the last ones. None: draw one yourself from the photos and show it to the user first.
2. **Scale.** Two written sizes that agree, or the usual door and tatami sizes. Enter 6 or more clear corners, spread over the whole drawing, under `drawing.points`.
3. **Rooms**: name, use, floor height, ceiling, outline. A corridor and a landing are rooms.
4. **Walls** by centre line, 2 to 4 thickness types in all. Slanted wings keep their exact angle.
5. **Openings**: every door, window and passage belongs to a wall and names the two rooms it joins. Enlarge the drawing 3-4 times: an arc is a hinged door, offset thin lines a sliding one.
6. **Stairs** lead from a room to a room that exists. Steps x rise = the height between them. What one sees through the opening above is built too.
7. **Heights** from at least 3 photos taken in different rooms: door heads, sills, ceilings, beams. One matched photo proves one room only.
8. **Ways**: how people walk from the entrance to each room, 80 wide or more, before any furniture.
9. **Use beats the drawing** (next section): doors, aisles and size are judged by how one lives there.
10. **Furniture by purpose**: first what the drawing shows, then what the room needs to be used. Each with `why`.

## Use beats the drawing
Written after a user opened the approved plan and saw at once: the house is tiny and the store-room door opens into the kitchen island. The check had found the door; it had been waved through with "so in the drawing, misses by 5 cm".

- **Doors.** No leaf touches furniture, a wall, a stair or another leaf, and no open leaf stands in front of another door. Hits: open it into the other room, change the hinge, else a sliding door. Small rooms: outwards only if nothing passes there.
- **Room to move.** Ways 80 or more. 100 beside a kitchen line or island, also behind the seats. 60 behind each chair, 35 to 45 between sofa and table. The checker measures these except the sofa.
- **Not to be waved through:** `swing`, `covers`, `in-swing`, `in-doorway`, `aisle`, `chair-room`, `free-way`. "The drawing is so" or "misses by 5 cm" do not count. Only the user's own words do, in `"user"`; never write those yourself.
- **A true small house feels smaller on a screen.** Below about 80 m2 for a ground floor, or with several of these findings, tell the user before furnishing: the real size and what is tight, and offer a roomier version. "As close as possible" means the look, not a house one cannot use.
- **Making it roomier.** Keep the measured file (`real-size/`). A small script multiplies outlines, walls and openings by 1.2 to 1.3 and lifts ceilings a little. **Furniture, doors, steps and counters keep real sizes**; each piece is placed anew from its wall. Say on the page that it is wider than the real one.
- **Everything that stands needs a slot.** A table drawn only in the 3D code is seen by no check.
- **Look at the 2D plan yourself**: follow each door arc with the eye, then walk entrance, kitchen, toilet, bed. Do it before the user does.

`source` says where each size comes from: drawing, photo, article or guess. Tell the user the guesses.

## Commands
```
node structure.mjs            # rooms closed and reachable, doors in walls, swings free, no leaf before another door, thicknesses, stairs -> STRUCTURE OK
node structure.mjs overlay    # walls, doors and objects over the drawing -> review/structure/overlay.png
node structure.mjs arch       # a proper 2D plan with ArchLang, and its own checks -> review/structure/plan.png
node structure.mjs boxes      # walls cut around their openings, floors, ceilings -> boxes for plan.json
node structure.mjs things     # with plan.json: everything stands in a room, not in doorways, swings or ways; 100 cm round the kitchen
```
`boxes` in plan.json come from this file; correct `structure.json`, never the boxes. Look at the overlay yourself: numbers miss a door drawn on the wrong side.

ArchLang (MIT) is optional: `npm install --ignore-scripts @chanmeng666/archlang` in the project.

## structure.json
Centimetres, the same axes as plan.json: x right, z towards the viewer (down on the drawing), y up. Ground floor = 0. Everything has a name, a size and a source.

```json
{ "name": "...",
  "drawing": { "image": "photos/14.jpg", "points": [ { "px": [475, 485], "at": [-45, -240], "what": "outer corner back left of the block" } ] },
  "types": { "outer": 18, "inner": 14 },
  "levels": [ { "id": "ground", "floor": 0 }, { "id": "upper", "floor": 232 } ],
  "rooms": [ { "id": "living", "name": "Phong khach", "level": "ground", "uses": "living", "floor": -38, "ceiling": 220, "outline": [[x, z], ...], "source": "drawing" } ],
  "walls": [ { "id": "w-back", "level": "ground", "type": "outer", "from": [x, z], "to": [x, z], "foot": 0, "top": 220, "finish": "plaster", "side": "back", "source": "drawing",
     "openings": [ { "id": "d-toilet", "type": "door", "kind": "sliding", "at": 120, "width": 77, "sill": 0, "head": 205, "joins": ["hall", "toilet"], "hinge": "left", "swing": "toilet", "source": "drawing" } ] } ],
  "stairs": [ { "id": "s1", "from": "living-hall", "to": "landing", "outline": [[x, z], ...], "steps": 13, "rise": 17.8, "going": 22, "width": 75, "source": "photo 7" } ],
  "free": [ { "id": "way-1", "points": [[x, z], ...], "width": 80, "why": "entrance to kitchen" } ],
  "accepted": [ { "rule": "...", "id": "...", "why": "the real house is so: photo 11", "user": "only for rules of use: what the user said" } ] }
```
- `from`/`to`: the wall's CENTRE line. Thickness comes from its type; a wall with another one needs `"thick"` and `"why"`. Few types: a house has 2 to 4.
- Opening `type`: `door`, `window`, `opening` (no leaf). `kind`: hinged, sliding, pocket, double, fixed, casement. `at`: cm along the centre line from `from` to the middle of the opening. `sill`/`head`: height above the level's floor y (not above a lowered floor).
- `joins`: the two rooms a door or opening connects; `outside` is a room name too.
- `ceiling`: a number, or `"roof"` for an open slanting roof.
- `source`: `drawing`, `photo <n>`, `article`, `guess`. A guess is allowed, never hidden.

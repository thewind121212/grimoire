# Garden, street, hillside, view: every thing in it by ende

A cafe had 60 kinds made with `ende`, and round it a garden typed by a script in one go: ten-sided stones, lamps floating 10 cm above their posts, flowers without stalks. It passed every check, because the whole garden counted as one object with one "yes". The user called it lazy, and was right.

**The rule: whatever has a name of its own is an object of `ende`, near or far, large or small.** Stone, post, lamp, bush, tree, bench, fence, house on the other hill, greenhouse, car, boat. "Nobody comes near", "it is only the background" and "it is only a picture" are no reasons.

A script may make only bare surfaces: sky, ground, water, road, wall. A script may **place** things, never draw them.

## Before building
Write the list into `spec.md`, `outside:`, and show it to the user with the other objects: every kind, how near a visitor comes, how many, where it comes from. Usual ones: ground cover, 2-3 trees, bushes, flowers, path, fence or wall, lamps, neighbouring houses, far trees, far houses.

A kind from elsewhere (a downloaded tree, the user's own page) needs the user's yes for **that kind**: `"garden/leaves": { "from", "why", "licence", "ok" }` in `sources.json`. One yes for "the garden" does not count.

## How fine
| Distance | Object |
|---|---|
| visitor can touch it | like the cup, 3-5 different ones of each kind |
| up to 30 m | full object, lighter version (`few`, or the middle one) |
| beyond, seen for itself | far version of an object of `ende` |
| only in the picture of the distance | **the object itself stands in the Blender scene the picture is taken from.** No boxes with a red roof |

So distance changes the version, never the maker. A far house still has eaves, window frames, a door and a chimney; they cost nothing in a picture.

Ground, lane, beds and pots: the earth guide. A valley, hills or a town: the far guide (`far.mjs`). One yes for "trees" is not enough either: each kind goes through `ende`'s gate, and `sources.mjs` asks for its record (`gate.json`).

## Placing
`blender/place.py` reads finished objects: `load`, `cut`, `put`, `join`, `axes`, `yaw`.
- **Measure what a thing stands on.** A lamp stands at the top of the post as it was baked, a post 15-20 cm in the ground, a stone lies with the slope and sinks 1-2 cm. No height typed from memory.
- Joints are real: the lamp has a foot plate and screws, the rail goes into the post.
- Everything that grows has its stalk down to the soil, also a daisy 2 cm wide.
- No two alike beside each other: other version, turn, size, lean.
- After every new bake of an object, place again and work out the light again.

## Say what it is made of
`things/<id>/made.json` beside the baked file, every part named:
```
{ "ground": { "surface": "ground", "shows": [] },
  "sky": { "surface": "sky", "shows": ["far-house", "pine"] },
  "posts": "log-fence", "iron": "garden-lantern", "bush-*": "hydrangea" }
```
`shows` names **everything that can be recognised in the picture**; each needs its object. Leaving something out is telling the user something untrue: open the picture, count what you see.
```
node sources.mjs     # opens every thing put together by a script; names each part ende did not make
node floats.mjs      # follows what touches what down to the ground; names what hangs in the air
node rims.mjs        # beds and water: closed all round, stems in the earth, a scan on it
```
Both after each round, before the light, and again in the final check. `held.mjs` knows only whole things in slots and sees nothing of this.

## Look
```
node out.mjs          # finds every open direction from every place; day, evening, down over the edge, the distance enlarged
node out.mjs check    # after you looked and wrote down what you saw
```
Most of what the user disliked about a finished cafe was seen from inside, looking out, while all other checks passed. So this comes with the first rough garden, not at the end, and the user sees `review/out/sheet.png` **before** the long picture is worked out. Put a real photo of such a view into `photos/out.jpg`: it stands beside yours. One button on the page faces out.

Then look at each kind from as near as a visitor can come. Beside a thing from inside the room: would the same person have made both? The weakest one goes back to `ende` first.

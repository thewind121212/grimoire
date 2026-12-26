# Trees, houses, greenhouses

## A set
Trees, houses and stones are never alone, and two alike side by side are seen at once. Make 3-5 different ones in one project, each a part, side by side with a gap of about one tenth of their width: `return { ..., parts: { 'house-1': g1, 'house-2': g2 }, set: true }`. The limits then count for each. `?only=house-2` shows one; `review.sh` makes `set.png`, every one alone. Too wide a gap makes all of them tiny in the pictures.

`far: 60`: nobody ever sees it from nearer than 60 m. Inside one such thing collisions are not measured, and it can't be put into a room. Never write it to silence the test: something in a garden is near.

Helpers in the template: `src/bag.js` (thousands of loose triangles in few meshes: `Bag`, `box`, `beam`, `grid`, `at(x, y, z, turn, fn)`), `src/noise.js` (`noise`, `fbm`, `step`).

**Names of materials**, `mat(..., { name: 'leaf' })`, are read by the far view: `leaf`, `needle`, `grass` let light through; `window`, `lamp`, `film` shine in the evening.

## Tree
Took three rounds: bare sticks, then too heavy, then right. Look at a photo of this kind for its outline **before** the first line of code.
1. Trunk: a curve, never straight; thinner towards the top by a formula (`(1 - h) ** 0.8`); thinner than you think, a pine of 20 m has 35-45 cm.
2. Branches turned 137.5 degrees on, longer below than above (pine) or longest in the middle (broad crown); every one bends, droops at the end, starts **inside** the trunk. A few dead ones low down.
3. Leaves sit on twigs of the last order, in tufts of 20-40, not evenly in a ball. A crown has holes to look through and an uneven edge.
4. Bare? Wider needles and more tufts, not more needles in a tuft. Too heavy? Fewer needles, each a little wider. 15,000-70,000 triangles for a far tree.
5. Colour: older leaves inside darker, young tips lighter and yellower, some brown. From below the light comes through.

Bushes: 5-9 stems from one foot. Banana: 6-9 leaves torn along the ribs, dry ones hanging. Grass: tufts, blades bent, never a plane with a picture standing upright.

## House
- Walls sit on a visible base; the roof reaches 40-70 cm beyond them, with a board along the edge, a gutter, a ridge of its own tiles. That overhang and its shade make it a house, not a box.
- Tiles are rows with real steps, each row a little different in colour, a few newer or older ones, moss low down.
- Windows lie 8-12 cm deep in the wall, frame, cross bars, sill, shutters or a curtain behind; the pane has its own name (`window`). Doors with a step in front.
- One thing somebody added: a porch, a water tank, washing, a ladder, pots.
- No signs with names or numbers.

## Greenhouse
Steel posts and arches every 3-4 m, film between them that sags a little and has seams, one side rolled up, net at the ends, rows of plants inside. Clamp every computed colour: a value below zero under the eaves gave a black band.

## Look
From where it will be seen, with a photo beside it: a far thing from 60 m (`zoom` small) **and** from near. The marks beside the cup count for what can be seen from there: outline, light and shade, changing colours, nothing repeated.

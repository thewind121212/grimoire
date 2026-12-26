# Alive, not only correct

Written after a house whose lines matched the photo to 3 px and which the user called "super bad, pale, no life" beside a living room and a garden cafe they love. Measured side by side:

| | The two they love | The lifeless one |
|---|---|---|
| Things for each m² of floor | 1.4 and 3.4 | 0.5 |
| Things under 60 cm | 76 and 68 | 17 |
| Plants where people walk | 19 and 55 | 3 |
| Sun, reflections | sharp sun and 4 mirrors, or very crowded | none |
| Half of the first picture is brighter than | 155 and 108-141 of 255 | 92 |
| First view | sofa, table, window, plants | a black stove in the middle |

It had been built from an architect's photo: tidy, grey sky, nobody at home. Every single object was good. Nobody had asked whether one would like to be there.

## The gate
```
node alive.mjs plan      # before the light round: what is missing on paper
node alive.mjs           # after it: the same, and the pictures measured -> review/alive/versus.png
node alive.mjs picture some.png      # measures any picture
```
Exit 1 and the red DRAFT mark stay until all of it is there. The limits stand in `LIMIT` at the top of the file; don't lower them for a scene. The brightness limits alone are weak (the lifeless room misses only one of five): the list of things and `versus.png` count more. A rule that doesn't fit (a night bar, an empty temple): ask the user, and write **their** words into `review/alive/accepted.json`: `{ "rules": ["plants"], "words": "..." }`. Never write it yourself.

## What to do for each rule
- **signs of people**: `"trace": "a guest stepped out for a call"` on the slot of a small thing; 3 or more, one within 380 cm of every place people stop. A story, not a number: jacket on a chair, glasses on an open book, a half-full cup with the spoon in it.
- **evening**: pools of light with dark between; 4-35% nearly black. Too even: fewer or weaker ceiling lamps, `lampCone`, `lampPower`.
- **lamps off**: half of the picture between 12 and 48, nearly nothing in the light. Too bright: something still shines. Too dark: `lens.dark.light`.
- **close**: the table with most on it, from a chair; `"close": { "from", "look", "fov" }` in plan.json chooses another.
- **sun**: `finish.sun` from the first light round, low enough (height 0.4-0.5 in `from`) to reach 2-4 m into the room, warm `[1, 0.9, 0.74]`. No sun in the photo? Give it one anyway: the user wants the place, not the weather. Take the beam out of `sky`: `"beam": 1.2`.
- **reflections**: the floor first, `blur` 2-3 for concrete and wood; then glass, a table.
- **lens**: `contrast` 0.2, `colour` about 1.05, `bloom` 0.06.
- **real materials**: walls, floor, ceiling and the bare ground and sky outside from free photos (Poly Haven, CC0), not from noise drawn by code; the things standing there are objects of `ende`. Put onto the finished room with `finish.real` or `plaster`, or drawn into the pieces: then name them, `"photos": { "wall-back": "hinoki_planks" }`, and write the same names into `photos-real/CREDITS.md`. Look at 8-12 candidates on one sheet before choosing. Boards: each takes its own board out of the photo. Before baking put the candidate beside a crop of the same surface in the reference photo and answer three questions: as smooth or as rough? the same colour in the shade? the same number of knots, stains, strokes for each metre? (Wrong once: rough hand-trowelled mortar for a polished floor, and 13 very knotty boards repeated 150 times, pushed to orange. The user saw it at once.)
  - Show it in its real size; the source states it. A photo stretched to 1.5 times looks coarse at once.
  - Floors: low contrast, soft clouds a metre wide, roughness about 0.35. Walls of boards: 16 or more different boards, half of them without knots, some turned upside down.
  - Colour: white light first. A warm sun and `lens.colour` above 1.03 turn light wood orange.
- **plants**: large ones in corners and beside windows, pots on tables and sills, something hanging; several kinds. All moving. Most are in the library already.
- **small things**: what was left there a minute ago. An open book, cups, a tray with tea, a throw over the arm, shoes at the door, a basket, fruit, a towel, firewood, a bag. On tables and shelves in use, 2 to 5 that belong together, in groups of different height, none in a straight line; other surfaces stay free.
- **reasons, floor kept free**: see "Placing the things" below. Counts printed as `note` are hints, never add things to reach them.
- **empty places**: a bare side room counts against the whole place, visitors walk there. Make it or close its door.
- **first view**: something soft in front, the light in the middle distance, green behind. Nothing dark or tall in the middle. Stand where one would sit down.
- **light in "first"**: raise `exposure` or `sun` until half of the picture is brighter than 105 and 15% lies in the light, without white patches. A dark room needs a bright window in view.

## Then look
Numbers can be met by a dull room. Open `review/alive/versus.png`: left this place, right the bar, in four rows. Write down the three things the others have and this one hasn't, and repair them before anyone sees it. In the wow gate strangers mark `life`, 8 needed.

## Placing the things
Life is not clutter. Before every added thing ask: who put it here, and why here? (Wrong once: a wall clock in the middle of an open doorway, a bag dropped on the floor, an umbrella stand in the sun, two hanging plants whose cords ended below the roof. The objects were good, the place looked bad.)
- `node apart.mjs` after every change of the plan. A coat over a chair takes the chair's real size, a plant stays inside its planter. `TRY='slot:dx,dz' node apart.mjs slot` tests a move. A real joint gets its reason in `apart.json`, best with the part: `"plant + pot/soil": "rooted in the earth"`, so the pot's wall is still measured; a thing that only stands wrong is moved.
- `node held.mjs` after every change of the plan: a thing on a wall has wall behind it, a hanging one has a ceiling, a standing one a surface. It must say `everything is held`.
- A wall of the reference photo that is empty stays empty. Additions go where people use them: table, shelf, bath, entrance. Colours stay within those of the photo.
- Every slot carries `"why"`: who put it here and what for, in one line ("firewood beside the stove, within reach"). No honest answer: take the thing away. `alive.mjs` fails without it, and when small loose things lie on the floor.
- How many things there are is only a hint. This rule used to be a goal, and a house was filled with 116 things until its user called the scene bad and the objects good.

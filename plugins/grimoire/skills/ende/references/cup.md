# As good as the cup

`assets/bar/cup.jpg` shows the user's phin coffee cup from four sides, very near. `assets/bar/cup.js` is its source: read it for the technique, don't copy its patterns. "Every object as detailed as this cup" is the rule, also for a stool or a bin. Two objects passed as fine before that looked weak beside it (a fan, a speaker): the maker sees the good sides first.

## What it has, and yours needs
| | On the cup | On something else |
|---|---|---|
| Real walls | glass with a thick base and an inside wall, liquid that climbs at the edge | a board has end grain and a chamfer, a lid has a rim and an inside |
| Relief from numbers | pressed sun, birds, teeth on the lid, all from one height function | weave, stitching, cast lettering-free ornament, brush lines, wood pores |
| Changing gloss | scratches and pits are duller than the metal around them | polished where hands touch, dull in corners |
| Several materials | 17 meshes: lid, press, plate, holder, grounds, coffee, milk, drops ... | screws, feet, seams, hinge, cord, felt |
| Something happens | a drop falling, rings on the coffee, wet glass | a lifted page, a crumb, a thread, a ring left by a glass |
| No two alike | every drop and pit from `random(seed)` | every screw turned differently |
| All sides | back, underside and inside are finished | same |

## How to get there
1. Look for 2-3 close-up photos of a real one, not only whole views. Write what is seen into `parts.md`: 8 rows at least, 12-20 are usual.
2. Shapes first, down to 1 mm: whatever changes the outline or casts a shadow is a shape. Below that comes relief.
3. **Relief**: one function `height(x, y)` in cm gives normal map, colour and gloss together (`drawn()` in `cup.js`), so a scratch is dark, dull and deep in the same place. For large plain things `grain()` or a colour that varies per point is enough.
4. One trace of use, one thing not straight.
5. Look from as near as `finish.png` does. Name the three weakest things, repair them, look again.

## What is measured
- **Bare surface**: one flat colour, no relief, no change of gloss. 20 % at most (`node finish.mjs`; the cup has 13). A part that really is plain: `plain: { mirror: 'a mirror is even' }` in what `createObject()` returns.
- **Part sheet**: 8 rows with size and evidence. Something truly simple: `fewer because: <why>` in `parts.md`.
- **Two rounds** at least, five marks of 8 or more beside the cup.

Something only seen from afar (`far: 60`) is measured as a whole, not tile by tile, and its marks count for what one sees from there.

The numbers catch only the worst; `finish.png` decides. Detail that is only noise makes it worse: quiet from 3 m, rich from 30 cm. Stay within the triangle budget: relief costs no triangles.

If something can't reach it, say so and show the user. Only their words let it pass: `accepted` beside the mark, or in `spec.md` the line `finish accepted, user agreed: <words>` or `clash accepted, user agreed: <words>`.

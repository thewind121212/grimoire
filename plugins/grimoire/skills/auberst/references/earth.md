# Earth, sand, gravel, water: ground, beds, planters, pots

A cafe's planting bed was a flat brown sheet with soft waves: orange cloth from 1 m. Its stone edge was two loose boxes; the end at the wall stood open by 17 cm and the earth hung in the air there. Every check passed. The user found it by walking past.

## A bed is a thing of its own, made with `ende`
Ring, earth and what lies on it are one object, never a few boxes added to the floor.
- **The ring closes.** Walk round it in the plan, corner by corner, back to the start: front, sides, the end against the wall, **and a strip along the wall itself**, so that earth touches neither wood nor glass. Corners cut to the mitre, real stones 60-100 cm long, edges a little round, upright joints.
- What stands at its corner (column, post) fits inside the ring; the ring goes round it.
- Earth 3-4 cm below the rim, its sheet running 1.5 cm into the stone.
- **One function `ground(x, z)`** gives the height of the earth. Lumps, bark, leaves, pebbles all ask it, so nothing floats or drowns.
- **Stems stand in it.** Little hill of 1.5-2.5 cm round each stem, foot of the plant 2-4 cm below the surface.

## What makes it earth
| Layer | How |
|---|---|
| scan | `earth` in `assets/surfaces/` (potting earth, 1 mm to a point): `skin` with `photo: 'earth'`, tint about #443931, `keep` 1, `relief` 1.7. A tint any redder turns orange in warm light |
| shape | a point every 3 cm; waves of 20, 6 and 2 cm |
| light and dark | vertex colour: hollows darker, damp patches 30 cm wide |
| lumps | 50 to the m2, 0.5-2.4 cm, same material, half sunk |
| bark | 200 to the m2, 1.5-6 cm, bent slivers with split ends; **in drifts and along the stone**, never evenly |
| litter | dead leaves of the very plants above, a few curled street leaves, pebbles, white grains (perlite) in bought earth |

Pots get the same in small. Other stuff the same way: sand has ripples and footprints, gravel is stones with a scan between them, water needs a bank all round and something to mirror.

## Large ground: garden, lane, yard
Never one coloured picture for all of it: 4096 points over 80 m are 2 cm to a point, a blur. Instead:
- 2-4 tiled scans at 1-2 mm, mixed by their height, so grains of one stick out of the other. Take the large light and dark patches out of a scan, or its repeat shows.
- **Light apart from colour**: light worked out on bare grey ground, 1 cm to a point near, coarser far; lamps in a picture of their own. The page multiplies.
- Edges, wheel tracks, mended places computed for every point: sharp from any distance.
- Along every border something on top: edge stones, pebbles, leaves, grass leaning over.
- Lamp light keeps its hue when strong; cutting each colour off at white turns grass mint green.

## Check
Name the scan in `plan.json`: `"finish": { "loose": { "bed": { "earth": "earth" } } }` (object, part, scan). Then
```
node rims.mjs
```
Every 3 cm along the edge: does something solid stand there, below and above the surface? Does each plant stand in it? Is a scan named? Parts called soil, earth, sand, gravel, water, dat, cat, nuoc are found by themselves; give yours such a name.

**Then look yourself**: from both ends of the bed, from above, and from 60 cm. An open end shows only from its own side.

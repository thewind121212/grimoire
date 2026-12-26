# The distance: valley, hills, village

Objects of `ende` stand in a landscape in Blender; the page gets a picture of it on a ball round the viewer. The land has bare surfaces only. A distance painted by a script was rebuilt four times because it looked flat, blurred, or had light rims; this way it held.

## Steps
1. **Kinds first**: houses, trees, bushes, whatever the photos show, by `ende`, each a set of 3-5 different ones (`set: true, far: 60`). `ende` has a guide for things outdoors.
2. `blender/far_plan.py`, new for every scene; the example is a valley with a village:

| In it | |
|---|---|
| `EYE`, `SUN` | metres; the sun from the side and a little behind the viewer. Against it, everything is shade |
| `THINGS` | folders in `things/`; `far-house` = any of the set, `far-house/house-2` = this one |
| `height(x, z)` | the land; level round the place, then down, then hills, then mountains (`ridge`) |
| `ROADS`, `L.stand` | houses beside roads, on ground made level for them, never two in one place |
| `L.scatter(kind, x, z, chance, size)` | trees by the ten thousand; keep them off roads (`ROADS(x, z) > 3`) and buildings (`L.inside(x, z) > 4`) |
| `SURFACES`, `cover` | up to four bare surfaces, scans (CC0) of 3-5 m, and where each lies |
| `SKY`, `MIST`, `AIR` | a sky picture (.hdr, CC0) with clouds; how thick the air is |

3. Look before the long picture:
```
node far.mjs build            # about 10 s
node far.mjs view             # four sides from the eye, one from high above, 10 s each
node far.mjs view night 0,1.6,0:10,-6,60:25      # a lit window from near; the third number is the angle
node far.mjs pano quick       # try it on the page
node far.mjs pano             # the real one, a few minutes; `pano night` repeats only the evening
```
The bare hole in front (`NEAR`, 24 m) is where the garden goes.

4. Slots as `far.mjs` prints them, `node live.mjs light 128`, `node out.mjs`.

## What makes it good
- **30 points for each degree or more.** 17 looked blurred beside the garden; `pano` gives 34.
- Mist is worked out in the materials. Never add it to a finished picture: every edge gets a light rim.
- Trees up to the mountains: a bare far slope looks like plastic. Beyond 1.5 km the colour of the wood on the land is enough.
- Not every house is awake: `window`, `lamp`, `film` are names of materials that shine in the evening, a share of them.
- People at the fence look **down**. Land that turns its back to the eye is see-through, or its underside shows as a dark band. After changing `height` look there first.
- Too dark by day: thin the trees or raise `GAIN` a little; too blue: `AIR`.
- New distance, new light: `node live.mjs light` again, or reflections still show the old sky.

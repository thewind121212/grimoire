# Light that looks like a photo, and the last judgement

Light kept in points can't be sharper than their distance: fine for a cafe under a grey sky, dull for sun on a stone floor. These settings in `finish` add the rest; all optional.

## Sun
```
"sun": { "from": [-0.74, 0.55, 0.38], "strength": 6.5, "color": [1, 0.92, 0.82], "soft": 1.2, "bounce": [0.6, 0.54, 0.48] }
```
`from`: towards the sun, read from the shadows in the photo. `strength`: 4 gentle, 6-7 strong. `soft`: blur of the edge in cm. `bounce`: what the sunlit floor throws back. Take the sun out of `sky`: `"beam": 1.2, "narrow": 6`. Changed? `node live.mjs light` again. The room must be closed: a gap between ceiling and roof draws a dotted line of light (boxes round the edge of the ceiling).

## Reflections
```
"mirror": [{ "id": "floor", "face": "up", "at": 0, "strength": 4.5, "blur": 2.4 }, { "id": "tv", "face": "front", "strength": 0.7, "blur": 1.4, "deep": 8, "size": 0.35 }]
```
Flat faces only. `face`: up, front, back, left, right. `at`: height or depth if not the outermost point; `deep`: how far behind it the face may lie. `blur`: 0 mirror, 1 polished, 2.5 satin stone. `size`: part of the screen size. Each draws the room again: three or four, strong computers only.

## Lens
On by itself, with three moods (the colour guide). `"lens": { "bloom": 0.05, "from": 1.6, "day": { "contrast": 0.2 } }` corrects single values, `false` switches it off. Very little `bloom`: 0.16 laid fog over the room.

**Smooth edges** need no setting: 4 samples while moving, 8 at rest (`"samples": [4, 8]`). No filter (FXAA, SMAA) over the picture: measured worse. `mirror.js` draws the same way as `lens.js`; change both or neither.

## Velvet, grain, view outside
- `"nap": { "sofa": 0.13 }`: patches of pile; above 0.18 camouflage.
- `"grain": { "wall-right": 0.55 }`: fine fibres on all that is wood-coloured in the object; 0.4-0.55 without a photo, 0.25 with a calm one.
- Outside may have few kinds, but each is an object of `ende` (the outside guide). `assets/things/city.js` paints lights of a town at night, seen from high above; nothing nearer than that (15 s; keep the picture in a variable of the file). `mist` 4600 readable, 2100 drowned. `finish.outside` about 1; 1.5 burns out.

## Order
Sun without lens; exposure, so that the sunlit floor is just not white; `dayLamps` 0.4; mirrors; outside; lens last. Compare at the photo's camera after each. Shade on the floor: `"fine": { "floor": 4.5 }`.

## The wow gate
```
node alive.mjs && node shots.mjs && node edges.mjs     # alive at all? all places; the edges, measured and enlarged
node wow.mjs shoot                   # nine pictures in review/wow/
node wow.mjs check                   # after the judges
```
First look yourself for: a black or empty middle; a third of the picture without detail; something large hiding the moment; one colour family only; steps along window frames and thin lines (`8-edges-enlarged.png`).

Then **two judges who have not seen the project and don't know of each other** (fresh agents if the user agreed; otherwise the user, `"by": "user"`). Give each only this:

> Look at every picture in `review/wow/` at full size, one after the other; 6 is the photo the place was made from, if there is one. Take your time: for each picture first note what gives it away as computer made, then mark. 0 to 10, 10 = the photo, 7 = good, a stranger sees small faults, 5 = clearly computer made. Marks: light (sun, shadow), shine (reflections, metal, glass), colour, materials (from close by), detail, edges (steps, flicker, dashed thin lines; use picture 8), evening (2 and 3; with the lamps off nothing may glow), phone (4; is the room visible behind the buttons?), first (first impression), life (would one want to be there, or is it pale, empty, like a showroom before opening?), bar (picture 9: left this place, right the least the user accepts, in four rows: first view, close, evening, lamps off; 8 = as good, judge the weakest row). Then the 5 worst faults, each with picture, place, what is wrong, what it should look like. No politeness. Open no other files. Write `review/wow/judge-N.json`: `{ "by": "agent", "scores": { "light": 0, "shine": 0, "colour": 0, "materials": 0, "detail": 0, "edges": 0, "evening": 0, "phone": 0, "first": 0, "life": 0, "bar": 0 }, "faults": [{ "picture": 1, "where": "", "what": "", "should": "" }] }`

The lowest mark counts: 8 for light, shine, first, life, bar; 7 for the rest. `check` refuses careless judges, asks for a third when two are more than 2 apart, and forgets marks when the page changes. Repair, new judges, at most three rounds; then the user sees pictures and marks. Only their own words let a low mark pass (`review/wow/accepted.json`); never write that yourself.

**Edges**: 1.0 = no smoothing; limit 0.72. Too high in one view: a line thinner than a pixel, or two faces in one place. Everywhere: the page made itself coarser (`moi.mjs`), or `src/lens.js`. Known: where a wall is cut in the view from outside, edges stay stepped.

## Learned
- Ragged edge: two faces in one place; move one 0.5 cm.
- A setting that does nothing at 12 times the strength is not connected: show the raw picture first.
- Sparkling dots along edges: new values handed to the pixels need `centroid`.
- Something partly lit (a fridge) needs a picture of where it glows (`emissiveMap`), or it counts as a lamp and gets no room light.
- Everything on a table needs its `on`, or the foot of a vase vanishes in the glass.
- Shapes that only mark a lamp: 1 cm small, they show in reflections.
- Light alone doesn't reach 8 (6, 6, 7 after three rounds): what was left was objects, above all the largest piece of furniture.

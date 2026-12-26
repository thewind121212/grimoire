# Reading the photo with the user, before anything is built

**One** message with these five points, in the user's language, then ask which option they want. Build nothing until they have chosen.

## 1. What is in it
Kinds and pieces: "21 kinds, about 90 pieces: 5 tables, 10 sorts of plants ...". Kinds cost work, pieces almost nothing. **Say where every kind comes from** and ask about each one `ende` will not make:
| Source | Advice to give |
|---|---|
| New with `ende` | The usual way: real parts, close-up check. Most work |
| Used again from the library or another project | Good and free; name it, check style and size |
| Quick code | Only bare surfaces: floor, wall, sky, ground, water, road. Never a thing, also not a small or far one |
| Downloaded model | Only if the user wants it: licence, other style, often heavy, no parts. Say which and from where |

Recommend `ende` for everything, also what stands outside and far away. No answer means `ende`, never quietly something else.

## 2. How detailed, by distance
| Score | Means | Triangles | File |
|---|---|---|---|
| 5 | Holds from 30 cm: engraving, bubbles, stitches | 50-150 thousand | 1-4 MB |
| 4 | Real from 1-2 m: weave, grain, single leaves | 10-50 thousand | 0.3-1 MB |
| 3 | Right shape and colour from 3 m | 2-10 thousand | 0.1-0.3 MB |
| 2 | Simple shape, one colour | under 2 thousand | under 0.1 MB |
| 1 | Only seen in the picture of the distance: the far version of an object of `ende`, standing in the scene the picture is taken from | under 2 thousand | in the picture |

Propose a score per zone. Everything on 5 is the usual mistake: 25 kinds make 50-100 MB. One or two heroes on 5, around them 4, the rest 3.

## 3. The hard spots
What is difficult and how it is solved: many leaves, glass on glass, woven chairs, thin cables, warm lamps in daylight.

## 4. What no photo shows
Name each side that is designed freely; offer to wait for photos. Never choose the way of looking so that missing sides stay hidden, unless `cover: one` was chosen.

## 5. Three options, with a recommendation
| | A: a sample corner | B: whole place, beautiful | C: whole place, light |
|---|---|---|---|
| Kinds | 4-6 | all | all |
| Scores near / middle / far | 5 / 4 / - | 5 / 4 / 3 | 4 / 3 / 2 |
| Size, `cover: one` | 5-10 MB | 20-35 MB | 8-15 MB |
| Good for | Seeing the quality first | Showing it | Phones, weak computers |

A whole turn needs up to twice the kinds and size. Limits: 50 MB for `page: live`, 35 MB for fixed places; lower the far zone first. Be honest about cost: 26 kinds, 104 pieces took 6 agents about an hour and 1 million tokens (21 MB).

Into `spec.md`: `detail:` the scores by zone, `result:` the size limit. If the chosen option covers the whole build, put their words behind `wireframe approved:` too, but still show the wireframe.

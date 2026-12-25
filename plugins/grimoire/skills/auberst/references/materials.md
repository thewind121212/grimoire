# Materials that have proved themselves

Materials were the weak point of this skill until the living room v3: surfaces drawn by code looked like plastic from close by. **Start from these values, don't invent new ones.** All settings of that room: `assets/materials/living-room-v3.json`. Change one thing at a time and compare with the key photo.

| Surface | Object is made with | In `finish` | Mark by the blind judge |
|---|---|---|---|
| Wood wall, tall cupboards | brown base, real joints 0.5 cm, some ribbed fields | `real` `walnut-calm`, `k` 0.9, `board` [35-60, start, axis], `tone` 0.84, `keep` 0.75; `grain` 0.25 | 5.5-6: the wood itself is right, empty stretches cost marks |
| Wood furniture, worktop fronts | brown base, handles, gaps | `real` `walnut`, `k` 0.85, `tone` 0.8-1, `keep` 0.6; `grain` 0.4 | 7 and more |
| Velvet (sofa) | seams, piping, uneven folds | `real` `velvet`, `k` 1.5; `nap` 0.13 | 6.5 |
| Woven cloth (chair, cushion, bag) | seams, sagging shape | `real` `linen`, `k` 1.2-1.5 | 7 and more |
| Plaster | nothing special | `plaster` 0.6 | 6-6.5 |
| Bronze, brass | #cfae8c, roughness 0.3, metalness 0.72; bevelled edges | `metal` only where a side turns black | flat strips still read as orange paint: keep them thin |
| Black metal | #4b4541, roughness 0.4, metalness 0.25, never pure black | - | 7 and more |
| Stone floor | soft veins, joints 0.3-0.5 cm, picture 2048 | `mirror` strength 3.2, blur 2; `fine` 4.5 | 5.5: veins still blurred close up |
| Smoked glass | real thickness, bevelled rim | `mirror` strength 2.8, blur 0.4 | 7 and more |
| Leaves, earth | 28 or more points round a leaf | `leaf` works by itself | 7 and more |

## The way to get there
1. Crop each large surface out of the key photo. Put the real photo of the material beside it **at the same scale** and compare shade, size of the grain, shine. Wrong wood is seen at once and no setting repairs it.
2. A sample first: one wall piece, one soft thing, one metal thing, in the light of the room, by day and in the evening. Show it to the user beside the crops, **before** all objects get their materials.
3. Look from 40 cm and from 4 m. From close: fibres and edges. From far: no repeating pattern, every board a little different.
4. Two materials side by side need different lightness: brass on walnut disappears.
5. A new material that got 7 or more goes into this table with its numbers, and its photo into `photos-real/` with a line in CREDITS.md.

Still weak, say so before promising: stone from very close, flat metal strips, long empty walls, glass that has to look the same when opened as in the room.

## Shell of a wooden house
Cedar boards, oak floor, polished concrete, tatami, plaster like paper, deck: ready recipes in `assets/materials/wooden-house-skin.js`, made with the layers guide. Not yet marked by a blind judge.

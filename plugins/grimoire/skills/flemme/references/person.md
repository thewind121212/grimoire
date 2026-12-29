# person.json: every setting

`sculpt` runs from 0 (base head: a lean, neutral adult) to 1; -0.5 to 1.5 works, further tears. Change in steps of 0.2 and look.

| sculpt | 1 means |
|---|---|
| jawNarrow, jawSoft | lower face narrower; corner of the jaw rounder |
| chinNarrow, chinShort, chinForward | pointed; shorter; forward (use 0.3-0.5 whenever chinNarrow > 0.4, or the profile runs away) |
| faceShort | lower face shorter, so the eyes look bigger. Eyes are never scaled: the lids are fitted to them |
| neckSlim | thinner neck |
| noseNarrow, noseShort, noseSmall, bridgeLow | wings; tip up; tip back; bridge lower between the eyes |
| lipFull, lipNarrow | thicker; less wide |
| browFlat, foreheadRound, templeFull | no brow ridge; rounder; no hollow temples |
| cheekFull, cheekBone | soft cheeks; high cheekbones |

`rest`: shapes always a little on. `wide` 0.1-0.3 opens the eyes, `smile` 0.1-0.2 takes the grim look away. A neutral face without them looks angry.

| skin | |
|---|---|
| tone | sRGB of the bare cheek: fair [222,184,164], light tan [205,158,134], brown [150,102,78], dark [104,68,52] |
| blush, underEye, spots | 1 = the base man; young woman 0.8, 0.45, 0.35; lower blush on darker skin |
| pores, lines | 0.45 and 0.25 for twenty, 1 and 1 for forty. Never 0: that is a doll |
| beard | 0 none, 1 stubble | 
| gloss | wetter lips |

`lips`: `tone`, `strength` (0.6-0.75 bare lips, 0.9 lipstick). `eyes`: `iris` multiplies the brown ([1.6,1.7,1.5] hazel), `liner` 0-1, `lash` length. `brows`: `thick`, `long`, `lift` (cm), `arch` (cm), `count`. `top`: colour of the collar on the portrait page.

## Hair
`style`: `short` (parted to the side, combed), `bob`, `long`, `bun`, `tail`.

| hair | for | |
|---|---|---|
| part | all | cm to the left (+) or right (-); 0 is stiff, use at least 1 |
| roundLine | all | 0.8 round hairline (women), 0 with corners |
| root, tip | all | linear colour; black [.0085,.0062,.0052] to [.024,.0155,.0115], brown [.02,.011,.006] to [.06,.032,.016]. Pure black swallows all shape |
| count | all | 110000; under 70000 the scalp shows |
| endsAt | bob, long | height of the ends: 22 jaw, 18 bob, 5 long |
| inward, wave | bob, long | ends turned in; waves 0-1 |
| bun, tail | | radius of the bun; length of the tail, cm |
| tie | bun, tail | place of the knot [x,y,z]; default [0,26,-6.3], low |
| wisps | all | 0.02 loose hairs; more than 0.05 looks unwashed |

## Starting points
- Young East Asian woman: the template as it is.
- Broader, stronger face: jawNarrow 0.2, jawSoft 0, cheekBone 0.7, noseNarrow -0.3, lipFull 0.8, bridgeLow 0.5.
- Older: lines 1.3, underEye 1.2, pores 1, spots 1, cheekFull -0.3, lipFull -0.2, tip of the hair lighter.
- Man: all sculpt near 0, browFlat 0, beard 0.3-1, rest smile 0.05, brows thick 1, lips strength 0.6, hair short, roundLine 0.

Two characters in one scene must differ in at least jaw, nose, brows and hair, or they look like brother and sister.

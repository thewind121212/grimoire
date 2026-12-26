# The questions before a place is built

What people can see decides walls, ceiling, backs of chairs and lamps; found out late, it means building again. Ask in the user's language, in everyday words: two rounds, at most 4 questions each, 2-4 choices, one recommended, with its cost. Leave out what they already said.

## Round 1: how it is seen, before looking for photos
| Line in spec.md | Ask | Choices |
|---|---|---|
| place, match, key photo | Which place, any photos? | One real place, or only that kind. For a whole turn: a photo of **each side and the ceiling** |
| cover | How much do you want to see? | `one` one side, like a photo - `half` left and right too - `around` all the way round - `full` and up and down as well |
| outside | Turn the room from outside with walls cut, as in The Sims? | yes, no (every wall its own piece, backs are seen) |
| move | Stand, or walk about? | `walk` anywhere, plus buttons for good places (usual) - `spots` fixed places |
| device | Weakest device? | Phone, normal laptop, strong computer |

Work compared with `one` (estimates): `half` 1.5, `around` 2.5, `full` 3 times; `walk` half again. "I want to feel I am in the room" means `full` with `walk`.

## Round 2: what it is like, after looking at the photos
| Line | Ask | Choices |
|---|---|---|
| time | What time is it? | `day` - `evening` lamps on, blue outside - `night` |
| view | What is outside, and can one go there? | `simple` few kinds, seen through windows (usual) - `detailed` garden or street to walk in. Both made of objects of `ende`, also the far ones; the difference is the number of kinds |
| lamps | Which lamps, on or off, lighting what? | From the photo plus a proposal; or none |
| sides, ceiling | What is where no photo shows? | More photos - you describe it - I design it and show you first |
| detail | How fine close up? | 3 right shape and colour - 4 real from 1-2 m - 5 real from 30 cm; with sizes |
| objects from | All objects made new, or some from the library or elsewhere? | All new (advised for what is near) - ones from the library (`library` skill: quick, free) - your own or downloaded models (licence needed) |
| decor | How lively? | Calm - lived in (pictures, books, a half-full glass) - lush, plants everywhere |

Ask `detail` and `decor` both, every time: "more detail" often means life, not finer plaster.

## Defaults, shown in the summary
| Line | Default |
|---|---|
| detail by distance | near 5, middle 4, far 3, from the nearest place a visitor can stand; with `walk` nearly everything is near (`node check.mjs detail`) |
| objects from | all `ende`, indoors, outside and far away; anything else is asked first, kind by kind |
| must have | what makes the place recognisable: 3-5 things |
| must not have | people, real names, phone numbers, logos |
| result, public | one web page, no |

No default for `cover`, `move`, `time`, `lamps`: if they say "you decide", choose, give the reason in one sentence and write `chosen for them: ...`. `confirmed:` is `yes`, or `defaults` when they left it to you. `wireframe approved:` holds their own words.

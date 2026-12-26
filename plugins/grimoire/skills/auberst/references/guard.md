# The detail guard

A scene once passed every check while its kitchen was one flat object, and the user sent it back. Now every kind of thing must hold from as near as a visitor can come.
```
node live.mjs light 256        # the page as it is now
node guard.mjs shoot           # photographs and measures what changed; `shoot all`, `shoot <id>`
node guard.mjs check           # what fails by the numbers: repair this first
node guard.mjs sheet           # numbered sheets for the judge, control pictures mixed in
node guard.mjs marks           # takes the marks from review/guard/marks.json
node guard.mjs check
```
| Measured | At most | Usual cause |
|---|---|---|
| black | 12 % | black material with nothing to reflect, a niche without a lamp. Real black is #2a2928 with shine |
| dead | 35 % | flat faces: no handles, joints, grain, contents |
| burnt | 12 % | too white, or too much sun |

Never raise the limits. `finish.guardAllow` = `{ "tv": { "dead": 1, "black": 1, "why": "a screen that is off" } }` only for what really is plain; the user hears the reason. `finish.guardSkip`: kinds or ids nobody looks at, such as ceiling spots. "Nobody can come near it" for a wall, door or floor is not to be believed: look yourself.

## The judge
Made none of the things: a fresh agent if the user agreed, otherwise the user. **No agents? Don't skip it**: show the user the two or three sheets with the weakest things and ask which numbers look unfinished; what they name gets a 5, their words go into `seen`. To an agent hand over only this:

> Open every `review/guard/sheet-*.png`. Each numbered picture shows something in a 3D room that visitors look at from close by. Give each a mark from 0 to 10 for how finished it looks: 10 = like a photo, 7 = real parts, believable materials, signs of use, nothing plain; 5 = right shape but plain, like plastic or a sketch; 3 = boxes. Judge the main thing in the middle, not the room. Don't look at any other file. Write `review/guard/marks.json`: `{ "1": { "score": 6, "seen": "what is really visible, at least 25 letters", "missing": "the parts a real one would have" } }`, every number.

Known good and poor pictures are mixed in; a judge who gets them wrong is not believed. The lowest mark of a thing counts, 7 is needed. A mark belongs to one build: a changed file or `finish` setting is judged again. After a change in `src/live.js` take the old marks out of `verdict.json` by hand.

The judge's `missing` goes word for word into the next order. After three rounds without gain show the user the picture and ask.

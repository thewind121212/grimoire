---
name: critique
description: Advises how to make an existing 3D object or 3D place more beautiful without making it slower - looks at shape, materials and detail of an object, or at how alive a place feels, measures the speed, and gives a short list of improvements with their cost plus what can be made lighter. Takes finished projects, GLB files made elsewhere, library objects and links. Changes nothing. Use when the user asks for a review or advice, never by itself, as in "auberst review", "ende review", "critique phong khach", "gop y cai nay", "cham diem", "xem dep chua", "how can I improve this scene".
---

# Critique: how can this become better?

The user has something already and likes it. Help them improve it; don't look for reasons to reject it. **Runs only when asked for**, never as a step of building. **Changes nothing**: the user picks from the list, `build` does it.

`C=<this skill>/scripts`

## 1. What is it, and what is it for?
`node $C/what.mjs [folder, file.glb, library id or address]` says `scene`, `object`, `glb`, `library` or `page`. If it had to guess ("the project changed last"), name it and ask.

Then **one question, only if `spec.md` does not answer it** ("beauty or speed"): "Is this made to look good from close by, or to be light and fast?"
- Light and fast: few details are a decision, not a fault. Advise only what keeps it light: colour, material, a rounder edge, one clearer shape.

**Layout is not judged.** Whoever brings a finished place, or asks for a review of one, has chosen where things stand. Speak of it only if asked, or if something is plainly broken: two things inside each other, a blocked way.

## 2. Measure and photograph
For export comparisons, check source and reopened material channels first. Compare matched camera crops per renderer. Report any changes in pose, exposure or tone mapping that confound the comparison.
Use compare(a,b,regions) from scripts/compare.mjs with decoded {width,height,data} RGBA frames and named [x,y,width,height] crops. It reports changes on jointly opaque pixels. Judge improvement visually and keep a background crop to estimate rendering noise.

Into `<project>/review/critique/` (a GLB, library object or link: a folder beside the user's work). No finished build? Say so and stop.
```
node $C/cost.mjs <what> <out>      # alone, nothing beside it: weight, speed, room left
node $C/views.mjs <what> <out> ["az=30&el=12"] ["az=20&el=20&zoom=2.7"]
node $C/page.mjs <address> <out>   # instead of views.mjs, for a link
```
Objects: choose the key view so that the front shows, the close-up on the finest part; copy the user's photo in as `0photo.png` if there is one. Scenes: all places, the evening, and `moves.json`, how much moves by itself in each place.

`cost.json` holds the **room**: what all advice together may add. A tenth more than now, less when the picture nearly takes 16.7 ms, nothing when it takes longer. That is why following the advice cannot make the page jump. In a place with reflections everything added is drawn several times; the room already allows for it.

For print behind glass or an opening, include a straight view and the intended oblique view. Check overlap, parallax and reflected glare separately. For shiny surfaces compare the same crop under fixed exposure before blaming the finish. Distinguish studio additions from features reproduced by the delivered viewer.

## 3. Two fresh judges
Asking for a critique is the user's yes to two agents. Start them together; neither knows of the other, who made it, or what you think. No agents: the user is the judge. Give each only this, with the marks for the kind:

> Someone likes this 3D <object / place> and wants it to become better. Open every picture in `<folder>` at full size, one after the other (`0photo` is the real thing, if it is there). Take your time. Mark 0 to 10, 10 = like a photo, 7 = good, 5 = clearly computer made. Then name 2 things that are good and must stay, and the 5 changes that would gain the most, most gain first: picture, place in it, what is there now, what it should become. Precise enough to be done without asking. No politeness. <purpose: "It must stay light: suggest no added detail." if so>
> Not your subject: where things stand (the owner has decided that), buttons and texts, speed.
> Open no other files, change nothing. Write `<folder>/judge-N.json`: `{ "by": "agent", "scores": { ... }, "keep": ["", ""], "faults": [{ "picture": "", "where": "", "what": "", "should": "" }] }`

| Kind | `scores` |
|---|---|
| Object | `shape`: proportions, thickness, round edges, natural curves. `material`: reads as what it is, gloss, grain, nothing like plastic. `detail`: missing parts, traces of use, empty areas |
| Place | `life`: plants, movement (numbers in `moves.json`), signs that someone lives here, large, middle and small things together. `light`: something the eye goes to, bright and dark, day and evening. `material`: floors, walls, cloth, wood, metal. `objects`: which one pulls the room down |

`node $C/tally.mjs <folder>` refuses careless judges and asks for a third when two are far apart. The lowest mark counts; never change one. Open the pictures yourself and check each fault: a judge may take a shadow for a hole. Leave out what is not there and say so.

## 4. From faults to advice
Write `<folder>/advice.json`, then `node $C/advice.mjs <folder>`; it must pass before the user sees anything. Without arguments it prints the form.
- **`improve`**, five at most, most gain for the least work first. Each: where, picture, what it becomes, gain 1-3, work (setting, object, build), and what it **adds** in draws, triangles, MB. A setting or a new surface colour costs 0. For something missing look in the library first (`library.mjs list <word>`): "this corner is empty: the fig tree"; its weight is filled in.
- **`lighter`**, the performance part: three points from `cost.json` (`heavy`, `files`, the slowest place), what to do, what it saves, what the eye notices. Usual ones: fewer triangles in a thing that stands many times or far away, fewer reflections (each draws the whole place once more: dropping two of four took a living room from 12.8 to 9.8 ms), one mesh instead of many, a smaller sky picture. Think of the largest first.
- No room left? Then an addition needs a `lighter` point with `"together": true`.
- Say what you only estimate. Never promise a number for a phone or weak computer that was not measured.

A **GLB made elsewhere** can only be advised on. If shape or material are below 6, or the repairs come close to new work, suggest making it again with `ende`, with these pictures as the photos. Only after the user's yes; their file stays as it is.

## 5. Tell the user
Short, in their language, plain words:
1. One sentence: what it is already good at, and what would help most.
2. The marks, one line.
3. Keep: two things.
4. The numbered improvements, each with gain, work and cost; then all together against the room.
5. **Performance**: speed at the slowest place, then the lighter points A, B, C.
6. Jagged edges or a broken phone view only if there is a fault. What was not checked: real phone, weak computer.

Then ask which numbers to do. `build` takes them, one after the other, and measures again: `node $C/cost.mjs <what> <new out> <folder>/cost.json`. `HEAVIER` means lighter or taken back, and the user hears of it.

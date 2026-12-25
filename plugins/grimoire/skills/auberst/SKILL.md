---
name: auberst
description: Builds the 3D place that objects stand in - a cafe, a wedding hall, a living room, a shop, a street corner - with fixed places ("slots") where finished 3D objects are plugged in and swapped. Works like a 3D set designer, from real photos to a measured wireframe the user approves, then objects, materials and light. Use when the user names auberst to build or change a place, or when the build skill has decided that the request is a place, not one object. A review of a finished place belongs to the critique skill.
---

# 3D scene with slots for objects

This skill makes the **place**, `ende` makes the **things** in it. A thing is one file that fits any scene; things can be changed without rebuilding the place.

Work from large to small and show the cheap version first: moving a table in the wireframe takes a second, later it means doing light and materials again.
```
- [ ] 1 Ask, photos        - [ ] 2 Design, then 3 options     - [ ] 3 Wireframe   - [ ] 4 User approves it
- [ ] 5 Objects            - [ ] 6 Light, then materials      - [ ] 7 Final check - [ ] 8 Share
```
**Every place has, unless the user says otherwise:** free walking; every object opens and turns (name, size, one line); plants that move; real photos of wood, cloth and earth on large surfaces; a simple view outside, the effort goes into what is near.

**Two kinds of page.** `"page": "live"` in plan.json: turned from outside with walls cut as in The Sims, walked through, things taken in the hand, day and evening. Read `references/live.md` before the wireframe if any of this is wanted: walls and ceiling must be separate pieces from the start. Without it: a lighter page of fixed places (`references/finish.md`).

Read each reference only when its step comes.

## 1. Ask
Read `references/brief.md`. A photo shows one side; **never assume its angle is all they want.** Two rounds, at most 4 questions each, with choices, cost and a recommendation. Answers go into `spec.md` in `~/Projects/<name>-scene`; `cover`, `move`, `time` also into `plan.json`. The check refuses a plan without them.

No photo? Search for real places of this kind and look at every picture. **Key photo**: one real place seen whole, straight on, with something of known size (door, chair, person); everything is measured from it. **Detail photos**: floor, wall, lamp, furniture, also from other places of the style. Contact sheet: `bash <this skill>/scripts/sheet.sh sheet.png candidates/*.jpg`. Note source and licence. If a library answers "too many requests", stop asking it. Photos of the place are for measuring only, never in the result; don't copy names, numbers or logos on them. Free photos of plain surfaces may be used (`references/surfaces.md`).

## 2. Design, then what it takes
Read `references/design.md` and `references/options.md`. One short message: the six sides, the light, what fills the room, where people stand, where every object comes from, three options with size and your recommendation, and what you designed yourself. Wait for the answer.

**Name the moment**: four lines in `spec.md` under `moment:`: the view that must impress (it becomes `open`), the light that makes it, what the eye goes to first, one accent colour. Then the kind of place: *matt and crowded* (cafe, plants, soft sky) does with the usual light; *smooth, glossy or sunny* (stone, glass, big windows) needs `finish.sun`, `mirror` and `lens` from the first light round (`references/wow.md`).

## 3. Wireframe
```
bash <this skill>/scripts/new.sh ~/Projects/<name>-scene      # existing spec.md, plan.json and photos stay
node match.mjs          # finds where the key photo was taken; how many cm each point is off
node check.mjs          # nothing in something else, paths free, objects fit, cameras not in a wall
bash <this skill>/scripts/review.sh <project> <out folder>
```
All of it is one file, `plan.json`: fixed pieces, slots, paths, cameras (`references/plan.md`). In `overlay.png` lines must run along the real edges. Correct the plan, not the camera, worst point first. Then look at `wireframe.png`.

## 4. The user approves
Give them the page (`node serve.mjs`, or `scene.html` by double click). Ask: way of looking, what stands wrong, which slots stay empty; say which sizes are guesses. Their words go after `wireframe approved:` in `spec.md`; `node check.mjs approved` must pass before step 6. Objects they already asked for may start earlier.

## 5. Objects
**The user knows what each object is.** List every kind with its source: new with `ende`, used again, or something else (quick code, a downloaded model). Ask about each one not from `ende`: what is used instead, what you advise. After each batch `node sources.mjs`; the final check stops while an answer is missing.

Look in the `library` skill first: `node <this skill>/../library/scripts/library.mjs list <word>`, then `use <scene> <id>`. After a good batch: `library.mjs add-scene <scene>`.

`node check.mjs` lists empty slots. Make each kind once with `ende`, largest and nearest first. The slot gives the size limit, the photo the look. When baked and through its own gate:
```
node plug.mjs <object project> <id> <kind> [height of its top surface]
```
Name it in `put`, check, build, look: size beside its neighbours, right way round, on the ground? Things on a table follow its real top. An empty slot is better than a poor stand-in: say what is empty.

More than about 6 kinds: `references/objects.md` (positions from the photo, agents, `gather.mjs`). Agents only if the user agreed.

## 6. Light, then materials
Light on the grey model, then the room, then objects in it.

| | `page: live` | fixed places |
|---|---|---|
| Build | `node live.mjs light 128` | `node final.mjs light 256` |
| Look | `node shots.mjs`, `node visit.mjs` | `node look.mjs w1`, `node near.mjs w1`, `node around.mjs w1` |
| Every round | `node guard.mjs shoot`, `node guard.mjs check` | - |
| Read | `live.md`, `wow.md` | `finish.md` |

**Materials go wrong most often.** Start from the proven values in `references/materials.md` and show the user a small sample beside the photo before all objects get theirs. Large surfaces get real photos (`references/surfaces.md`); do that before repairing single objects, it lifts them all.

**Sample corner first**: finish the `moment` view completely and show it beside the photo before the rest.

Each round: open the comparison and the close-ups, name the 3 weakest things (behind and the ceiling are the usual ones), fix, look again. After three rounds without gain say what is still different.

## 7. Final check
```
bash <this skill>/scripts/finish.sh <project>
```
must end with `FINISHED`. For `page: live` it also asks for:
- **Detail guard**: every kind photographed from as near as a visitor comes, measured, marked by a stranger; 7 of 10 needed. `references/guard.md`, from the first batch on, not only here.
- **Edges**: `node edges.mjs`; look at `review/edges/worst.png`.
- **Wow gate**: `node wow.mjs shoot`, two fresh judges or the user, `node wow.mjs check` (`references/wow.md`).

Never judge your own work, never talk a mark away; an exception needs a reason and the user's words. Numbers don't see ugliness: open `review/live/sheet.png` and all of `review/visit/` (fixed places: `review/final/` and `review/live/`) before the user does. Report all marks, also the low ones, the speed on this computer, and which devices were not tried.

## 8. Share
Publish only when asked: the folder `dist-live/` or `dist-final/` (`node serve.mjs 127.0.0.1 8796 dist-live` shows it here; `web-ship` if available). A new version gets a new folder name, or visitors see the old one. Reference photos and `spec.md` stay out. If it copies one real place, its owner should agree before it is used for advertising or sale.

---
name: auberst
description: Builds the 3D place that objects stand in - a cafe, a wedding hall, a living room, a shop, a street corner - with fixed places ("slots") where finished 3D objects are plugged in and swapped. Works like a 3D set designer, from real photos to a measured wireframe the user approves, then objects, materials and light. Use when the user names auberst to build or change a place, or when the build skill has decided that the request is a place, not one object. A review of a finished place belongs to the critique skill.
---

# 3D scene with slots for objects

This skill makes the **place**, `ende` makes the **things** in it. A thing is one file that fits any scene; things can be changed without rebuilding the place.

**Every thing is made by `ende`: indoors, in the garden and on the farthest hill.** Whatever has a name of its own (a stepping stone, a lamp, a tree, a house in the distance) is an object; your scripts make only bare surfaces and put things in their places. Never type a quick stand-in because it is small, far away or "only background": that is what the user calls lazy. `node sources.mjs` opens also what a script put together, `node floats.mjs` finds what hangs in the air.

Work from large to small and show the cheap version first: moving a table in the wireframe takes a second, later it means doing light and materials again.
```
- [ ] 1 Ask, photos        - [ ] 2 Design, then 3 options     - [ ] 3 STRUCTURE, wireframe   - [ ] 4 User approves it
- [ ] 5 Objects            - [ ] 6 Materials, then light      - [ ] 6b ALIVE       - [ ] 7 Final check - [ ] 8 Share
```
**Correct is not enough: the place must be alive.** A room that matched its photo to 3 px was called "super bad, pale, no life". `node alive.mjs` (`references/alive.md`) decides, not you: until it says `ALIVE` the page carries a red DRAFT mark, and you must not call it ready, ask whether it is good enough, or offer to publish it.

**The bar.** Every place this skill delivers must stand beside the user's garden cafe (`assets/template/alive-control/bar-first.jpg`, `bar-close.jpg`, `bar-evening.jpg`, `bar-off.jpg`), in all four: first view, a table from close by, evening, lamps off. It is the least, not the goal. Look at these four pictures **before** designing. `review/alive/versus.png` puts them side by side, and judges mark `bar`, 8 needed. What makes it good: somebody was just here (a jacket on a chair, glasses on an open notebook), detail at every table, pools of light in the evening, real dark with the lamps off.

**Every place has, unless the user says otherwise:** free walking; every object opens and turns (name, size, one line); plants that move; real photos of wood, cloth and earth on large surfaces; and a garden, street and distance made of objects of `ende` like the room (`references/outside.md`).

**Two kinds of page.** `"page": "live"` in plan.json: turned from outside with walls cut as in The Sims, walked through, things taken in the hand, day and evening. Read `references/live.md` before the wireframe if any of this is wanted: walls and ceiling must be separate pieces from the start. Without it: a lighter page of fixed places (`references/finish.md`).

Read each reference only when its step comes. Something odd (dark, glowing, an old picture, a check that fails without a reason)? `references/traps.md` first.

## 1. Ask
Read `references/brief.md`. A photo shows one side; **never assume its angle is all they want.** Two rounds, at most 4 questions each, with choices, cost and a recommendation. Answers go into `spec.md` in `~/Projects/<name>-scene`; `cover`, `move`, `time` also into `plan.json`. The check refuses a plan without them.

No photo? Search for real places of this kind and look at every picture. **Key photo**: one real place seen whole, straight on, with something of known size (door, chair, person); everything is measured from it. **Detail photos**: floor, wall, lamp, furniture, also from other places of the style. Contact sheet: `bash <this skill>/scripts/sheet.sh sheet.png candidates/*.jpg`. Note source and licence. If a library answers "too many requests", stop asking it. Photos of the place are for measuring only, never in the result; don't copy names, numbers or logos on them. Free photos of plain surfaces may be used (`references/surfaces.md`).

## 2. Design, then what it takes
Read `references/design.md` and `references/options.md`. One short message: the six sides, the light, what fills the room, where people stand, where every object comes from, three options with size and your recommendation, and what you designed yourself. Wait for the answer.

**Name the moment**: four lines in `spec.md` under `moment:`: the view that must impress (it becomes `open`), the light that makes it, what the eye goes to first, one accent colour. Then the kind of place: *matt and crowded* (cafe, plants, soft sky) does with the usual light; *smooth, glossy or sunny* (stone, glass, big windows) needs `finish.sun`, `mirror` and `lens` from the first light round (`references/wow.md`).

## 3. Structure, then wireframe
Use the [catalog](../ende/knowledge/README.md) for the current scene decision. Run `node <this skill>/../ende/knowledge/focus.mjs auberst layout "working clearance"` with the relevant relationship, or select an ID from this phase's menu. Use `inspect` for checks such as a door sweep. Keep object construction separate. For a built slot run `node <this skill>/../ende/knowledge/query.mjs auberst "chair" plan.json chair-1 45,81,54` with its actual ID and local dimensions in cm. Resolve overflows before placement. Record assumptions in the review. Check support, access, paths and ALIVE separately.

**A place is rooms, walls, doors and floors, not boxes.** Read `references/structure.md` and write `structure.json` first: named rooms, walls of few thicknesses, every door joining two rooms, stairs that arrive somewhere. `node structure.mjs` must say `STRUCTURE OK`; `node structure.mjs overlay` lays it over the drawing. **Use beats the drawing:** a door that hits furniture or 60 cm beside a kitchen island is a fault even if the real house has it; such findings cannot be accepted, and a small real house gets a roomier version offered ("Use beats the drawing"). Show the user the 2D plan and the **empty** house; furniture comes after their yes.
```
bash <this skill>/scripts/new.sh ~/Projects/<name>-scene      # existing spec.md, plan.json and photos stay
node match.mjs          # finds where the key photo was taken; how many cm each point is off
node check.mjs          # nothing in something else, paths free, objects fit, cameras not in a wall
bash <this skill>/scripts/review.sh <project> <out folder>
```
Walls, floors and ceilings come from `node structure.mjs boxes`. The rest is one file, `plan.json`: fixed pieces, slots, paths, cameras (`references/plan.md`). In `overlay.png` lines must run along the real edges. Correct the plan, not the camera, worst point first. Then look at `wireframe.png`.

## 4. The user approves
Give them the page (`node serve.mjs`, or `scene.html` by double click). Ask: way of looking, what stands wrong, which slots stay empty; say which sizes are guesses. Their words go after `wireframe approved:` in `spec.md`; `node check.mjs approved` must pass before step 6. Objects they already asked for may start earlier.

**Plan the life now**: at every place people stop, something somebody left (`"trace": "who, doing what"` on its slot); slots for plants, small things and what people leave behind, enough for `node alive.mjs plan` (read `references/alive.md`). A photo by an architect shows a room tidied for the camera: take its shape, materials and light from it, not its emptiness.

## 5. Objects
**The user knows what each object is.** List every kind with its source: new with `ende`, used again, or something else (a downloaded model, a thing they have). Ask about each one not from `ende`: what is used instead, what you advise. After each batch `node sources.mjs`; the final check stops while an answer is missing.

**Anything outside the walls?** Read `references/outside.md` first and list its kinds with the others, down to the houses on the horizon. A distance with land, trees or houses: `references/far.md`.

Look in the `library` skill first: `node <this skill>/../library/scripts/library.mjs list <word>`, then `use <scene> <id>`; `list` also names what lies unused in older scenes. After a good batch: `library.mjs add-scene <scene>`.

`node check.mjs` lists empty slots. Make each kind once with `ende`, largest and nearest first. The slot gives the size limit, the photo the look. When baked and through its own gate:
```
node plug.mjs <object project> <id> <kind> [height of its top surface]
```
Name it in `put`, check, build, look: size beside its neighbours, right way round, on the ground? Things on a table follow its real top. An empty slot is better than a poor stand-in: say what is empty.

More than about 6 kinds: `references/objects.md` (positions from the photo, agents, `gather.mjs`). Agents only if the user agreed.

## 6. Materials, then light

### 6.1 Materials
Compare finishes under a fixed neutral reference light before adjusting the scene. Start with `references/colour.md`.

Look up each large surface by its name (`focus.mjs auberst material "stone paving"`: paving, road, concrete, wooden floor) before choosing a scan, and use `auberst material` to check scene finish and colour consistency against the baked object. Keep the same camera and exposure when comparing finishes. Send geometry or UV changes back to Ende.

**Materials go wrong most often.** Start from the proven values in `references/materials.md` and show the user a small sample beside the photo before all objects get theirs. Large surfaces get real photos (`references/surfaces.md`); do that before repairing single objects, it lifts them all.

**A picture on a wall is wallpaper.** Walls, floors, frames and doors made by code get the seven layers of `references/layers.md`: scan, joints, a different cut for every board, varying gloss, use, corners, and the room mirrored in them. Name what is missing for each large surface before showing it.

### 6.2 Lighting
After the material check, read `references/blender.md`. Use `node <this skill>/../ende/knowledge/focus.mjs auberst light "reflection probe"` with the specific lighting question. Use [controlled views](references/light-check.md) to hold surfaces, camera and exposure fixed for the first comparison. Use a grey override to isolate the direction and shadows if needed, then restore the real surfaces. Check sky and practical lamps separately before combining them. Check a close view and the entrance for colour shifts and glare. Rebake after changing geometry, UVs, bounce colours or emitters.

| | `page: live` | fixed places |
|---|---|---|
| Build | `node live.mjs light 128` | `node final.mjs light 256` |
| Look | `node shots.mjs`, `node visit.mjs` | `node look.mjs w1`, `node near.mjs w1`, `node around.mjs w1` |
| Every round | `node guard.mjs shoot`, `node guard.mjs check` | - |
| Read | `live.md`, `wow.md` | `finish.md` |

**Sample corner first**: finish the `moment` view completely: sun, reflections, real materials, plants, small things. Show it beside the photo **and** beside the user's own best scene, only when `alive.mjs` finds nothing missing in light, materials and first view; say yourself what is still weaker.

Each round: open the comparison and the close-ups, name the 3 weakest things (behind and the ceiling are the usual ones), fix, look again. After three rounds without gain say what is still different.

## 6b. Alive
`node held.mjs` and `node floats.mjs` (nothing hangs in the air, indoors and in the garden), `node rims.mjs` (beds, pots and water closed all round, stems in the earth, real scans: `references/earth.md`, read it before anything with earth, sand or water), `node apart.mjs` (nothing goes through anything else, real shapes; again after every change of the plan) and `node alive.mjs plan` before the first light round; `node alive.mjs` after every one. It compares the place with the bar, day, evening and lamps off, and names what is missing. Then open `review/alive/versus.png`. Repair, don't explain. Only the user's own words let something pass.

## 7. Final check
```
bash <this skill>/scripts/finish.sh <project>
```
must end with `FINISHED`. For `page: live` it also asks for:
- **Alive**: `node alive.mjs`, first of all.
- **Detail guard**: every kind photographed from as near as a visitor comes, measured, marked by a stranger; 7 of 10 needed. `references/guard.md`, from the first batch on, not only here.
- **The view out**: `node out.mjs`, look, `node out.mjs check` (`references/outside.md`).
- **Found again**: a fault that was already in the last report comes first; repair it or let the user decide.
- **Edges**: `node edges.mjs`; look at `review/edges/worst.png`.
- **Wow gate**: `node wow.mjs shoot`, two fresh judges or the user, `node wow.mjs check` (`references/wow.md`).

Never judge your own work, never talk a mark away; an exception needs a reason and the user's words. Numbers don't see ugliness: open `review/live/sheet.png` and all of `review/visit/` (fixed places: `review/final/` and `review/live/`) before the user does. Report all marks, also the low ones, the speed on this computer, and which devices were not tried.

## 8. Share
Publish only when asked, and only a page that `node alive.mjs` calls `ALIVE`. If the user wants it out before that, say in one sentence what is still missing and upload it with its DRAFT mark on; never take the mark off by hand. Folder: `dist-live/` or `dist-final/` (`node serve.mjs 127.0.0.1 8796 dist-live` shows it here; `web-ship` if available). A new version gets a new folder name, or visitors see the old one. Reference photos and `spec.md` stay out. If it copies one real place, its owner should agree before it is used for advertising or sale.

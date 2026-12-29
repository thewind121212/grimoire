# Many objects

The wireframe comes first: it gives every object its largest size. Light, room and page can go on while objects are made; `gather.mjs` takes whatever is ready. Over about 30 slots, write `make-plan.mjs`, a small program that writes `plan.json`.

## Positions from the photo
After `match.mjs`, with coordinates of the original photo file:
```
node where.mjs y=75 1274,1125 1015,1130     # points on a table top
node where.mjs y=0 850,1300                 # feet on the floor
node where.mjs z=-63 1430,165               # top of a plant against the back wall
```
Easier on an enlarged copy with a grid (ffmpeg `drawgrid`). Pick the right plane: 10 cm wrong in height moves a far thing by half a metre.

## Where objects come from
`node sources.mjs` after each batch (an object without `gate.json` is also measured by `inner.mjs`: does a part come out behind another? A large piece held by nothing is only said): made with `ende`, used again (its folder is the last word of its line in `things/list.txt`), part of the room, or **not** made with `ende`. Show the user `review/sources.md` in plain words. For the last group: what is used instead, what it costs in looks, your advice; ask. The answer goes into `sources.json`: `{ "fan": { "from": "downloaded model", "why": "the user has it already", "licence": "CC0", "ok": "their words" } }`. Never fill in `ok` yourself. An object turns out too hard? Ask then, not at the end. A garden or view put together by a script is not one object: it lists its parts in `made.json`, and every part is asked about (the outside guide).

**Look in the library first** (`library` skill): `node <library skill>/scripts/library.mjs list chair`. Something close enough? Offer it with its picture: use it, or make a new one? `library.mjs use <scene> <id> ...` plugs it in and writes its line into `things/list.txt`.

## One thing, one kind
What a person names separately is its own kind: fridge, oven, worktop, kettle, jars. A whole kitchen as **one** object always came out flat. Nothing wider than about 250 cm, except plain walls and shelves.
- **Detail follows how near people can come**, not how far it is in the photo. Distance changes the version, never the maker: far things are made with `ende` too.
- Large furniture: 10 000 triangles or more per metre of front, and a list of parts per metre: handles, joints, hinges, feet, edges, sockets.
- Furniture holds something: things on shelves and worktops, a cloth over the bar.
- Niches, sinks and ovens need a lamp or a lighter material, or they are black holes.

## Agents
Only if the user agreed; otherwise one kind after the other, biggest first. Prepare: `bash <this skill>/scripts/things.sh <project> oak-table rattan-chair ...`
- One or two crops per kind into `things/<id>/photos/` (1.png is what the sheet shows).
- `things/list.txt`: id, kind, height of the top only if something sticks out above it. A wrong height sinks or lifts what stands on it.
- 4-6 agents, each a **family** that shares material or growth (furniture; table ware; large plants; low plants; upholstery and metal). Hard kinds (woven, leafy) to the strongest model.
- An order: "First read things/RULES.md", then per id largest size, triangles, detail score, counts from the photo (posts, levels, leaves), what it is confused with, how often and from how near it is seen, what stands beside it.

## While they work
- Build the room as objects of kind `shell` in scene coordinates, slot at 0,0,0, with cables and beams: one per side for `page: live`, else one for all.
- `node gather.mjs`, then build and look. Never judge an object that is being baked.
- `look.sh` lets three pictures be made at a time. Measure speed only when everybody has finished. Minutes at full load are an endless loop: stop it.

## Judging
The guard decides, not the maker (the guard guide): `node guard.mjs shoot <id>` as soon as a thing is in the page. Open each `sheet.png` yourself and compare by counting: levels, legs, slats. Send a weak one back with one precise sentence. After three rounds without gain show the user the picture and ask.

## When something doesn't fit
| Seen | Do |
|---|---|
| Tables stand in benches, though only the top reaches over | `shapes` |
| Leaves, cushions touch things | `"soft": true` |
| Wrong size in one place | `"scale"` on the slot |
| Leaves go through a wall | `finish.wall` |
| Too bright or yellow beside others | `finish.tint`, no new bake |

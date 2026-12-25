# Near, middle and far versions
For objects that go into a scene, mostly in several copies. All three come from the same recipe, so every flower and edge stays in its place when they swap.

## Making them
1. Write the budget the user confirmed in `spec.md`: `versions: near 150000, middle 50000, far 10000`.
2. `node versions.mjs` builds all three, lowers the detail of the near one and thins loose pieces (petals, leaves, crumbs) of the other two until they fit, and saves the values in `src/tuned.js`. Loose means: 24 or more pieces that let light through, or 150 or more of any kind. If such pieces must all stay (paper panes, slats, a row of beads), write `add(part, pieces, material, { whole: true })`.
3. Still too heavy? It names the heaviest parts. Change **one part at a time**, the heaviest first, and run it again. For the middle and far version use a simpler shape when `quality.level` is 1 or 2: `fan()` for an open flower, one dot for a cluster, a plain tube for a turned leg. For the near version use fewer sides and pieces. Call the random numbers in the same order in every version, or things jump.
4. A far shape is flat, so give it the **average** colour of the near one, with the shade between petals mixed in. A bright flower centre stretched over a big triangle changes the whole flower.
5. `node build.mjs` now also writes `crowd.html`, many copies in one scene, and `bash <this skill>/scripts/measure.sh <project> <review folder>` measures it in about 20 seconds.

The budget and the limits in `measure.mjs` are the target, not a setting. Raising the budget, or handing over with a measured fault, needs the user's word, written in `spec.md`; the gate says how.

## Putting many into a scene
```js
import { crowd, versions } from './lod.js'
const vases = crowd(scene, await versions(createObject), places, { limits: [430, 130] }) // places: Matrix4 list; limits: height on screen in pixels
vases.update(camera, canvasHeight, secondsSinceLastFrame)                                  // every frame; true while something is still dissolving
```
- One copy in memory, drawn many times. Copies outside the view are skipped.
- `nearLater: true` for a heavy object with one copy: the scene opens with the middle version; call `addNear()` in a quiet moment, and not at all on a slow computer.
- Set the glass of drinking glasses and vases to the light kind (`versions` does it).

## Why it doesn't flicker
| Fault | What prevents it |
|---|---|
| The object jumps when versions swap | They dissolve into each other in 0.35 s |
| Swapping back and forth at the limit | It takes 12% past the limit, in either direction, to swap |
| The shadow jumps | One fixed version casts it, drawn once |
| Brightness jumps | All versions use the contact shading of the first one made |
| A part is missing in the first frame after loading (seen on a busy NVIDIA card with the OpenGL back end, not with Vulkan or in software) | If the page only draws on changes, draw about 4 more frames after the last change, so a bad frame can't stay |
| A stutter when a version appears for the first time | `await warm(renderer, scene, camera, [vases])` before showing the scene and after `addNear()` |
| Two surfaces fight for the same place | Keep them at least 0.5 cm apart |

## Checking
`measure.sh` gives facts first; look at the picture after.

| Measured | Limit | Accepted objects had | Broken ones had |
|---|---|---|---|
| Outlines overlap when versions swap | at least 0.90 | 0.92-0.99 | 0.87 (a part missing, or pieces left out and not enlarged) |
| Average colour differs, of 255 | at most 7 | 0.7-5.6 | 19-32 (the same, or wrong colour) |
| Areas differ, of 255 | at most 10 | 0.8-8.5 | 13-21 |
| Swaps back and forth in 200 trembles | 0 | 0 | 18 |
| Worst frame of a swap against a hard swap | at most 0.30 | 0.07-0.22 | 1 |
| Same view drawn twice, of 255 | at most 3 | 0-1 | - |
| Frames a second, full HD, on this computer's card | at least 60 | 218-1361 | - |

- Then open `versions.png` and write what you saw in `review.json` under `versions`; the gate shows the line. It holds both versions side by side at the size where they swap, and two pictures of the crowd.
- Run one measurement at a time. A busy graphics card gives a low frame rate and can leave parts out of a frame.
- Every run adds a line to `rounds.jsonl`. After three builds with the same fault it says STOP: tell the user what is stuck and offer choices, such as swapping further away (`limits` in `src/tuned.js`) or a larger budget.
- The frame rate here says little about a phone. Give the user `crowd.html`; it shows the frame rate on their own device.

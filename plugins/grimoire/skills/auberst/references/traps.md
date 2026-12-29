# Small faults that cost hours

Something odd? Look here before trying things out.

## A result that is not one
| Seen | Cause | Do |
|---|---|---|
| Changed something, the picture is the same | an old picture; the run failed | look at the time of the file first. Blender only through `blender/run.sh`: it refuses old results |
| "exit code 0", but nothing new | Blender ends well after a Python error; `a \| tail` tells about `tail` | `run.sh`; `set -o pipefail`; read the last lines |
| The computer stops, the session is gone | Blender took all memory, or `/tmp` is memory | `run.sh` sets a limit (`MEM=9G`); large files into the project or `~/.cache` |
| Checks fail that passed before | several ran together, or something else draws | two browsers at a time; measure speed alone |
| Passed, and the user sees a fault | the check ran on an earlier build | after the last build run all of them once more, on that build |
| The same fault in every report | nobody repairs it | `finish.sh` counts; repair it before anything new, or let the user decide |

## Dark, white, glowing
| Seen | Cause | Do |
|---|---|---|
| One object dark in a bright room | its surface looks inward | `node inward.mjs objects/<id>/object.bin`; `plug.mjs` turns closed ones round. Better: repair it in its recipe |
| An inner side black, or the outer side turns black with it | one point holds the light of both sides | points of its own for the inside |
| White or glowing leaves, a page without colour | a `//` comment inside shader code on one line eats the rest | `/* */` in one-line code, everywhere |
| A black band, black dots | a computed colour or square root below zero | clamp: `max(0., x)`; a triangle without area keeps its old normal |
| Glass shines like a lamp by day | its haze does not follow the room | is in `live.js`; older projects lack it |
| Green or white light far from a lamp | strong colour cut off at the top | lower all three together, never each alone |
| A window shows one flat colour | a grey stand-in box (`"outside": true` in plan.json) stands before the view | it goes by itself once a slot with `"outside": true` holds a shell; else take it out |
| Lamp shines above or below its bulb | `finish.lampAt` missing | measure it on the object |

## Shapes
| Seen | Cause | Do |
|---|---|---|
| Flickering stripes | two faces in one place | 0.5 cm apart |
| Light rims round trees and hills | mist or blur added to a finished picture | the far guide |
| Bits pop up when a thing is opened | materials not ready | is in `live.js`; `xem.mjs` waits for it |
| Paper through a cake, cloth through a table | wrap made at the size of what is inside | `ende`, "Nothing goes through anything else" |
| Page stops: a name used twice in a shader | two parts of the page add the same word | give own names an ending (`uMeanC`) |
| A cup too tall for its slot, a saucer over the edge | real, and right | slot `"tall": 30`, `"over": 4` (cm), only where it is right |

## Working
- Before a new object: `library.mjs list <word>`. It also names what lies in older scenes.
- A search for photos that comes back empty or with "too many requests": wait, or take the pictures named in an article; don't ask faster.
- Look at pictures singly at full size, not only at the sheet: a sheet of 30 hides everything small.
- Changed `src/hooks.js`, `load.js`, `clash.mjs` or `inward.mjs`? Objects and scenes carry the same file; change both.
- An object made before `clash.mjs` and the cup rules may fail them when it is baked again. That is no fault of the tool: repair it, or name its real joints. `sources.mjs` measures every object that has no valid `gate.json` (`node inner.mjs <id>` alone) and refuses a part that comes out on the other side of another; parts only set into each other are a note. Look from above and below first. A real joint: `node inner.mjs name <id> 'part + part' 'why'`, kept beside the object, so the next scene does not ask. Never name one to get past the check. A croissant plate whose knife went through the rim stood in a finished café: the check came ten hours after the plate, and nobody measured old things again. Look at tableware from below: sauce, crumbs and biscuits come out there.
- Learned something new that will happen again? One row here, or better a check.

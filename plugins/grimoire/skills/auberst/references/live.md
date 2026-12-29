# The finished page people walk through

`"page": "live"` in plan.json, for turning from outside, walking, opening things, day and evening. For one side like a photo leave it out: `finish.md`.

- **From outside**: drag to turn; walls in the way and the ceiling sink to `cut`; a button for cut, all walls, all low.
- **Places**: a button per camera (not `"stand": false`). With `move: walk`: tap the floor, W A S D, arrows, a stick on phones; the way round furniture is found by the page.
- **Every object opens** by a dot or a tap: small things are held, furniture is shown close, with name, `about` and size.
- **Day and evening, lamps on and off**: worked out once, mixed on the page.

## Settings in plan.json
| Key | Meaning |
|---|---|
| `open` | **Needed.** `{ "cam": "id", "from": [x,y,z], "look": [x,y,z], "fov": 74, "long": 5000 }`: opens with a glide to this place |
| `start`, `eye` | `[x, y, z, turn]`, free floor near the door; only floor reached from here can be walked on. Eye height 158 |
| `cut`, `finish.cut` | Height that sunk walls keep, 24; colour of the cut face |
| `away` | Distance of the view from outside, 1; a long room 0.7 |
| `pick` | A list of kinds that open, `["cup", "book"]`; without it all but walls and ceiling lamps. `true` or `false` on a slot goes first |
| `text` | Words on the page: `wait all cut whole low day evening on off full small put take turn turnTouch walk walkTouch look out`; Vietnamese if left out |
| camera `phone` | `{ "look": [...], "fov": 60 }`: another view on an upright phone |
| slot `about` | One short line for the card, for every object, in the user's language |
| slot `side` | On a room piece: `back front left right roof`; without it it never sinks (floor) |
| slot `wall`, `top`, `hang` | Sinks with a wall or the ceiling. `"keep": true` stays |
| slot `outside`, `night` | Seen from inside only; city lights, only in the evening |
| slot `block` | `true`: a `soft` thing nobody walks through (tub, floor lamp, plant). Wall things deeper than 8 cm at body height stop people anyway; `false` switches that off |
| slot `tall`, `over` | `30`, `4`: cm a thing may be taller than its slot, or reach over the edge of what it stands on; only where the real one does |
| `limit` | `{ "mb": 80, "ok": "the user's words, date" }`: a larger download than 50 MB. Never without their words; go on telling them how long a first visit waits |
| slot `steam` | `[x, y, z, wide, high]` from its foot |
| `finish.lampAt` | `{ "pendant": 9 }`: cm above its foot where a kind shines; needed for tall lamps |
| `finish.dayLamps` | How strongly lamps are on by day: 0.4 |
| `finish.sway`, `wind` | Plants move by themselves; `{ "fern": 0.5 }` less, 0 still, other kinds such as a curtain can be named. `wind` 1.6 moves all more |
| `finish.paper`, `outside` | Colours round the room, `["day", "evening"]`; brightness outside, 1 |
| `finish.sun`, `mirror`, `lens` | `wow.md`. All other `finish` keys: `finish.md`, `surfaces.md` |

**Walking needs from the start**: `start`; gaps of 60 cm or more; `shapes` for every large piece that isn't a plain block (a curved sofa: 8-12 small boxes, or the empty floor inside it is closed). `window.openAt(x, z)` on the page says whether a place can be reached: every button place, round the sofa, the window?

Keep `boxes` true to the room even when finished pieces cover them: walking, cut faces and light are taken from them.

## The room in pieces
One object of kind `shell` for floor, ceiling, each wall and the outside, each in its own slot with `side`. Read `assets/things/room-example.js`, don't copy its style.
- Pieces keep the origin of the scene: every slot `at: [0, 0, 0]`. Take the line that puts an object on the ground out of `object.test.mjs`.
- Finish backs plainly, they are seen. Openings are real holes with a reveal.
- Large faces need points every 12-20 cm, or light becomes blotchy.

## Order
```
node check.mjs
node live.mjs light 128     # try; 384 for the last one. After every change of plan, objects or light
node live.mjs               # only page or words changed
node shots.mjs              # review/live/sheet.png: outside, every place, day and evening
node shots.mjs 170,158,330:40,260,190     # close look, from:to, several allowed -> review/live/near.png
node visit.mjs              # a visitor on computer and phone: buttons, things, walking; under 30 pictures a second is a problem
node out.mjs                # every way one can look out, day and evening
node xem.mjs                # opens every kind
node moi.mjs                # a first visit with nothing stored: waiting, sharpness
```
After checking materials under neutral light, use the grey model to isolate the lighting if needed. Lamps should make pools of light with dark between; too purple or grey in the evening: less `evening.sky` (`bounce` counts only for the simple light).

**Look yourself**: every picture in `review/visit/`; the evening with lamps **off** (nothing may glow); large and glass things opened (colour as in the room?); a window while walking (edges); the spot where something was removed or moved (a lamp was left hanging from nothing).

## Learned
The list of small faults and their causes is in the traps guide.
- Wall cutting comes last: materials changed after it lose the cutting. What is held is drawn after the veil.
- The page makes itself coarser when slow and tries to come back three times: check the canvas width too (1920 x 1080 at power 2), with nothing else using the graphics card.
- Full shapes only close by: 39 instead of 60 pictures a second from outside.
- Measured: 65 kinds, 174 slots, 46 MB, 277 draws, about 4 s to open, 60 pictures a second on an RTX 3060 laptop. **Weak laptops and real phones were not tried**; if phones matter, lower the far zone.

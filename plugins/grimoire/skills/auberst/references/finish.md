# Light and materials: settings, and the page of fixed places

`node final.mjs light 256` (`page: live`: `live.mjs light 128`) works out how much daylight, wall light and lamp light reaches every point, once, on this computer; the page only draws. Without a `shell` object the grey boxes are used. Repeat after **every** change of plan, objects or light; 1024 (live 384) for the last one. A kind costs one draw per surface, however many stand there.

## `finish` in plan.json
| Key | Meaning, default |
|---|---|
| `sky` | `{ "strength": 1, "color": [1, 0.985, 1], "from": [0.35, 0.86, 0.38], "beam": 2.4, "narrow": 14 }`; `beam`: how much stronger from the direction `from`, `narrow`: how sharp (14 cloudy, 200 sun). On top of `time` |
| `sky.shine` | Sky in reflections: day 6, evening 1.5, night 0.6. Too low: dull plastic; too high: silver leaves |
| `lamps` | Kinds that shine: `["bulb"]`, 64 lamps at most |
| `lamp` | `{ "strength": 1, "color": "#ffbc79", "glow": "#ff9a45", "halo": 34 }` |
| `bounce` | Colour walls throw back: `floor, back, left, right, front, roof`, `[r, g, b]`, about the wall's colour times 0.8 |
| `calm` | `{ "table": 0.45, "plant": 0.4 }`: less contrast in grain and veins, 0-1 |
| `surface` | `{ "stool": "cloth", "tin": "brushed" }`: `cloth`, `varnish` (thin coat), `brushed` (steel, not cutlery), `waxy` (leaves). Usual kinds have one; `""` off. `?still&plain` shows it without |
| `vary` | `{ "chair": 0.05 }`: copies differ in colour; plants 0.16 |
| `glass` | `{ "haze": 0.45, "shine": 1.5, "edge": 1.6 }`: less haze clearer, more edge a darker outline |
| `depth` | 0.2: deeper shade under tables and between leaves |
| `exposure`, `background` | 1, on top of the one found; the sky behind |
| `tint` | `{ "oak-table": [0.98, 1.03, 1.13] }`: multiplies the colour |
| `wall` | `{ "z": -61, "x": -82 }`: leaves stop there |
| `fine` | `{ "table": 2.6 }`: longest edge in cm. Smaller when a shadow on a large face is blotchy or missing |

Objects are named by id or kind. A camera may have `turn: [sideways, up and down]` in radians and `near`: how far people look round and go closer.

## Order
1. Light on the grey model: one main direction, the main object the brightest calm place? 2. Room: few calm colours; stains at two or three sizes, fine noise alone looks like plastic, blurred noise like smoke. 3. Objects. 4. `tint`, lamps. 5. Small things that tell a story.

## Looking for the look
`node look.mjs w3`: photo above scene in `review/w3/compare.png`. Name the 3 largest differences, from large to small: outline, light and dark, colour, density, detail.
- **Too dark, metal black**: more `sky.strength`. **Too orange or pink**: lamps too strong, or `bounce` too warm.
- **Plants like green plastic**: `tint` 0.7-0.9. **Things float**: height of the top in `list.txt` is off.
- **Looks thin**: repeat small things with another turn and scale, it is free.

`node near.mjs w3` cuts photo and scene into the same six pieces (own ones `x,y,w,h` in photo pixels). For each: **shine** where the photo has it (nowhere: `sky.shine`)? glass **clear** with a dark rim? **pattern** too strong (`calm`)? cloth with **creases** (only the object can do that)? things **crossing over** edges, not in separate rows? copies that **differ**?

`node around.mjs <name>`: each place in six pictures; stops if a side is empty. What makes each worth turning to?

## Learned
- Graphics cards may leave out objects just after the start or a change of size: the page draws again for 3 seconds. Keep that.
- `envMapIntensity` does nothing with `scene.environment`; the material needs its own `envMap`.
- three stays at 0.186: 0.188 renamed parts of the shader (`iblIrradiance`).
- Wide screens and phones show more than the photo: look for places where the room ends.
- Without a graphics card a large scene runs at about 5 pictures a second; say so.

`finish.sh` allows fixed places 150 draws and 35 MB, `page: live` 300 and 50.

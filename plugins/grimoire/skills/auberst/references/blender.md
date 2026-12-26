# Blender: light that bounces, edges that are real

Blender runs once, on this computer, while building. The page stays three.js; visitors download nothing more.

## Is it here?
`node light.mjs` looks for `BLENDER=/path`, then `blender` on the PATH, then `~/.local/opt/blender-*/`. Missing? Ask the user once; then unpack the LTS version from download.blender.org into `~/.local/opt/` (about 1.2 GB) after comparing its published sha256. No administrator rights needed. Without it, or with `LIGHT=quick`, the simpler light is used and the log says so.

## Always through run.sh
`bash blender/run.sh <result>[,<result>] -- <arguments>`. Blender by itself says "0" after an error and leaves the old picture in place; this script fails unless every result is new, lets one Blender work at a time and limits its memory (`MEM=9G`; else 40 % of the computer's). `light.mjs` and `far.mjs` use it. Long runs: first small and rough, look, then the real one.

## Light
`node live.mjs light 128` to try, `384` for the last one. The finished room goes to Cycles with its real shapes and colours; back comes, for every point:
- the sky through the windows with 8 bounces, in the colour of what it touched
- what sunlit places give back (the sharp sun stays on the page), printed one stop up: `finish.fill`, 2. Less makes the shade deeper
- the lamps, with their light on walls and ceiling

Measured on a room of 1.7 million points, RTX 3060 laptop: 128 samples 56 s, 256 samples 91 s in Blender, the whole step about half a minute more. The level is matched to the simple light, so `exposure` and `sun` chosen before stay right.

| Setting in `finish` | Meaning |
|---|---|
| `fill` | 2; strength of light coming back from sunlit places |
| `lampCone` | `{ "downlight": 70 }`: degrees; shines down as a cone and makes a pool, instead of in all directions |
| `lampPower` | `{ "floor-lamp": 2, "downlight": 0.6 }`: how lamps compare with each other |

## Shape
```
bash blender/run.sh out.json -- --factory-startup -P blender/shape.py -- parts.json out.json
```
For everything a room has in edges: door casings, skirting, cornices, window bars, slats, sills, thick table tops. `box` with `bevel` and `cut` (openings), `sweep` for a profile along a line. The result is read by the code of a room piece (`new THREE.BufferGeometry()` from position, normal, uv, index); uv is in cm, grain along the longest side, as the layers guide wants.
- Bevels: timber 0.2-0.4 cm, planed trim 0.1, stone sills 0.3, metal 0.05-0.1. Nothing in a room has a sharp edge.
- Joints are gaps with depth (0.2-0.3 cm), so shade collects in them.
- Match the style of the place: a Japanese house gets fine lattice, posts and mat borders, not palace mouldings.

## Learned
- Points buried in another thing come out black: `light.py` lets them borrow from their neighbours.
- A helper hidden from every kind of ray is left out by Cycles and the picture is black: it stays visible to the camera.
- Streaks on a ceiling: too few samples. Try 256 before changing the room.
- Lamp shades don't stop the light of their own bulb (`finish.lamps` names the kinds).
- A thing knows its light only at its points. A window frame with points at its two ends alone turned black, because the ends lie hidden: `shape.py` puts points every 20 cm (`fine`). Do the same for table tops and rails made in code.
- Cups, plates and leaves are drawn from both sides and their normals may look inwards. In code of your own, ask for the light on both sides and keep the brighter one.
- Take away what stood in for real light before: a flat sky light that fills everything, a painted dark band in the corners, a sheet of soft shade on the walls. With them the corners look dirty and Cycles is hardly seen.
- Aim spots at something (picture, table, bookshelf), cone 50-60 degrees. A lamp that shines everywhere makes no evening.
- Pale glass must not glow by itself when the lamps are off: its haze follows the light of the place.
- From a dark room into a bright hall the exposure eases down over about a second, like an eye.
- Phones and slow computers have no lens: give the plain picture its own exposure, and look at it.

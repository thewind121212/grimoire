# From answers to a design

Shown to the user in one message before the wireframe, in short plain lines.

## Six sides
With `cover` other than `one`, a line for each side: what is on it, why anyone would look there, where it comes from (photo, user, designed).
```
ahead    plant wall with five warm bulbs    the main sight     photo
ceiling  black beams, glass, hanging cables  light, height      designed
```
- One main sight, one or two that support it, one calm side. Something worth stopping at every 60 degrees or so.
- Ceiling: at least two of beams, boards, lamp with cable and mount, ducts, cornice, fan.
- Corners, skirting, frames and sockets make a room believable; they belong to the room object.
- Behind windows and doors something has to be. In the wireframe a box with `"outside": true`; in the finished place objects of `ende` before a real sky.

## Light
Decide what light is for, then choose lamps.
| Layer | Question | Usual means |
|---|---|---|
| General | What lets people see the room? | Windows, glass roof, a bright ceiling |
| For doing | Where does someone read, eat, cook? | Hanging lamp 60-75 cm above the table, lamp beside the chair |
| Accent | What should the eye go to first? | Lamp close to a plant wall, picture or shelf |

- One line per lamp: where, what it lights, on or off. No job, no lamp.
- One layer leads: by day the window, in the evening the lamps, with a dark blue window.
- The main object is the brightest calm place. Even light is flat, a black corner looks like a mistake.
- Warm lamps against cool daylight give depth; three lamp colours give disorder.
- Lamps throw real shadows: above a plant leaves on the wall, right above a chair a hard spot.
- In plan.json: `time`, lamps as slots (kinds in `finish.lamps`), windows as boxes with `"glass": true`. Judge it on the grey model before any object is made (`live.mjs light 128` and `shots.mjs`, or `final.mjs light 128` and `around.mjs`).

## Filling the room
A kind costs once, however often it is used.
- Three sizes: a few large things, more middle ones, many small ones. Only large things look like a showroom.
- **Life is what moves and grows**, not decor. Plants where people look, also in a sleek flat: a trough or group at a window, a tree, one hanging, small pots, plus steam or city lights. (A cafe full of plants was called alive, a perfect flat with three plants not.) Plants of an earlier project can be copied: its `objects/<id>` folder and its line in `things/list.txt`.
- Three heights, three to five kinds with different leaves, odd groups, other turn and scale, near a window. Hanging plants fill the space above heads.
- Traces of use: a pulled-out chair, an open book, a half-full glass.
- A third of the walls and the ways stay free.

## Places to stand
Two to four, each with a reason: at the door, in the middle, seated (eye height 115), close to the finest object (`"stand": false` circles round it). 60 cm or more from walls. Each must look good in every direction `cover` allows.

## Colours
Large calm one 60 %, second 30 %, accent 10 %, from the photo, named in `spec.md` and given to everybody who makes objects.

## The message
Six sides, light in two sentences, what fills it, places to stand, what no photo shows, the three options. Ask: "What would you change?"

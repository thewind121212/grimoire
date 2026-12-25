# Colour and light like a photograph

Learned from the project piano-op56 (method and numbers only, none of its code or pictures) and measured against the garden cafe. `src/lens.js` does all of this by itself on strong computers; a scene only corrects it.

## What makes it look real, in order of effect
1. **Light that has bounced.** Shade is never one grey: it takes the colour of the floor, the wood, the cloth beside it. Cycles works that out (the Blender guide).
2. **Edges that catch light.** Real mouldings, joints and bevels (`blender/shape.py`), not a picture of them.
3. **Gloss that varies.** Prints, wipes, dust in the shine of everything people touch: on by itself, `finish.wear`. A thing that shines evenly is plastic.
4. **The room in every shine**, put right for where its walls are; flat glossy faces get a true mirror (`finish.mirror`).
5. **A film picture, not a screen picture**: soft roll-off in the bright parts, deep but readable shade, colour a little under full.

## Three moods
Each time of day has its own set of the same values, mixed while it changes. Correct single values with `"lens": { "day": {...}, "evening": {...}, "dark": {...} }`.

| | day | evening, lamps on | lamps off |
|---|---|---|---|
| `light`: brightness of the picture | 1.22 | 1.1 | 2.6: the eye gets used to the dark |
| `contrast` | 0.2 | 0.32 | 0.12 |
| `colour` | 0.97 | 0.95 | 0.84: at night we see little colour |
| `edge`: darker corners | 0.14 | 0.3 | 0.38 |
| `low`: tint of the shade | warm | neutral | cool |
| `shade`: small shade where things meet | 0.7 | 0.75 | 0.6 |
| `meter`: how far the iris follows | 0.25 | 0.15 | 0 |
| `grain` | 0.012 | 0.015 | 0.02 |

`bloom` stays near 0.05: more lays fog over the room.

## Colour is rationed
- Two or three materials carry the picture (wood, plaster, stone), one metal warms it, **one accent** (the `moment` in spec.md). Everything else stays quiet.
- No pure black and no pure white: darkest paint about #1a1817, whitest wall about #e4e0d8.
- Neighbours differ in lightness, not only in colour.

## Proven values for materials (linear colour, roughness)
| Material | Colour | Metal | Roughness | Needs |
|---|---|---|---|---|
| Black lacquer | 0.005 | 0 | 0.03 | something to mirror, prints |
| Polished brass | 0.87 0.64 0.30 | 1 | 0.15 | darker in corners |
| Old gold, gilt | 0.77 0.53 0.23 | 1 | 0.34 | thin clear coat |
| Steel | 0.66 0.65 0.62 | 1 | 0.22 | fine lines one way |
| Cast iron | 0.24 0.23 0.22 | 1 | 0.46 | coarse skin |
| Walnut, maple | from the scan | 0 | 0.46-0.50 | scan, end grain on cut faces |
| Dark leather | 0.060 0.010 0.007 | 0 | 0.37 | paler and smoother where people sit |
| Felt, wool | as wanted | 0 | 1 | sheen about a third of its colour |
| Paper | 0.74 0.66 0.49 | 0 | 0.92 | - |

## Learned
- **Evening is not a dimmed day.** Lamps make pools, 2 to 4 of them, with dark between. Evenly spread ceiling lights look like an office.
- **Lamps off means off.** Bulbs, rings, screens, paper doors and any constant light must follow the switch. Then lift the picture: the cafe is half brighter than 29 of 255, a house at 100 was "like by day", a room at 6 was black mud.
- Glass: haze tuned for screen colours is about eight times too strong in full light range.
- A repair in the lens never replaces a repair of the light. First light, then lens.

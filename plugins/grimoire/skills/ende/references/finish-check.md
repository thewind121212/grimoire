# Check a finish before lighting

Use the relevant section for an exposed part. Keep the chosen camera, environment, exposure, resolution and renderer constant while comparing materials. Save the same front and oblique views before baking and after opening the baked result. If a studio render uses extra shader nodes, list which features are absent in the delivered GLB.

## Turned metal

Follow machining evidence. Brushed sheet has straight grain. A turned vessel has circumferential grain along its wall and over the lip. Enamel covering metal responds as a coating. Preserve any authored finish maps.

For a bare metal lathe with no roughness or metalness maps, apply this helper once per dedicated material after shaping in cm and before merging. The arguments below are artistic examples. Adjust pitch to actual scale and variation to the reference at the closest view.

```js
import {turnedMetal} from './turned-metal.js'
const wall = turned(profile)
const steel = mat('#ccd1d2', .26, 1)
turnedMetal(wall, steel, {pitch: .03, variation: .015, seed: 17})
add(part, wall, steel)
```

The helper uses UV1 to follow distance along the profile, including the return wall. It leaves UV0 alone. Each mesh using this material needs the same UV convention. The green channel varies roughness around the input value and blue preserves metalness. The map travels through the baked reader and GLB export. Avoid doubling the same grain with a shader or a scene override. Inspect the lip at grazing angles and the wall from further away for repeated ridges or flicker. Reduce variation first. A change to the silhouette needs geometry.

## Transparent covers and printed marks

Use the glass helper with measured wall thickness in cm. Check the bright edge, transmitted print and shadow in the delivery renderer. A flat alpha tint can mute the entire face. Strong glare is a lighting question once thickness, normals and material have been checked. For turned flat faces, keep a short flat section inside the bevel to stop interpolated normals shading the whole disc.

Check the actual ink bounds of adjacent labels against ticks and each other. For openings above print, also test the required viewing angles in the object test. Pass world coordinates in cm. Use points along the outer strokes and across the interior.

```js
import {blockedSamples} from './src/sight.js'
for (const eye of viewingPositions)
  assert.deepEqual(blockedSamples(eye, strokePoints, opaqueParts), [])
```

List only opaque parts expected to leave those marks visible. This measures sampled geometric occlusion. It cannot detect refraction, glare, low contrast or overlaps within a flat print. Repeat on baked levels and review the actual pictures at delivery size.

For a Blender transfer, reopen the saved copy. Import check_maps from scripts/blender_maps.py in Blender Python. Pass the target mesh, a dictionary such as {"Normal":[("normal.webp","Non-Color")]}, and packed=True for a portable file. Derive the list from the source before conversion. Each diagnostic needs investigation. This checks connected images on a single Principled material. Inspect custom networks and actual detail visually.

For packed maps feeding roughness directly from the green output of Separate Color, also call check_green_roughness(obj). Presence alone can pass when a wrong channel is connected. Use a graph-specific check for other layouts.

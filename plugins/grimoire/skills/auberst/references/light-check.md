# Inspect reflections and light separately

First check that the baked surface matches the object at the same scale, under a neutral environment. Check existing finish overrides and the roughness map. Treat a missing map or an unexpected second grain layer as a material issue. Once the finish is right, leave it and the camera alone during the light pass.

## Controlled views

With the test browser installed, run this in a project with a current dist-live. Use an actual camera ID from the plan. The second argument is a positive, absolute tone mapping exposure. The optional rectangle is x, y, width and height in pixels from the top left of a 1000 × 640 image.

```sh
node light-check.mjs CAMERA_ID 1
node light-check.mjs CAMERA_ID 1 410,210,140,80
```

The command replaces its previous pictures in review/light-check. Save a copy before another run. Compare day with lamps off, evening with lamps off, then evening with lamps on. The evening pair includes environmental responses driven by the lamp switch. For a single source comparison, keep time and switch state constant and change one source between builds.

In the live and fixed viewers append `?still&cam=CAMERA_ID&fixedExposure=1`. This capture option bypasses adaptive exposure and, in live, the changing post-processing grade. The usual exp multiplier alone still allows automatic adjustment. Verify the same camera, framing, shadow quality and output transform. Restore normal viewing for the final review.

## What to look for

- Keep a strip of light near a clear cover's edge. Move or narrow the reflected source when it masks print. Inspect at the intended oblique angle too.
- On turned metal look for a transition from bright to dark across the curve. Move a broad reflection or adjust its angular size before changing overall exposure. A dark reflection can separate two bright surfaces.
- Inspect a shaded coloured part near the subject. Add restrained bounce when the form disappears. Preserve the shadow that locates it on the supporting surface.
- Check the closest view and the entrance in the normal renderer. Keep deliberate highlights on metal and lamps.

The JSON records opaque pixel counts. Near-white means all channels at least 250, near-black all at most 5, channelLimit any channel at 255. The percentiles use weighted 8-bit display values, not scene luminance. Compare p95 minus p05 on the same patch of fine print. Glare can erase contrast even when no pixel reaches white. Inspect the frames and avoid global pass thresholds. A blank patch or a change in framing makes this comparison uninformative.

## Occupied rooms

After confirming materials, hold the camera and exposure fixed. Compare face, shirt, nearby neutral surface and contact shadow for each person. Change one lamp at a time. Sample the same walking path before and after, including light probe boundaries. Check for frozen or clipped responses while stationary and jumps during motion. Inspect the reflection in a nearby glossy surface. Keep a static pose comparison separate from a motion test.

Import lightTrace from light-check.mjs for a sequence of scalar probe values or matched moving face measurements. Record the actor, channel, sampling interval and switch state. Inspect the reported zero-based frame and its predecessor. A constant trace is expected under fixed illumination at a stationary point. A probe trace cannot verify display colour or motion smoothness.

For Blender verification, import support_gaps and visible_target from scripts/blender_contact.py. Sample the low points of each planted sole or support foot separately, in world coordinates. Use the evaluated support mesh with a local search distance smaller than the spacing between surfaces. Preserve intended lifts during a step. Diagnose a missed support before interpreting the shadow. Compare shadow visibility with the camera, exposure and geometry fixed.

Check that the central reflection ray reaches the intended mirror. A wall behind the mirror can invalidate a test. Compare the illuminated frame with zero glossy bounces, then test glass transmission separately. Inspect multiple angles after moving a fill that obscures the subject. Record any helper excluded from glossy rays. Keep real fixture reflections.

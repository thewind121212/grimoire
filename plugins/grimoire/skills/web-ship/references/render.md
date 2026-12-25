# Drawing smoothly on slow computers

Work in this order; the first items gave the largest gains on a detailed 3D graphics card page (600-1000 draw calls per frame down to 49-159, and about 1 to 7 frames per second with no graphics card at all).

1. **Draw only on change.** Stop when nothing moves and when the tab is hidden.
2. **Fewer draw calls.** Merge parts that never move and share a material; use `InstancedMesh` for repeats; put small labels on one shared texture sheet. Target under 150 per frame.
3. **Shadows only when something moves.** Prefer one light with shadows.
4. **Resolution.** Cap pixel ratio at 2, lower it while moving, and draw one sharp frame when still. That keeps the picture beautiful where people look closely.
5. **Quality levels** (light, normal, full): start from a guess, step down by itself after measuring real frame times, remember it, and give the user a button. Count very slow frames too: ignoring frames over one second hides exactly the computers that need help.
6. **Less geometry far away.** Simple version in the overview, full version when opened.
7. **Don't compute on the visitor's computer.** Work out heavy geometry and drawn textures once, at build time, and ship the numbers: a 215 KB page that computed its model took 9-10 s to open on an imitated slow laptop, the 3.6 MB one with the finished model 1.7 s. What must be computed there: in pieces or in a Web Worker.
8. **Free memory** when an object is closed for good: dispose geometry, materials and textures.

Model files (`.glb`): `npx @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress webp`. The viewer needs the Meshopt decoder. Use KTX2 when graphics memory is the problem, since webp unpacks to full size there. Look at the result: automatic simplification can damage sharp edges.

For ordinary pages: animate `transform` and `opacity`, virtualise lists of hundreds of rows, and respect `prefers-reduced-motion`.

## Measuring

- Record frames per second, draw calls (`renderer.info.render.calls`), triangles and load time, before and after, in the same view and size.
- Compare before and after pictures; speed that loses visible detail needs the user's agreement.
- Software drawing in a headless browser is good for comparing versions, not for promising a speed. Say so, and ask for a try on the slowest real computer.

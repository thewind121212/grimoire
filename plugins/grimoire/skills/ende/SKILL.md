---
name: ende
description: Turns photos of any one real thing into a detailed 3D object that can be turned around in a web page and shared as a page, zip or GLB file - flowers, a vase, furniture, food, a product, a gadget, a machine. Works from the user's photos, finds the missing angles, builds each part separately, and compares the result with the photos; teardown only when wanted. Use when the user names ende, or when the build skill has decided that the request is one object, not a place. A review of a finished object belongs to the critique skill.
---

# Photo to 3D object

The result is judged on likeness and detail. Plain boxes and guessed shapes get rejected, so look at real photos before building and compare with them after.

**Three rules hold for every object, and scripts enforce them:**
1. **As good as the cup.** `assets/bar/cup.jpg` is the coffee cup the user named as the bar. Look at it and read `references/cup.md` before building. Every object, also a simple one, must stand beside it seen from as near.
2. **Nothing goes through anything else.** `clash.mjs` measures the real shapes in the tests, after baking and in the gate. Plan the room between parts before building them.
3. **Everything is held, as in the real thing.** `assembly.mjs` follows every piece down to the ground and measures each joint by its kind. A ring, hinge or drawer keeps its play; a strap that stops 1 mm before its ring is refused.

This holds for the stone in a garden and the house on a far hill too. For things far away make the far version (`references/versions.md`), not a quicker shape by hand.

Start by asking; a wrong guess here costs a whole rebuild. Copy this list and tick it off:
```
- [ ] 1 Brief   - [ ] 2 Photos   - [ ] 3 Part sheet   - [ ] 4 Build
- [ ] 5 Bake for speed   - [ ] 6 Quality gate   - [ ] 7 User review
- [ ] 8 Teardown (only if wanted)   - [ ] 9 Share
```

## 1. Brief: ask before building
Read `references/brief.md` and follow it. In short: take what the user already said, ask only what is still open (object, photos, use and number of copies, weakest device) in **one message with at most 4 questions**, show a short summary with the defaults, and wait for a yes. Searching for photos may start earlier; building may not.

Keep the answers in `spec.md` in the project folder, `~/Projects/<name>-3d`; start from `assets/template/spec.md`. The quality gate refuses an object whose spec has open points.

## 2. Photos
Start with the user's photos, open each one, and list which views exist. Needed: front, side, back, top, one three-quarter view, and a close-up of each important part or material. Then find only the missing ones.

To choose among many, make a contact sheet: `bash <this skill>/scripts/sheet.sh sheet.png candidates/*.jpg`.

Read `references/photos.md` before searching or using any photo. It covers choosing, rights and private pictures.

If a view can't be found, say so and mark that side as inferred. Don't present a guess as the real thing.

## 3. Part sheet
Use the local [catalog](knowledge/README.md) for the specific part or joint under discussion. Run `node <this skill>/knowledge/focus.mjs ende build "camera strap"` with its actual name or relationship, or select an ID from the relevant menu. `near` are only titles to look at, `elsewhere` names the right phase. Use `inspect` for diagnosis. Read the selected card and its limits before applying it. Keep explicit exclusions, measurements and photo evidence, record the chosen IDs and assumptions in parts.md, and run the normal geometry checks even if no card applies. A request to inspect alone never authorizes changes.

Write `parts.md` in the project before coding. One row per part: name, size in cm, count, shape, colour, material, and evidence (`photo 3` or `inferred`). At least 8 rows; look for rims, feet, seams, screws, joints, drips. Add for every two parts that touch: which one lies outside, and by how many mm; and how it is held: set in, rests, through, linked, turns, slides (`references/joints.md`). Then the plan, from the photos and **before** building, one line for each way down: `held: strap > ring > lug > body > ground`, with the names used in `parts`. The gate compares it with what was built. Get sizes from a known size in the picture (a door, a hand, a bottle, a stated dimension) and measured pixels. Pick the **key photo**: the clearest angle, which step 6 is compared against.

This skill makes **one object at a time**. A whole room, street or city, weather and time of day belong to the `auberst` skill, which places these objects and lights them. Asked for one thing out of a photo of a whole room? Make only that thing, and ask nothing about the room.

## 4. Build
```
bash <this skill>/scripts/new.sh ~/Projects/<name>-3d     # the project folder; spec.md and parts.md already in it stay
```
This copies a working example, a pot of roses, then installs, tests and builds it. Replace `src/object.js`, keep the rest. Read `references/building.md` first: it has the helpers and the recipes for flowers, leaves, ceramic, glass, cloth, metal and printed labels.

For each distinct visible finish, use the same lookup with `ende material` and the finish name. Check grain direction, UV sets, roughness and silhouette against the reference before and after baking. Keep physical changes separate from appearance. For machined grain, transparent covers or marks behind an opening, use [finish checks](references/finish-check.md) before changing light.

Build the largest shapes first and compare early. Something with earth, sand or water in it: its section in `references/building.md` first; then look at it from **every** end, not only from the photo's side: open ends hide there. Every part is its own named group, named after the thing (`paper`, `bread`), not the material, so it can be changed, reused, taken apart alone and checked against the others.

`npm test` fails with `GOES THROUGH EACH OTHER` and says where. Move or reshape the part. Only a real joint goes into `joins` with its count (`references/building.md`). `NOT PUT TOGETHER` names what is held by nothing or a joint that would not work: build the missing eye, fold or pin, or name the joint (`references/joints.md`). Never close a gap that the real thing has.

**A tree, bush, house or greenhouse, or several different ones of a kind?** Read `references/outdoors.md`.

**Used in a scene, or more than one copy?** Read `references/versions.md` and make near, middle and far versions, so many copies stay smooth and don't flicker:
```
node versions.mjs && node build.mjs      # in the project: fit the budget, build object.html and crowd.html
bash <this skill>/scripts/measure.sh <project> <review folder>
```

## 5. Bake for speed: after the look is right, before the gate
While building, `node build.mjs` makes a draft that computes the whole shape on every opening. That is handy for changes and far too slow for others: one draft took 10-15 s on a user's older machine. So when the look is right:
```
bash <this skill>/scripts/bake.sh <project>                              # compute once here, drop triangles nobody can see
bash <this skill>/scripts/speed.sh <project>/object.html <out folder>    # as on a slow laptop, and without a graphics card
```
`bake.sh` also measures again whether something goes through and how much surface is bare (20 % at most), and refuses with `NOT FINISHED`. Open `baked/compare.png` once: top row before, bottom row after. Look at colour lines, relief, small holes and glass, because baking is where these get damaged. The order matters: baked too early, every change needs a new bake; baked after the gate, the damage goes out unseen. **After any later change, also a small one the user asks for, repeat steps 5 and 6.**

If it is `TOO SLOW` or looks different, read `references/speed.md`.

## 6. Quality gate: nothing is handed over unseen
```
bash <this skill>/scripts/review.sh <project>/dist <project>/object.html <key photo> <out folder> "az=0&el=10" "az=0&el=10&zoom=2.7&y=0.4"
```
It runs the project's tests (real numbers, stands on the ground, not too heavy), then makes **one sheet**, `review.png`: the photo, the same angle, a close-up, the back, light from behind, and night. It also opens and turns the real page and downloads the GLB; any `ERRORS` line stops the hand-over. Without a photo, give `-` and say so in `known_limits`. The last two arguments are the angle of the photo and the close-up; `x` and `y` (-1 to 1) move the close-up to the most important part.

1. Open the sheet and look for faults, not for confirmation. Compare each tile with the photo. Then open `finish.png`: the cup above, this object below, equally near. Fill in `cup`: five marks with what you saw; the cup is a 9, 8 is needed in each. The first sheet never passes: repair its three weakest points and make a second one.
2. Write in `review.json`, for every point, `pass` and one line in `seen` on what the picture shows. A fault you noticed means `false`, even a small one in the middle of the view.
3. Name the three things that look least real in `weakest`, even when everything passes. The maker of a thing sees its strong points first; this list is what the user hears about, and what to improve next.
4. Fix every failed point, build, run it again, and look at the new sheet.
5. `node <this skill>/scripts/gate.mjs check <project>/object.html <out folder>` must pass before giving the user a link, a file or an upload. It writes `gate.json`; scenes and the library ask for it. It refuses a build that changed after the review or is too slow, and for scene objects one that is too heavy, flickers, or was not measured.

Save effort: look at the sheet, not at single pictures, and re-review only the object that changed. After three rounds with the same point failing, change the approach or show it to the user. If they accept it, leave `pass` false and write their words beside it in `accepted`; the gate then lets it through and names it.

## 7. User review
Give the link first, then what is inferred, the joints the gate lists as `joined` or `holds`, the `weakest` points and the `known_limits`. Change what they name and leave approved parts alone. Expect several rounds.

## 8. Teardown, only if wanted
Fill in `teardown` in `src/object.js` (part name to `[x, y, z]` offset in cm); a slider then appears. Without it the page has none. List parts that can't be seen while it is closed in `inner: ['name']`: they are not drawn then, and not shaded black. Inside parts need their own photos, so go back to step 2 for them.

## 9. Share
Hand over an object that suits any scene: real size, standing on y = 0, centred, no sunlight or cast shadow painted into it. If it gives light itself (lamp, candle), make that part emissive and name it `light ...`, so a scene can put a real lamp there.
- **For a scene**: `src/object.js`, `kit.js`, `hooks.js`, `flowers.js`, `lod.js` and `tuned.js`; `src/crowd.js` shows how to place many copies. The GLB holds the near version only.
- **Page**: `node build.mjs`, result in `dist/`, plus `object.html`, one file that opens with a double click.
- **GLB file**: the page's download button. It opens in Blender and most 3D viewers.
- **Zip or public address**: follow the `web-ship` skill if it is available. Otherwise at least use relative addresses, compress the script, and search the output for private text.

**Into the library**, once the gate has passed: `node <this skill>/../library/scripts/library.mjs add <project>`. The user can then see it on the library page and use it in any scene. Leave it out if they want this object kept private to the project.

Publish only when asked. The person's own photos and the reference photos stay out of the package.

---
name: flemme
description: Builds realistic 3D human characters for the web - face, skin with pores, eyes, single-strand hair, hands, dressed body with a skeleton, expressions and movement - from a description or reference pictures, each person set by one character sheet. Use when the user names flemme, or asks to make, improve or animate a person, a character, a face, a head, hair, hands or a body in 3D, such as "lam nhan vat 3d", "lam khuon mat", "nhan vat xau qua, lam lai", "a barista for my cafe", "make her look real". Single things belong to ende, places to auberst, advice only to critique.
---

# Flemme: a person in 3D

People notice a wrong face at once. A ready-made figure with a skin picture and solid hair always looks like a doll, so the head is built here in full: a sculpted base head (CC0), painted skin, optical eyes, 100,000 single hairs. One file, `person.json`, says who it is.

```
- [ ] 1 Brief   - [ ] 2 Head   - [ ] 3 Review   - [ ] 4 Body and clothes
- [ ] 5 Hands   - [ ] 6 Movement   - [ ] 7 Into the scene   - [ ] 8 Fresh eyes
```
Only a head or portrait wanted? Steps 1-3 and 8. Show the head to the user before building a body for it.

## 1. Brief
Take what was said; ask only what is open, at most 3 questions in one message: who (age, looks, mood), clothes, where it is seen and what it does. A character already in the project stays as it is unless the user asks to change it.

**A character from a game or film, or a real person, as reference**: take the general direction (age, hair, mood, period) and make a new person; say so in one line. No copied game files. A real person's exact face only when it is the user's own or they have consent. Characters are adults unless the story clearly needs otherwise, and always dressed.

Write `spec.md`.

## 2. Head
```
bash <this skill>/scripts/doctor.sh             # what is missing; --fetch gets the base meshes and Python parts
bash <this skill>/scripts/new.sh ~/Projects/<name>-3d
cd ~/Projects/<name>-3d && ./make.sh            # draft, about 20 s; later only from the step that changed: ./make.sh 5
```
Edit `person.json`, not the code. Every setting, with ranges and starting values for different people: `references/person.md`. Change the large shapes first (jaw, chin, nose), then skin, brows, hair. Look after each round:
```
node tools/shoot.mjs shots/a.jpg 3 640 face left side back eye mouth
```
Something the settings can't do (glasses, freckle pattern, a new hairstyle, a scar): `references/building.md`.

## 3. Review
```
bash <this skill>/scripts/review.sh <project>
```
Open `shots/review.jpg` and `shots/moves.jpg` and look for faults. Go through the list in `references/faults.md`; it holds the faults that were really made, with their causes. The first sheet never passes: repair the three weakest points and make a second one. Write the three weakest that remain in `spec.md`.

When the look is right: `./make.sh 3 4096` for the final skin, then review once more.

## 4. Body and clothes
`./body.sh` makes the dressed body with 163 bones from `body` in `person.json`: `public/body.glb`, `shots/body-*.png`. It keeps every layer of cloth above the one beneath. How to choose clothes, fix layers and set this head on that body: `references/body.md`.

## 5. Hands
Never leave the body's own hands on a figure seen from nearer than 2 m. `references/body.md` has the section on hands.

## 6. Movement
The head comes with 11 acted scenes in `src/act.js` (smile, look round, thinking, listening ...). Eyes go first, the head follows, a blink goes with a big look. For the body read the section on movement in `references/body.md`: recorded motion for walking and standing, solved hands for work.

## 7. Into the scene
When transferring to Blender, follow the [skin channel mapping](references/building.md#blender-transfer) before evaluating light.

Light decides half of the skin: look at the character in the scene's own light, by day and by night, before changing colours. Weight, distance versions and packing: `references/building.md`. Keep the scene's previous build until the user has agreed.

## 8. Fresh eyes
The maker stops seeing the faults. Where subagents are allowed, give a new one only the pictures and `references/faults.md`, and ask for faults, not praise. Otherwise wait until everything else is done, then look at the sheet again from the back and the side first. Tell the user the link, the three weakest points, what was not tested, and the credits.

Publish only when asked.

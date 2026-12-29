---
name: build
description: The door to making anything in 3D for the web - decides by itself whether the request is one object (a vase, a chair, a cake), a person (a face, a barista) or a place (a cafe, a room, a shop), looks in the library for things that exist, and starts the right skill. Use whenever the user asks to make, draw, model or build something in 3D, to turn a photo into 3D, to add an object to a 3D scene, or to change one, even if they only say "lam 3d cai nay", "ve cai binh hoa 3d", "lam quan ca phe 3d", "lam boi canh" or "make this photo 3D".
---

# Build: an object, a person or a whole place?

Three skills do the work: `flemme` makes a **person**, `ende` makes one **object**, `auberst` makes a **place** and has all its objects made by `ende`, also those in the garden and in the distance. The user need not know that. Decide, say it in one sentence, begin.

## 1. Decide, stop at the first clear sign
1. **Their words.** A thing with a name of its own (vase, armchair, coffee machine, cake) is an object. Somewhere one can stand (room, cafe, shop, garden, corner of a kitchen) is a place. Words beat the photo: a photo of a whole room and "make the sofa" means only the sofa.
2. **Their list.** `use: id, id` or `dùng: id, id` comes from the library page: a place with these objects.
3. **Where they are.** `node <this skill>/../critique/scripts/what.mjs [folder]` says whether this is a scene or an object project. In a scene, "add a chair" means: get or make the chair, plug it in, look at it there. In an object project, "make it darker" is a change to that object.
4. **The photo.** One thing in the middle before a plain background: object. Walls, floor, many things: place.
5. **Still open?** Ask one question with two choices, naming what you see: "Only the table, or the whole corner of the cafe?" Nothing else yet.

| Request | Goes to |
|---|---|
| "binh hoa nay" + photo of a vase | `ende` |
| "lam cai sofa" + photo of a room | `ende`, the sofa only |
| "quan tra nho, dung: ban-an, den-tha" | `auberst` with these from the library |
| "them cai ghe vao phong khach" | library or `ende`, then `auberst` |
| a set table, a bouquet, a shelf with books | `ende`: it is handled as one piece. A place starts where people could stand in it |
| "lam cai nay" + photo of a room | ask |
| "lam co thu ngan", a face, a barista, better hair for her | `flemme`, also when the person stands in a scene |
| 5 chairs that differ | `ende` once each; no place |

Not 3D for the web (a flat picture, a video, a print file for a machine)? Say so and stop.

## 2. Say it
One sentence, so that a wrong guess costs nothing: "I take this as **one object**, the armchair; the room stays out." Go on without waiting, since the first step of both skills is a question anyway.

**Only an object wanted means only an object**: no questions about rooms, walking, light or time of day, and no scene offered along the way. At the end one line may say that it is in the library and can stand in a scene.

## 3. Look in the library
`node <this skill>/../library/scripts/library.mjs list <word>`. Something close: show its picture and ask, use it or make a new one. Nothing: go on. For a place, look up every kind on the list at once and ask once.

## 4. Hand over
Read the `SKILL.md` of the skill chosen (`<this skill>/../ende/SKILL.md`, `<this skill>/../flemme/SKILL.md` or `<this skill>/../auberst/SKILL.md`) and follow it from its first step, with what the user has already said. Don't ask again what is answered. For ids from the library: start the scene project, then `library.mjs use <scene> <id> ...`.

A change to something finished ("the sofa looks like plastic", "more plants") goes to the same skill: change it, run its checks again for what changed. Do only what was asked. Publish only when asked.

**Numbers from a critique** ("do 1 and 3"): read `advice.json` and `cost.json` in its folder, do them one after the other, then `node <this skill>/../critique/scripts/cost.mjs <project> <new folder> <old folder>/cost.json`. `HEAVIER`: make it lighter or take it back, and say so.

"Review", "gop y", "cham diem" about something finished: that is `critique`, not this skill. Never start it by yourself; at the end one line may say that it exists.

---
name: library
description: Shows every 3D object made so far on one page - pictures, search, turn each one around, take it as its own page or GLB file, or pick several for a new scene. Also lists objects, adds finished ones and plugs them into a scene. Use when the user wants to see, find or reuse 3D objects they already have, asks "co san cai ghe nao chua", "xem thu vien", "dung lai do cu", "what objects do we have", or names the grimoire library.
---

# The library of finished objects

One place for every object made with `ende`: `~/.grimoire/library`, outside the projects, so nothing is lost when a project goes away.
```
L=<this skill>/scripts/library.mjs
node $L open                       # the page, http://127.0.0.1:8790 ; run it in the background
node $L list chair                 # by name, id or kind, with the path of each picture
node $L add <object project>       # a finished object; --kind chair if it is not clear
node $L add-scene <scene project>  # every finished object of a scene
node $L use <scene> <id> <id>      # plugs them into a scene
node $L remove <id>                # moves it to removed/, nothing is deleted
```

## What the user wants decides what to do
| They say | Do |
|---|---|
| "show me the library" | `open` in the background, give the link. For a phone on the same network, only if asked: `open 8790 <address of this computer>` |
| "do we have a plant?" | `list plant` with the word in their language too; open the pictures, name the two or three that fit |
| "I want only the armchair" | The object alone: its link `http://127.0.0.1:8790/i/<id>/`, with the GLB button. No questions about rooms |
| "use these in a new place" | The `build` skill, with the ids as given. On the page they pick with +, write what place it is, and copy the command |
| "put the clock in the living room" | `use <scene> <id>`, then a slot in the plan (`auberst` skill), then build and look |

- Only finished objects get in: baked, with a part list. An unfinished one is named and left out; say why.
- `add` brings along the record of `ende`'s gate and the names of the real joints. "no record of ende's gate": it gets in, but every scene measures it (`inner.mjs`). `add` or `add-scene` again fetches the records for what is already there.
- The same object made again replaces the older one. Scenes that already use it keep their own copy.
- Before a new object is made, look here. Something close enough is offered with its picture, never used without saying so.
- `list` with a word also names finished objects in older scenes that were never added: look there before making a new one. `missing <scene>` lists what a scene still has to give.
- Not wanted here (private, or copied from somebody's page)? An empty file `private` in the object's folder.
- Nothing here is public. Before publishing or giving away an object, ask, and check that it copies nobody's brand.

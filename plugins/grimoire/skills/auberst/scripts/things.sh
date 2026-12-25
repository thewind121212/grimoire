#!/bin/bash
# things.sh <scene project> <id>...   prepares things/ inside the scene: one object project per id (a-z, 0-9, -) that shares its packages with the others, plus RULES.md, look.sh and list.txt. Existing ids stay as they are.
set -e
[ $# -ge 2 ] || { sed -n 2p "$0"; exit 1; }
H=$(dirname "$(readlink -f "$0")"); P=$(readlink -f "$1"); shift; [ -f "$P/plan.json" ] || { echo "$P is not a scene project"; exit 1; }
O=; for d in "$ENDE" "$H/../../ende" "$HOME/.claude/skills/ende" $(find "$HOME/.claude/plugins" -type d -path '*/skills/ende' 2>/dev/null); do [ -f "$d/scripts/bake.sh" ] && { O=$(readlink -f "$d"); break; }; done
[ -n "$O" ] || { echo "the ende skill was not found: install the grimoire set, or set ENDE to its folder"; exit 1; }
mkdir -p "$P/things"; cd "$P/things"; echo "$O" > .object-3d; for f in RULES.md look.sh; do [ -e $f ] || cp "$H/../assets/things/$f" .; done
[ -f list.txt ] || echo "# id  kind  [height of its top, only if something sticks out above it, else -]  [folder, if it is not things/id]" > list.txt
[ -d _base ] || { bash "$O/scripts/new.sh" _base > /dev/null; mv _base/node_modules node_modules; rm -rf _base/dist _base/object.html; }
for id in "$@"; do [[ $id =~ ^[a-z0-9][a-z0-9-]*$ ]] || { echo "not a usable id: $id"; exit 1; }; [ -e "$id" ] && { echo "$id is already there"; continue; }; cp -r _base "$id"; mkdir -p "$id/photos"; grep -qE "^$id\s" list.txt || echo "$id  ?" >> list.txt; done
echo "ready in $PWD. Next: crops into <id>/photos/1.png, the kinds into list.txt, sizes into the orders for the agents"

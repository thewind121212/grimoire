#!/bin/bash
# new.sh <folder>: a fresh working project, installed, tested and built. The folder may already hold spec.md, parts.md and photos; those stay as they are.
set -e
[ -n "$1" ] || { echo "usage: new.sh <new folder>"; exit 1; }
for f in src package.json build.mjs dist; do [ -e "$1/$f" ] && { echo "$1 already holds a project ($f): choose another folder"; exit 1; }; done
command -v npm >/dev/null || { echo "Node.js 20 or newer is needed (npm not found)"; exit 1; }
mkdir -p "$1"; T=$(dirname "$(readlink -f "$0")")/../assets/template; for f in "$T"/*; do [ -e "$1/$(basename "$f")" ] || cp -r "$f" "$1/"; done; cd "$1"
npm install --no-audit --no-fund --silent; npm test --silent; node build.mjs
echo "ready in $PWD: edit src/object.js, then: node build.mjs && node serve.mjs. When the look is right: bake.sh"

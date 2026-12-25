#!/bin/bash
# new.sh <folder>: a fresh scene project with a small example room. The folder may already hold spec.md, plan.json and photos; those stay as they are.
set -e
[ -n "$1" ] || { echo "usage: new.sh <new folder>"; exit 1; }
for f in src package.json build.mjs dist; do [ -e "$1/$f" ] && { echo "$1 already holds a project ($f): choose another folder"; exit 1; }; done
command -v npm >/dev/null || { echo "Node.js 20 or newer is needed (npm not found)"; exit 1; }
mkdir -p "$1/objects"; T=$(dirname "$(readlink -f "$0")")/../assets/template; for f in "$T"/*; do [ -e "$1/$(basename "$f")" ] || cp -r "$f" "$1/"; done; cd "$1"
npm install --no-audit --no-fund --silent; node check.mjs; node build.mjs
echo "ready in $PWD: edit plan.json, then: node check.mjs && node build.mjs && node serve.mjs"

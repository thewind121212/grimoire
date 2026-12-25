#!/bin/bash
# measure.sh <project folder> <review folder>
# For an object used in a scene: compares the near, middle and far version, looks for flicker, times the page.
# Writes measure.json (read by gate.mjs), versions.png (look at it) and one line in rounds.jsonl.
set -e
[ $# -eq 2 ] || { sed -n 2,4p "$0"; exit 1; }
P=$(readlink -f "$1"); mkdir -p "$2"; O=$(readlink -f "$2"); [ -f "$P/crowd.html" ] || { echo "no $P/crowd.html: put the versions line in spec.md, then run node versions.mjs && node build.mjs"; exit 1; }
C=${XDG_CACHE_HOME:-$HOME/.cache}/object-3d; H=$(dirname "$(readlink -f "$0")"); mkdir -p "$C/libs"
. "$H/browser.sh"
cp "$H/measure.mjs" "$H/../assets/template/spec.mjs" "$C/"; cd "$C" && node measure.mjs "$P" "$O"

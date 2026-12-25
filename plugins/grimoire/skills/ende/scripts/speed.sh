#!/bin/bash
# speed.sh <finished .html file> <review folder>: how long the page takes to show the object and how well it turns, as on a slow laptop and on a computer without a graphics card.
# Writes speed.json (read by gate.mjs).
set -e
[ $# -eq 2 ] || { sed -n 2,3p "$0"; exit 1; }
F=$(readlink -f "$1"); mkdir -p "$2"; O=$(readlink -f "$2"); C=${XDG_CACHE_HOME:-$HOME/.cache}/object-3d; H=$(dirname "$(readlink -f "$0")"); mkdir -p "$C/libs"
. "$H/browser.sh"
cp "$H/speed.mjs" "$C/"; cd "$C" && node speed.mjs "$F" "$O"

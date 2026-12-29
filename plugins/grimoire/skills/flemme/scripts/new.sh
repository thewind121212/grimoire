#!/bin/bash
# bash new.sh <project folder>: a new character project; files already in it stay
set -e; H=$(cd "$(dirname "$0")/.." && pwd); P=${1:?project folder}; bash "$H/scripts/doctor.sh" || exit 1
mkdir -p "$P/data" "$P/shots"; cp -rn "$H/assets/template/." "$P/"; [ -f "$P/.gitignore" ] || mv "$P/gitignore.txt" "$P/.gitignore"; rm -f "$P/gitignore.txt"
bash "$H/scripts/doctor.sh" --env > "$P/.env.sh"; cd "$P"; [ -d node_modules ] || npm install --no-audit --no-fund --silent
echo "ready: $P    fill in spec.md and person.json, then ./make.sh"

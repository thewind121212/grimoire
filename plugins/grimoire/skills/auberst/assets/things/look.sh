#!/bin/bash
# look.sh <id> [bake] ["front view"] ["other side"] ["close-up"]   makes <id>/sheet.png: photo | front / other side | close-up. Views like "az=0&el=10&zoom=1&y=0.3"
# With bake it also stores the finished shape and compares it (baked/compare.png). At most 3 run at once on this computer; others wait for any free place.
cd "$(dirname "$(readlink -f "$0")")" || exit 1; [ -d "$1" ] || { sed -n 2,3p "$0"; exit 1; }
ID=$1; shift; BAKE=; [ "$1" = bake ] && { BAKE=1; shift; }; S=$(cat .object-3d)/scripts; L=${TMPDIR:-/tmp}/scene-look-$(id -u)
until for n in 1 2 3; do exec 9>"$L-$n"; flock -n 9 && break; done && flock -n 9; do sleep 1; done
cd "$ID" || exit 1; timeout 60 npm test --silent > test.txt 2>&1 9>&-; R=$?; [ $R = 0 ] || { grep -E 'not ok|✖|Error|lowest|size cm' test.txt | head -12; [ $R = 124 ] && echo "stopped after 60 s: endless loop, or a noise table rebuilt for every pixel"; echo "TESTS FAILED"; exit 1; }; grep -E '^size cm|^triangles' test.txt
if [ -n "$BAKE" ]; then bash "$S/bake.sh" "$PWD" 2>&1 9>&- | grep -E 'baked:|alike|CHANGED|rror|FINISHED|THROUGH|LIKE THE CUP|^- |^joined|bare'; else node build.mjs > /dev/null 9>&- || exit 1; fi
mkdir -p shots; bash "$S/shoot.sh" "$PWD" shots "a=${1:-az=0&el=10}" "b=${2:-az=140&el=14}" "c=${3:-az=25&el=18&zoom=2.6&y=0.3}" 9>&- | grep -vE '^[abc] |live page'
F="scale=640:640:force_original_aspect_ratio=decrease,pad=640:640:(ow-iw)/2:(oh-ih)/2:gray,setsar=1,format=rgb24"; P=$(ls photos/*.png photos/*.jpg 2>/dev/null | head -1); [ -n "$P" ] || P=shots/a.png
ffmpeg -v error -y -i "$P" -i shots/a.png -i shots/b.png -i shots/c.png -filter_complex "[0]$F[a];[1]$F[b];[2]$F[c];[3]$F[d];[a][b][c][d]xstack=inputs=4:layout=0_0|w0_0|0_h0|w0_h0" -frames:v 1 sheet.png && echo "look at $PWD/sheet.png"

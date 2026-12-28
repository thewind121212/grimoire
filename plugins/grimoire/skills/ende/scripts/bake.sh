#!/bin/bash
# bake.sh <project folder>: computes the object once, here, and builds the page with the finished shape, so it opens at once on slow computers. Also checks that it still looks the same.
# Run it when the look is right, before the speed test and the quality gate, and again after every later change.
set -e
[ $# -eq 1 ] || { sed -n 2,3p "$0"; exit 1; }
P=$(readlink -f "$1"); [ -f "$P/bake.mjs" ] || { echo "no $P/bake.mjs: this project was made by an older version of the skill, see references/speed.md"; exit 1; }
C=${XDG_CACHE_HOME:-$HOME/.cache}/object-3d; H=$(dirname "$(readlink -f "$0")"); mkdir -p "$C/libs"
. "$H/browser.sh"
cd "$P"; W=$(mktemp -d); trap 'rm -rf "$W"' EXIT; V=("whole=az=20&el=14" "near=az=20&el=20&zoom=2.6" "open=az=35&el=15&open=1")
mkdir -p baked "$W/before" "$W/after"; rm -f baked/mark; node build.mjs >/dev/null; cp -r dist "$W/draft"
TOOLS="$C" node bake.mjs; node build.mjs
# the same three views before and after must look the same
bash "$H/shoot.sh" "$W/draft" "$W/before" "${V[@]}" > "$W/1.txt" & bash "$H/shoot.sh" "$P/dist" "$W/after" "${V[@]}" > "$W/2.txt" || { wait; cat "$W/2.txt"; exit 1; }
wait $! || { cat "$W/1.txt"; exit 1; }
BAD=0; for v in whole near open; do S=$(ffmpeg -v info -i "$W/before/$v.png" -i "$W/after/$v.png" -lavfi '[0]scale=440:-1[a];[1]scale=440:-1[b];[a][b]ssim' -f null - 2>&1 | grep -o 'All:[0-9.]*' | cut -d: -f2); echo "$v: $S alike"; awk "BEGIN{exit !($S < 0.9)}" && BAD=1; done
ffmpeg -v error -y -i "$W/before/whole.png" -i "$W/before/near.png" -i "$W/before/open.png" -i "$W/after/whole.png" -i "$W/after/near.png" -i "$W/after/open.png" -filter_complex "xstack=inputs=6:layout=0_0|w0_0|w0+w0_0|0_h0|w0_h0|w0+w0_h0,scale=1500:-1" -frames:v 1 baked/compare.png
# the number only catches gross damage: glitter lowers it, a lost relief hardly does. So look at the picture.
[ $BAD = 0 ] || { rm -f baked/mark; echo "BAKING CHANGED THE LOOK: see baked/compare.png (top before, bottom after) and references/speed.md"; exit 1; }
# on the finished shape: baking moves thin layers a little, so what was apart may now poke through; and it must be worked out like the cup
T="$H/../assets/template"; S=0; node "$T/clash.mjs" baked || S=1; node "$T/assembly.mjs" baked || S=1; node "$T/finish.mjs" || S=1
if [ $S = 1 ]; then [ -f "$P/clash.mjs" ] && { rm -f baked/mark; echo "NOT FINISHED: see the lines above and references/cup.md"; exit 1; }; echo "(older project: only a warning here, but the gate will refuse it)"; fi
echo "look at $P/baked/compare.png: the bottom row must look like the top row. Then speed.sh and review.sh"

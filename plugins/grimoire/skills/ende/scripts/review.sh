#!/bin/bash
# review.sh <folder with index.html> <finished .html file> <key photo or -> <out folder> [key view query] [close-up query]
# Runs the project's own tests, then makes one sheet to look at: photo, same angle, back / close-up, other side, light from behind, night. Also starts review.json for gate.mjs. Key photo "-": there is none.
set -e
[ $# -ge 4 ] || { sed -n 2,3p "$0"; exit 1; }
H=$(dirname "$(readlink -f "$0")"); mkdir -p "$4"; O=$(readlink -f "$4"); J=$(dirname "$(readlink -f "$2")"); K=${5:-az=0&el=10}; N=${6:-az=12&el=16&zoom=2.6}
[ ! -f "$J/package.json" ] || (cd "$J" && npm test --silent > "$O/test.txt" 2>&1) || { grep -E "not ok|✖|Error|lowest" "$O/test.txt" | head -8; echo "TESTS FAILED (all of it: $O/test.txt)"; exit 1; }
bash "$H/shoot.sh" "$1" "$O" "1key=$K" "2back=az=180&el=12" "3near=$N" "4side=az=62&el=14" "5through=az=0&el=8&light=back" "6night=az=25&el=10&light=night"
P=$3; [ "$P" = - ] && P=$O/1key.png
F="scale=500:500:force_original_aspect_ratio=decrease,pad=500:500:(ow-iw)/2:(oh-ih)/2:gray,setsar=1,format=rgb24"
ffmpeg -v error -y -i "$P" -i "$O/1key.png" -i "$O/3near.png" -i "$O/2back.png" -i "$O/5through.png" -i "$O/6night.png" -filter_complex "[0]$F[a];[1]$F[b];[2]$F[c];[3]$F[d];[4]$F[e];[5]$F[f];[a][b][c][d][e][f]xstack=inputs=6:layout=0_0|w0_0|w0+w0_0|0_h0|w0_h0|w0+w0_h0" -frames:v 1 "$O/review.png"
node "$H/gate.mjs" start "$2" "$O" "$3"; echo "look at $O/review.png, then fill in $O/review.json"

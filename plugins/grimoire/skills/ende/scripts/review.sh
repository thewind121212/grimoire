#!/bin/bash
# review.sh <folder with index.html> <finished .html file> <key photo or -> <out folder> [key view query] [close-up query]
# Runs the project's own tests, then makes one sheet to look at: photo, same angle, back / close-up, other side, light from behind, night. Also starts review.json for gate.mjs. Key photo "-": there is none.
set -e
[ $# -ge 4 ] || { sed -n 2,3p "$0"; exit 1; }
H=$(dirname "$(readlink -f "$0")"); mkdir -p "$4"; O=$(readlink -f "$4"); J=$(dirname "$(readlink -f "$2")"); K=${5:-az=0&el=10}; N=${6:-az=12&el=16&zoom=2.6}
[ ! -f "$J/package.json" ] || (cd "$J" && npm test --silent > "$O/test.txt" 2>&1) || { grep -E "not ok|✖|Error|lowest" "$O/test.txt" | head -8; echo "TESTS FAILED (all of it: $O/test.txt)"; exit 1; }
# a set (several whole things side by side): every one alone as well, and the near pictures from different ones
SET=($(node -e 'const f = process.argv[1]; if (require("fs").existsSync(f)) { const b = require("fs").readFileSync(f), d = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0))); if (d.set) console.log(d.tree.children.map((c) => c.part).filter(Boolean).join(" ")) }' "$J/baked/object.bin")); ONE=(); for i in "${!SET[@]}"; do ONE+=("s$i=only=${SET[$i]}&az=$((25 + i * 40))&el=12"); done
near() { [ ${#SET[@]} = 0 ] || echo "&only=${SET[$(($1 % ${#SET[@]}))]}"; }
bash "$H/shoot.sh" "$1" "$O" "${ONE[@]}" "1key=$K" "2back=az=180&el=12" "3near=$N" "4side=az=62&el=14" "5through=az=0&el=8&light=back" "6night=az=25&el=10&light=night" "c1=az=20&el=20&zoom=2.6$(near 0)" "c2=az=200&el=12&zoom=2.6$(near 1)" "c3=az=100&el=60&zoom=2.2$(near 2)" "c4=$N$(near 3)"
P=$3; [ "$P" = - ] && P=$O/1key.png
F="scale=500:500:force_original_aspect_ratio=decrease,pad=500:500:(ow-iw)/2:(oh-ih)/2:gray,setsar=1,format=rgb24"
ffmpeg -v error -y -i "$P" -i "$O/1key.png" -i "$O/3near.png" -i "$O/2back.png" -i "$O/5through.png" -i "$O/6night.png" -filter_complex "[0]$F[a];[1]$F[b];[2]$F[c];[3]$F[d];[4]$F[e];[5]$F[f];[a][b][c][d][e][f]xstack=inputs=6:layout=0_0|w0_0|w0+w0_0|0_h0|w0_h0|w0+w0_h0" -frames:v 1 "$O/review.png"
# above the coffee cup that is the bar, below this object from as near: front, back, from above, the most important part
G="scale=500:500,setsar=1,format=rgb24"; ffmpeg -v error -y -i "$H/../assets/bar/cup.jpg" -i "$O/c1.png" -i "$O/c2.png" -i "$O/c3.png" -i "$O/c4.png" -filter_complex "[0]setsar=1,format=rgb24[t];[1]$G[a];[2]$G[b];[3]$G[c];[4]$G[d];[a][b][c][d]hstack=4[r];[t][r]vstack" -frames:v 1 "$O/finish.png"
rm -f "$O/set.png"; if [ ${#SET[@]} -gt 1 ]; then IN=(); L=; M=; for i in "${!SET[@]}"; do IN+=(-i "$O/s$i.png"); M+="[$i]scale=500:500,setsar=1[v$i];"; L+="${L:+|}$((i % 4 * 500))_$((i / 4 * 500))"; done; ffmpeg -v error -y "${IN[@]}" -filter_complex "$M$(for i in "${!SET[@]}"; do printf '[v%s]' "$i"; done)xstack=inputs=${#SET[@]}:layout=$L:fill=gray" -frames:v 1 "$O/set.png"; echo "a set: also look at $O/set.png, one picture for each thing"; fi
node "$H/gate.mjs" start "$2" "$O" "$3"; echo "look at $O/review.png and $O/finish.png, then fill in $O/review.json"

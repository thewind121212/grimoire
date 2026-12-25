#!/bin/bash
# review.sh <scene project> <out folder>: checks the plan and makes wireframe.png: the key photo, the wireframe from the same place, the wireframe laid over the photo, the floor plan, and two more cameras
set -e
[ $# -eq 2 ] || { sed -n 2p "$0"; exit 1; }
P=$(readlink -f "$1"); H=$(dirname "$(readlink -f "$0")"); C=${XDG_CACHE_HOME:-$HOME/.cache}/object-3d; mkdir -p "$2" "$C/libs"; O=$(readlink -f "$2")
cd "$P"; node check.mjs; node build.mjs
. "$H/browser.sh"
read -r KEY FILE W HH REST < <(node -e 'const p=JSON.parse(require("fs").readFileSync("plan.json","utf8")),k=p.cameras.find((c)=>c.photo),[w,h]=k?.photo.size??[1500,1000],r=p.cameras.filter((c)=>c!==k).map((c)=>c.id),s=1200/w;console.log(k?.id??r.shift(),k?.photo.file??"-",1200,Math.round(h*s/2)*2,...r.slice(0,2))')
set -- $REST; S=${W}x${HH}; cp "$H/shoot.mjs" "$C/scene-shoot.mjs"
V=("1wire=cam=$KEY&style=wire@$S" "2lines=cam=$KEY&style=lines@$S" "3top=top&names@$S" "4a=cam=${1:-$KEY}&style=grey@$S" "5b=cam=${2:-$KEY}&style=grey@$S")
(cd "$C" && node scene-shoot.mjs "$P/dist" "$O" "${V[@]}")
F="scale=$W:$HH,setsar=1,format=gbrp"; PH=$FILE; [ "$FILE" = - ] && PH=$O/1wire.png
ffmpeg -v error -y -i "$PH" -i "$O/1wire.png" -i "$O/2lines.png" -i "$O/3top.png" -i "$O/4a.png" -i "$O/5b.png" -filter_complex "[0]$F,split[a][p];[p]eq=brightness=-0.12:saturation=0.5,format=gbrp[q];[2]$F[l];[q][l]blend=all_mode=screen,format=gbrp,split[o][big];[1]$F[b];[3]$F[c];[4]$F[d];[5]$F[e];[a][b][o][c][d][e]xstack=inputs=6:layout=0_0|w0_0|w0+w0_0|0_h0|w0_h0|w0+w0_h0,scale=2100:-1[s]" -map "[s]" -frames:v 1 "$O/wireframe.png" -map "[big]" -frames:v 1 "$O/overlay.png"
echo "look at $O/wireframe.png and $O/overlay.png"

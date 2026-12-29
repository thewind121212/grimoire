#!/bin/bash
# ./make.sh [first step 1..7] [skin size: 2048 draft, 4096 final]    person.json -> public/ -> dist/
#   1 base head  2 skin map  3 paint  4 face shapes  5 export  6 hair  7 page
# Changed only: skin, lips, liner -> 3 | sculpt, rest, iris, top -> 5 (then hair by itself) | brows, hair, lashes -> 6
set -e; cd "$(dirname "$0")"; F=${1:-1}; S=${2:-2048}; [ "$S" -le 4096 ] || { echo "4096 is the largest skin (8192 ran out of memory)"; exit 1; }; . ./.env.sh
[ -f data/to.so ] || gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC head/to.c -o data/to.so -lm
step() { [ "$F" -le "$1" ] || return 0; echo "== $1 $2"; shift 2; nice "$@"; }
step 1 "base head" "$BLENDER" -b -t 4 --python-exit-code 1 -P head/1-take.py > data/1.log 2>&1 || { tail -5 data/1.log; exit 1; }
step 2 "skin map" "$PY" head/2-map.py > data/2.log 2>&1 || { tail -5 data/2.log; exit 1; }
# paint, shapes + export, and hair do not need each other: together. Big skins go strip by strip to stay under 4 GB
paint() { rm -f data/strip*.npz; if [ "$S" -ge 4096 ]; then local n=$(( (S/2048)**2 )); for ((i=0;i<n;i++)); do nice "$PY" head/3-paint.py "$S" $i $n || return 1; done; nice "$PY" head/3b-join.py $n; else nice "$PY" head/3-paint.py "$S" && nice "$PY" head/3b-join.py; fi && rm -f data/strip*.npz; }
shape() { { [ "$F" -gt 4 ] || nice "$PY" head/4-shapes.py; } && nice "$PY" head/5-out.py; }
J=(); [ "$F" -le 3 ] && { paint > data/3.log 2>&1 & J+=("paint:3:$!"); }; [ "$F" -le 5 ] && { shape > data/5.log 2>&1 & J+=("shape:5:$!"); }; [ "$F" -le 6 ] && { nice "$PY" head/6-hair.py > data/6.log 2>&1 & J+=("hair:6:$!"); }
bad=0; for j in "${J[@]}"; do IFS=: read -r n l p <<< "$j"; if wait "$p"; then echo "ok $n: $(tail -1 data/$l.log)"; else echo "FAILED $n"; tail -5 data/$l.log; bad=1; fi; done; grep -H never data/6.log || true; [ $bad = 0 ] || exit 1
npx vite build 2>&1 | tail -1

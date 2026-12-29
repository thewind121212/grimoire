#!/bin/bash
# bash review.sh <project>: one sheet of everything to judge, the movements as a strip, and the page on a computer and a phone
cd "${1:?project folder}" && mkdir -p shots && rm -f shots/review.jpg shots/moves.jpg; [ -f dist/index.html ] || { echo "no dist/: run ./make.sh first"; exit 1; }
node tools/shoot.mjs shots/review.jpg 4 480 face left side back eye 'eye|M.F.lid=[.5,.5]' 'eye|M.F.lid=[1,1]' 'brow|M.F.lid=[0,0]' mouth 'mouth|M.F.smile=[1,1]' 'mouth|M.F.smile=[0,0];M.F.jaw=.4' 'bust|M.F.jaw=0;M.F.head=[.5,-.1,.05]' > shots/1.log 2>&1 & A=$!
node tools/strip.mjs shots/moves.jpg 1,2,4,5,6,9 6 320 > shots/2.log 2>&1 & B=$!
bad=0; wait $A || bad=1; wait $B || bad=1; node tools/page.mjs > shots/3.log 2>&1 || bad=1      # speed is measured alone
for l in 1 2 3; do cut -c1-400 shots/$l.log; done; for f in review moves; do [ -s shots/$f.jpg ] || { echo "MISSING shots/$f.jpg"; bad=1; }; done
grep -qiE 'TypeError|SyntaxError|not in place|shader error' shots/[123].log && bad=1; [ $bad = 0 ] && echo "open shots/review.jpg and shots/moves.jpg and look for faults" || { echo "ERRORS: do not hand over"; exit 1; }

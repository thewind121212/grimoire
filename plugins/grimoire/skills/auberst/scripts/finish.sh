#!/bin/bash
# finish.sh <scene project>: the final check of the finished page: light, sizes, a visitor's visit, the first picture. Ends with FINISHED or a list of what is wrong. Judging the pictures stays your job.
[ -n "$1" ] || { sed -n 2p "$0"; exit 1; }
cd "$1" || exit 1; BAD=(); node check.mjs approved > check.txt || { cat check.txt; BAD+=("the plan or spec.md is not ready"); }; grep 'not in objects' check.txt && BAD+=("objects are missing"); rm -f check.txt
if grep -qE '"page": *"live"' plan.json; then # the page people walk through
  node live.mjs light 384 || { echo "NOT FINISHED: the page was not built"; exit 1; }
  node held.mjs || BAD+=("something hangs in the air")
  node floats.mjs || BAD+=("something in the garden or the view hangs in the air (an older project first needs floats.mjs and sources.mjs from the skill's template): references/outside.md")
  node rims.mjs || BAD+=("a bed, pot or pond is open, bare, or its plants stand on top (an older project first needs rims.mjs and floats.mjs from the skill's template): references/earth.md")
  node apart.mjs || BAD+=("things go through each other (an older project first needs apart.mjs and clash.mjs from the skill's template)")
  node alive.mjs || BAD+=("the place is correct but not alive, and still carries the DRAFT mark: references/alive.md")
  node shots.mjs | tee shots.txt; [ "${PIPESTATUS[0]}" = 0 ] || BAD+=("a picture had an error"); D=$(grep -oE 'most [0-9]+' shots.txt | cut -d' ' -f2); rm -f shots.txt; [ "${D:-999}" -le 300 ] || BAD+=("$D draws in one view, 300 at most: join surfaces or drop materials")
  M=$(du -sm dist-live | cut -f1); [ "$M" -le 50 ] || BAD+=("$M MB to download, 50 at most")
  find dist-live -iname '*.jpg' -o -iname '*.png' -o -name 'spec.md' | grep . && BAD+=("a photo or the brief is in the page's folder")
  node visit.mjs || BAD+=("a visitor meets a problem")
  node xem.mjs || BAD+=("an object does not open, show or close when it is tapped")
  node moi.mjs || BAD+=("a first visitor waits too long or gets a coarse picture")
  node guard.mjs shoot all > guard.txt || BAD+=("the detail guard could not take its pictures"); rm -f guard.txt; node guard.mjs check || BAD+=("things are not detailed enough, or nobody has judged them: references/guard.md")
  node sources.mjs || BAD+=("something was not made with ende, perhaps outside or far away, and the user has not been asked: references/objects.md, references/outside.md")
  node edges.mjs || BAD+=("edges are jagged: review/edges/worst.png")
  node wow.mjs check || BAD+=("the last judgement is missing or too low: node wow.mjs shoot, references/wow.md")
  if [ ${#BAD[@]} -gt 0 ]; then printf 'NOT FINISHED\n'; printf -- '- %s\n' "${BAD[@]}"; exit 1; fi
  echo "FINISHED by the numbers ($D draws, $M MB). Now open review/live/sheet.png and every picture in review/visit/ and name the 3 worst things"; exit 0
fi
node sources.mjs || BAD+=("something was not made with ende, perhaps outside or far away, and the user has not been asked: references/objects.md, references/outside.md")
node floats.mjs || BAD+=("something in the garden or the view hangs in the air: references/outside.md")
node rims.mjs || BAD+=("a bed, pot or pond is open, bare, or its plants stand on top: references/earth.md")
node final.mjs light 1024 || { echo "NOT FINISHED: the page was not built"; exit 1; }
node look.mjs final | tee look.txt; D=$(grep -oE '[0-9]+ draws' look.txt | sort -n | tail -1 | cut -d' ' -f1); grep -qE 'error|WRONG' look.txt && BAD+=("a picture had an error"); rm -f look.txt
node near.mjs final || BAD+=("the close-ups were not made")
node around.mjs final || BAD+=("a side people can turn to is missing")
[ "${D:-999}" -le 150 ] || BAD+=("$D draws in one view, 150 at most: join surfaces or drop materials")
M=$(du -sm dist-final | cut -f1); [ "$M" -le 35 ] || BAD+=("$M MB to download, 35 at most")
find dist-final -iname '*.jpg' -o -iname '*.png' -o -name 'spec.md' | grep . && BAD+=("a photo or the brief is in the page's folder")
node try.mjs || BAD+=("a visitor meets errors or less than 30 pictures a second"); node try.mjs first 4 || BAD+=("the first picture misses things"); node try.mjs weak
if [ ${#BAD[@]} -gt 0 ]; then printf 'NOT FINISHED\n'; printf -- '- %s\n' "${BAD[@]}"; exit 1; fi
echo "FINISHED by the numbers ($D draws, $M MB). Now open review/final/compare.png, review/final/near.png, review/final/around-*.png and review/live/*.png and name the 3 worst things"

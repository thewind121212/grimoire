#!/bin/bash
# finish.sh <scene project>: the final check of the finished page: light, sizes, a visitor's visit, the first picture. Ends with FINISHED or a list of what is wrong. Judging the pictures stays your job.
[ -n "$1" ] || { sed -n 2p "$0"; exit 1; }
cd "$1" || exit 1; BAD=(); H=$(dirname "$(readlink -f "$0")")
# a larger download only with the user's own words
limit() { node -e 'const l = JSON.parse(require("fs").readFileSync("plan.json", "utf8")).limit; console.log(l?.mb > 0 && String(l.ok ?? "").length > 7 && !l.ok.includes("?") ? Math.ceil(l.mb) : process.argv[1])' "$1"; }
# the same fault in report after report means that nobody repairs it: count how often each one was found
again() { mkdir -p review; printf '%s\n' "${BAD[@]}" | node -e 'const fs = require("fs"), f = "review/faults.json", old = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {}, now = {}; for (const l of fs.readFileSync(0, "utf8").split("\n").filter(Boolean)) { const k = l.replace(/[\d.]+/g, "#"); now[k] = (old[k] ?? 0) + 1; if (now[k] > 1) console.log(`FOUND ${now[k]} TIMES NOW: ${l.slice(0, 110)}`) } fs.writeFileSync(f, JSON.stringify(now, null, 1)); if (Object.values(now).some((n) => n > 1)) console.log("Repair these first, before anything new. If you can not, show the user the picture and let them decide; do not only report it again.")'; }
 node check.mjs approved > check.txt || { cat check.txt; BAD+=("the plan or spec.md is not ready"); }; grep 'not in objects' check.txt && BAD+=("objects are missing"); rm -f check.txt
if grep -qE '"page": *"live"' plan.json; then # the page people walk through
  node live.mjs light 384 || { echo "NOT FINISHED: the page was not built"; exit 1; }
  node held.mjs || BAD+=("something hangs in the air")
  node floats.mjs || BAD+=("something in the garden or the view hangs in the air (an older project first needs floats.mjs and sources.mjs from the skill's template): references/outside.md")
  node rims.mjs || BAD+=("a bed, pot or pond is open, bare, or its plants stand on top (an older project first needs rims.mjs and floats.mjs from the skill's template): references/earth.md")
  node apart.mjs || BAD+=("things go through each other (an older project first needs apart.mjs and clash.mjs from the skill's template)")
  node alive.mjs || BAD+=("the place is correct but not alive, and still carries the DRAFT mark: references/alive.md")
  node shots.mjs | tee shots.txt; [ "${PIPESTATUS[0]}" = 0 ] || BAD+=("a picture had an error"); D=$(grep -oE 'most [0-9]+' shots.txt | cut -d' ' -f2); rm -f shots.txt; [ "${D:-999}" -le 300 ] || BAD+=("$D draws in one view, 300 at most: join surfaces or drop materials")
  M=$(du -sm dist-live | cut -f1); L=$(limit 50); [ "$M" -le "$L" ] || BAD+=("$M MB to download, $L at most. Make it lighter, or ask the user; their yes goes into plan.json: \"limit\": { \"mb\": 80, \"ok\": \"their words, with the date\" }")
  find dist-live -iname '*.jpg' -o -iname '*.png' -o -name 'spec.md' | grep . && BAD+=("a photo or the brief is in the page's folder")
  node out.mjs > out.txt || { cat out.txt; BAD+=("the view out of the place: references/outside.md (an older project first needs out.mjs from the skill's template)"); }; rm -f out.txt; node out.mjs check || BAD+=("nobody has looked out, or it is not good enough: open review/out/sheet.png and every picture beside it, fill in review/out/seen.json")
  node visit.mjs || BAD+=("a visitor meets a problem")
  node xem.mjs || BAD+=("an object does not open, show or close when it is tapped")
  node moi.mjs || BAD+=("a first visitor waits too long or gets a coarse picture")
  node guard.mjs shoot all > guard.txt || BAD+=("the detail guard could not take its pictures"); rm -f guard.txt; node guard.mjs check || BAD+=("things are not detailed enough, or nobody has judged them: references/guard.md")
  node sources.mjs || BAD+=("something was not made with ende, perhaps outside or far away, and the user has not been asked, or an old object goes through itself (an older project first needs sources.mjs, inner.mjs, pierce.mjs, assembly.mjs and clash.mjs from the skill's template): references/objects.md, references/outside.md")
  node edges.mjs || BAD+=("edges are jagged: review/edges/worst.png")
  node wow.mjs check || BAD+=("the last judgement is missing or too low: node wow.mjs shoot, references/wow.md")
  if [ ${#BAD[@]} -gt 0 ]; then printf 'NOT FINISHED\n'; printf -- '- %s\n' "${BAD[@]}"; again; exit 1; fi
  node "$H/../../library/scripts/library.mjs" missing . 2>/dev/null | grep -v "^every" && echo "note: put them there once the user likes them: library.mjs add-scene ."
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
M=$(du -sm dist-final | cut -f1); L=$(limit 35); [ "$M" -le "$L" ] || BAD+=("$M MB to download, $L at most (or \"limit\" in plan.json, only with the user's words)")
find dist-final -iname '*.jpg' -o -iname '*.png' -o -name 'spec.md' | grep . && BAD+=("a photo or the brief is in the page's folder")
node try.mjs || BAD+=("a visitor meets errors or less than 30 pictures a second"); node try.mjs first 4 || BAD+=("the first picture misses things"); node try.mjs weak
if [ ${#BAD[@]} -gt 0 ]; then printf 'NOT FINISHED\n'; printf -- '- %s\n' "${BAD[@]}"; again; exit 1; fi
echo "FINISHED by the numbers ($D draws, $M MB). Now open review/final/compare.png, review/final/near.png, review/final/around-*.png and review/live/*.png and name the 3 worst things"

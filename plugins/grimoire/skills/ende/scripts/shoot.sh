#!/bin/bash
# shoot.sh <project folder> <out folder> name=query...   one picture per view, e.g. "front=az=0&el=8" "open=az=35&el=15&open=1"
# az: degrees round the object, el: degrees up, zoom: 1 = whole object, open: 0..1 teardown. Needs Chromium from Playwright.
set -e
[ $# -ge 3 ] || { sed -n 2,3p "$0"; exit 1; }
C=${XDG_CACHE_HOME:-$HOME/.cache}/object-3d; H=$(dirname "$(readlink -f "$0")"); mkdir -p "$C/libs" "$2"
D=$(readlink -f "$1"); [ -f "$D/index.html" ] || D=$D/dist; [ -f "$D/index.html" ] || { echo "no $D/index.html: run node build.mjs first"; exit 1; }
. "$H/browser.sh"
cp "$H/shoot.mjs" "$C/"; OUT=$(readlink -f "$2"); shift 2
cd "$C" && node shoot.mjs "$D" "$OUT" "$@"

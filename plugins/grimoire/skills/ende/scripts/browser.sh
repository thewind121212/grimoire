# Used by shoot.sh and measure.sh: finds Chromium and its libraries, sets CHROME and LD_LIBRARY_PATH. Needs C, the cache folder.
B=$(ls -d "$HOME"/.cache/ms-playwright/chromium-*/chrome-linux*/chrome 2>/dev/null | sort -V | tail -1)
[ -x "$B" ] || { echo "no Chromium: run  npx playwright install chromium"; exit 1; }
[ -d "$C/node_modules/playwright-core" ] || (cd "$C" && npm init -y >/dev/null && npm i --silent --no-audit --no-fund playwright-core)
export LD_LIBRARY_PATH="$C/libs/usr/lib/x86_64-linux-gnu"
if ldd "$B" | grep -q 'not found' && command -v apt-get >/dev/null; then # unpacked into the cache, nothing is installed
  mkdir -p "$C/debs"; (cd "$C/debs" && apt-get download libnspr4 libnss3 >/dev/null && for f in *.deb; do dpkg-deb -x "$f" ../libs; done)
fi
if ldd "$B" | grep 'not found'; then echo "the libraries above are missing"; exit 1; fi
export CHROME="$B"

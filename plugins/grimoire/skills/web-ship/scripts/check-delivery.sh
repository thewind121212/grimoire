#!/bin/bash
# What a visitor really downloads: check-delivery.sh https://host/path/index.html
set -u; page=${1:?usage: check-delivery.sh <page address>}; page=${page%%\?*}; h=$(mktemp); trap 'rm -f "$h"' EXIT
origin=$(grep -oE '^https?://[^/]+' <<<"$page"); dir=${page%/*}/; [ "$page" = "$origin" ] && dir=$origin/
one() { local s raw enc cache note=
  s=$(curl -sS -m 30 -o /dev/null -D "$h" -H 'Accept-Encoding: br, gzip, zstd' -w '%{http_code} %{size_download}' "$1") || return
  raw=$(curl -s -m 30 -o /dev/null -H 'Accept-Encoding: identity' -w '%{size_download}' "$1")
  enc=$(grep -i '^content-encoding:' "$h" | tail -1 | cut -d: -f2 | tr -d ' \r'); cache=$(grep -i '^cache-control:' "$h" | tail -1 | cut -d: -f2- | tr -d '\r')
  [ -z "$enc" ] && [ "$raw" -gt 2048 ] && grep -qiE '^content-type:.*(html|javascript|css|json|svg|wasm)' "$h" && note='  <-- NOT COMPRESSED'
  echo "${s% *}  sent ${s#* } of $raw bytes  encoding:${enc:-none}  cache:${cache:- none}  $1$note"; }
one "$page"
curl -s -m 30 --compressed "$page" | grep -oE '(src|href)="[^"#]+\.(m?js|css|json|svg|wasm|bin)(\?[^"]*)?"' | sed -E 's/^[a-z]+="//; s/"$//' | sort -u | head -30 | while read -r u; do
  case $u in http*) ;; //*) u=${origin%%:*}:$u;; /*) u=$origin$u;; *) u=$dir${u#./};; esac; one "$u"; done

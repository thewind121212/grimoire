#!/bin/bash
# sheet.sh <out.png> <photo>...   contact sheet, 6 across, each photo with its file name; unreadable files are listed and skipped
[ $# -ge 2 ] || { sed -n 2p "$0"; exit 1; }
command -v ffmpeg >/dev/null || { echo "ffmpeg not found: open the photos one by one"; exit 1; }
out=$1; shift; t=$(mktemp -d); trap 'rm -rf "$t"' EXIT; n=0
for f in "$@"; do name=$(basename "${f%.*}" | tr -cd 'A-Za-z0-9_-')
  if ffmpeg -v quiet -y -i "$f" -frames:v 1 -vf "scale=300:280:force_original_aspect_ratio=decrease,pad=300:310:(ow-iw)/2:0:white,setsar=1,format=rgb24,drawtext=text='$name':x=8:y=286:fontsize=18" "$t/$(printf %03d $n).png"; then n=$((n+1)); else echo "unreadable: $f"; fi; done
[ $n -gt 0 ] || { echo "no readable photo"; exit 1; }
ffmpeg -v error -y -i "$t/%03d.png" -vf "tile=6x$(( (n + 5) / 6 )):color=white" -frames:v 1 "$out" && echo "$n photos in $out"

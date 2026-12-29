#!/bin/bash
# bash doctor.sh [--env|--fetch]: is everything here to build a character? --env prints the paths, --fetch gets what is missing (about 50 MB, and Python packages)
C=${XDG_CACHE_HOME:-$HOME/.cache}; F=$C/flemme; V=1.4.1; bad=0
BLENDER=${BLENDER:-$(ls -d "$HOME"/.local/opt/blender-*/blender 2>/dev/null | sort -V | tail -1)}; [ -n "$BLENDER" ] || BLENDER=$(command -v blender)
look() { find "$F" "$C/ban-tay/hbm" -name human_base_meshes_bundle.blend 2>/dev/null | head -1; }; BUNDLE=${FLEMME_BUNDLE:-$(look)}
MPFB=${FLEMME_MPFB:-$(for d in "$F/blender" "$C/cafe-nguoi/blender"; do [ -n "$(find "$d" -maxdepth 4 -type d -name mpfb 2>/dev/null | head -1)" ] && { echo "$d"; break; }; done)}
ASSETS=${FLEMME_ASSETS:-$(for d in "$F/assets" "$C/cafe-nguoi/unpack"; do [ -d "$d/clothes" ] && { echo "$d"; break; }; done)}
good() { [ -x "$1" ] && "$1" -c 'import numpy,scipy,skimage,PIL' 2>/dev/null; }; PY=; for p in "$F/venv/bin/python" "$C/ban-tay/venv/bin/python" "$(command -v python3)"; do good "$p" && { PY=$p; break; }; done
if [ "$1" = --fetch ]; then mkdir -p "$F"
  [ -n "$PY" ] || { python3 -m venv "$F/venv" && "$F/venv/bin/pip" -q install numpy scipy scikit-image pillow && PY=$F/venv/bin/python; }
  [ -n "$BUNDLE" ] || { curl -fL --retry 2 -o "$F/hbm.zip" "https://download.blender.org/demo/asset-bundles/human-base-meshes/human-base-meshes-bundle-v$V.zip" && mkdir -p "$F/hbm" && unzip -qo "$F/hbm.zip" -d "$F/hbm" && BUNDLE=$(look); }; fi
if [ "$1" = --env ]; then printf 'export BLENDER=%q PY=%q FLEMME_BUNDLE=%q FLEMME_MPFB=%q FLEMME_ASSETS=%q\n' "$BLENDER" "$PY" "$BUNDLE" "$MPFB" "$ASSETS"; exit; fi
say() { if [ -n "$2" ]; then echo "ok       $1: $2"; else echo "MISSING  $1: $3"; bad=1; fi; }
say Blender "$BLENDER" "install Blender 4.5 or newer (blender.org), or set BLENDER"
say "base meshes" "$BUNDLE" "run: bash doctor.sh --fetch"
say Python "$PY" "run: bash doctor.sh --fetch (numpy, scipy, scikit-image, pillow)"
for c in gcc node npm; do say $c "$(command -v $c)" "install it"; done
[ -n "$MPFB" ] && [ -n "$ASSETS" ] && echo "ok       body and clothes: $MPFB, $ASSETS" || echo "optional body and clothes: MPFB or its assets not found; the head works without (references/body.md)"
exit $bad

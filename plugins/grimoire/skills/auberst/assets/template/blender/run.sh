#!/bin/bash
# blender/run.sh <result>[,<result>...] -- <arguments for Blender>: runs Blender so that a failed run can't look like a finished one.
# Blender itself ends with "0" after a Python error, and the old picture is still there. Here every result must be newer than the start. One run at a time, with a limit on memory (MEM=9G), temporary files on the disk.
[ "$2" = -- ] && [ $# -ge 3 ] || { sed -n 2,3p "$0"; exit 1; }
WANT=$1; shift 2; CACHE=${XDG_CACHE_HOME:-$HOME/.cache}/auberst; mkdir -p "$CACHE/tmp"; export TMPDIR="$CACHE/tmp"
B=$BLENDER; [ -n "$B" ] || B=$(command -v blender) || B=$(ls -d "$HOME"/.local/opt/blender-*/blender 2>/dev/null | sort -V | tail -1); [ -x "$B" ] || { echo "BLENDER FAILED: not found (references/blender.md)"; exit 1; }
[ -n "$MEM" ] || MEM=$(awk '/MemTotal/ { printf "%dM", $2 / 1024 * 0.4 }' /proc/meminfo 2>/dev/null); CAP=()
if [ -n "$MEM" ] && systemd-run --user --scope -q true 2>/dev/null; then CAP=(systemd-run --user --scope -q -p "MemoryMax=$MEM" -p MemorySwapMax=0); else echo "## no memory limit on this system: close other programs first"; fi
command -v flock >/dev/null && { exec 9> "$CACHE/blender.lock"; flock -n 9 || { echo "## another Blender is working, waiting for it"; flock 9; }; }
START=$(mktemp "$CACHE/tmp/start-XXXXXX"); LOG=$CACHE/blender.log; trap 'rm -f "$START"' EXIT; sleep 0.02
"${CAP[@]}" "$B" -b --python-exit-code 1 "$@" > "$LOG" 2>&1 9>&-; S=$?
grep -E '^##|points,|: mean|worked out|Error|Traceback|^  File' "$LOG" | cut -c1-300
BAD=(); [ $S = 0 ] || BAD+=("it ended with $S$([ $S = 137 ] && echo ": more memory than $MEM")")
IFS=, read -ra R <<< "$WANT"; for f in "${R[@]}"; do if [ ! -s "$f" ]; then BAD+=("$f was not made"); elif [ ! "$f" -nt "$START" ]; then BAD+=("$f is an OLD one"); fi; done
[ ${#BAD[@]} = 0 ] || { tail -8 "$LOG" | cut -c1-300; printf 'BLENDER FAILED: %s\n' "${BAD[@]}"; echo "all of it: $LOG"; exit 1; }

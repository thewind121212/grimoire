#!/bin/bash
# ./body.sh: the dressed, rigged body (needs MPFB and its clothes, see doctor.sh). At most 4 GB of memory
cd "$(dirname "$0")"; . ./.env.sh; [ -n "$FLEMME_MPFB" ] || { echo "no MPFB found: see references/body.md of the skill"; exit 1; }
export BLENDER_USER_RESOURCES=$FLEMME_MPFB FLEMME_ASSETS
nice "$BLENDER" -b -t 4 --python-exit-code 1 -P body/body.py > data/body.log 2>&1; r=$?; grep -E '^(BONES|LAYER|PART|GLB|NO TARGET|no )' data/body.log; [ $r = 0 ] || { tail -8 data/body.log; exit $r; }

#!/usr/bin/env bash
# Usage: render.sh <build dir> <out.mp4> [extra hyperframes flags...]
# Runs the pinned hyperframes CLI with core's spawn env (core/src/render/hyperframes.ts), cwd = build dir,
# -f 30 -q looks, default workers. Prints wall seconds, the load before, and the gpuMode lines; full log next to the mp4.
set -euo pipefail
BUILD=$(realpath "$1"); OUT=$(realpath -m "$2"); shift 2
HF=/home/c1193/repo/creativeStudio/animationTool/core/node_modules/.bin/hyperframes
LOG="${OUT%.mp4}.log"
mkdir -p "$(dirname "$OUT")"
echo "running renders before: $(pgrep -fc '[h]yperframes render' || true); load: $(cut -d' ' -f1-3 /proc/loadavg)"
t0=$(date +%s.%N)
( cd "$BUILD" && HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1 HYPERFRAMES_NO_UPDATE_CHECK=1 HYPERFRAMES_NO_AUTO_INSTALL=1 \
  "$HF" render -c index.html -o "$OUT" -f 30 -q looks "$@" ) > "$LOG" 2>&1 && code=0 || code=$?
t1=$(date +%s.%N)
echo "exit $code, wall $(echo "$t1 - $t0" | bc) s, log $LOG"
grep -o 'browserGpuMode probe → [a-z]*' "$LOG" | tail -1 || true
grep -o '"browserGpuMode":"[a-z]*"' "$LOG" | sort | uniq -c || true

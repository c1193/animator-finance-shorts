#!/usr/bin/env bash
# Composite safe-overlay.png on every check still: <check dir> -> <out dir>. Usage: tools/composite.sh out/check out/overlay
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
src="$1"; dst="$2"; mkdir -p "$dst"
for f in "$src"/at-*.png; do
  ffmpeg -v error -y -i "$f" -i "$here/safe-overlay.png" -filter_complex "[0][1]overlay=0:0:format=auto" -frames:v 1 "$dst/$(basename "$f")"
done
ls "$dst" | wc -l

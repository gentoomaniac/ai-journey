#!/usr/bin/env bash
# One PNG per slide and theme, via headless Chrome, into $SCRATCH/shots.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
scratch="${SCRATCH:-$HOME/.cache/ai-journey-work/dev-site}"
out="$scratch/shots"
mkdir -p "$out" "$scratch/chrome"
export TMPDIR="${TMPDIR:-$HOME/.cache/ai-journey-work/tmp}"

slide_count=$(grep -c '<section class="slide' "$root/index.html")

# Headless Chrome here maps preferredColorScheme 0 to dark and 1 to light.
for theme in light dark; do
  scheme=1
  [ "$theme" = dark ] && scheme=0
  for n in $(seq 1 "$slide_count"); do
    google-chrome-stable --headless=new --disable-gpu --hide-scrollbars \
      --user-data-dir="$scratch/chrome" --window-size=1600,900 \
      --blink-settings=preferredColorScheme="$scheme" \
      --virtual-time-budget=2000 \
      --screenshot="$out/$(printf '%02d' "$n")-$theme.png" \
      "file://$root/index.html#$n" 2>/dev/null
  done
done
echo "wrote $((slide_count * 2)) screenshots to $out"

#!/usr/bin/env bash
# One PNG per slide and theme, via headless Chrome, into $SCRATCH/shots.
# PAGE picks the deck (default index.html; dk2/index.html is the second one).
# THEMES ("light dark") and SLIDES (default: all) narrow what is rendered; SITE_ROOT renders another copy of the site.
set -euo pipefail

root="${SITE_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}"
scratch="${SCRATCH:-$HOME/.cache/ai-journey-work/dev-site}"
page="${PAGE:-index.html}"
out="$scratch/shots"
mkdir -p "$out" "$scratch/chrome"
export TMPDIR="${TMPDIR:-$HOME/.cache/ai-journey-work/tmp}"

slide_count=$(grep -c '<section class="slide' "$root/$page")
themes="${THEMES:-light dark}"
slides="${SLIDES:-$(seq 1 "$slide_count")}"

# Headless Chrome here maps preferredColorScheme 0 to dark and 1 to light.
for theme in $themes; do
  scheme=1
  [ "$theme" = dark ] && scheme=0
  for n in $slides; do
    google-chrome-stable --headless=new --disable-gpu --hide-scrollbars \
      --user-data-dir="$scratch/chrome" --window-size=1600,900 \
      --blink-settings=preferredColorScheme="$scheme" \
      --virtual-time-budget=2000 \
      --screenshot="$out/$(printf '%02d' "$n")-$theme.png" \
      "file://$root/$page#$n" 2>/dev/null
  done
done
echo "wrote screenshots of slides $(echo $slides) ($themes) to $out"

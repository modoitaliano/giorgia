#!/bin/sh
# Renders the TV standby card (src/templates/assets/modoitaliano-tv-standby.svg) to the 1920x1080 PNG that ships
# beside it. Needs Chrome or Chromium: CHROME=/path/to/chrome sh scripts/render-standby.sh
set -eu
cd "$(dirname "$0")/.."
chrome="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
"$chrome" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1920,1080 --default-background-color=000000ff --virtual-time-budget=4000 \
  --allow-file-access-from-files \
  --screenshot="$PWD/src/templates/assets/modoitaliano-tv-standby.png" \
  "file://$PWD/src/templates/assets/modoitaliano-tv-standby.svg" >/dev/null 2>&1

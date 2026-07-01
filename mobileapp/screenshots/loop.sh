#!/bin/bash
# Screenshot agent: capture the THREE MAIN PAGES (explore, applications, profile),
# light+dark, every 2 minutes. Keeps ALL runs in screenshots/archive/<timestamp>
# and mirrors newest into latest/.
cd "$(dirname "$0")/.." || exit 1
echo "[loop] screenshot agent started (3 main pages, every 120s) pid $$"
while true; do
  node screenshots/shoot.js --only explore,applications,profile --tag loop >> screenshots/loop.log 2>&1
  sleep 120
done

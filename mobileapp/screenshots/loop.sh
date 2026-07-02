#!/bin/bash
# Screenshot agent: capture the CHECKLIST PAGES (checklist, checklist-preview),
# light+dark, every 2 minutes. LATEST ONLY — writes straight into screenshots/latest/
# (no timestamped archive), so the folder always holds only the newest screenshots.
cd "$(dirname "$0")/.." || exit 1
echo "[loop] screenshot agent started (checklist pages, latest-only, every 120s) pid $$"
while true; do
  node screenshots/shoot.js --only checklist,checklist-demo,checklist-preview --latest-only >> screenshots/loop.log 2>&1
  sleep 120
done

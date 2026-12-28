#!/usr/bin/env bash
set -euo pipefail

# Marble Stoops local pre-push verification script.
# Usage:
#   ./scripts/verify_local.sh         # R checks, JS checks, Quarto build, rendered HTML validation
#   ./scripts/verify_local.sh --a11y  # Also run pa11y-ci@5.0.0 against 127.0.0.1:4173

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

RUN_A11Y=false
if [[ "${1:-}" == "--a11y" ]]; then
  RUN_A11Y=true
fi

echo "==> 1. Data & schema validation (scripts/check.R)"
Rscript scripts/check.R

echo "==> 2. Publication regression checks (scripts/test_publication.R)"
Rscript scripts/test_publication.R

echo "==> 3. JavaScript syntax, zero-innerHTML, and calculator unit tests"
node --check _extensions/site-assets/site.js
node --check sw.js
if grep -n "innerHTML" _extensions/site-assets/site.js; then
  echo "ERROR: innerHTML found in _extensions/site-assets/site.js" >&2
  exit 1
fi
node scripts/test_calculators.js

echo "==> 4. Full Quarto build (build.R)"
Rscript build.R

echo "==> 5. Rendered HTML & asset validation (scripts/check_site.R)"
Rscript scripts/check_site.R --self-test
Rscript scripts/check_site.R docs /marblestoops/

if [[ "$RUN_A11Y" == true ]]; then
  echo "==> 6. Accessibility check (pa11y-ci@5.0.0)"
  python3 -m http.server 4173 --bind 127.0.0.1 --directory docs >/dev/null 2>&1 &
  SERVER_PID=$!
  trap 'kill "$SERVER_PID" 2>/dev/null || true' EXIT
  sleep 2
  npx --yes pa11y-ci@5.0.0 --config .pa11yci.json
fi

echo "All local checks passed."

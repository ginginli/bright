#!/bin/bash
# Submit live sitemap URLs to IndexNow after the key file is deployed.
# Usage: ./indexnow-submit.sh
#        ./indexnow-submit.sh --wait
#        ./indexnow-submit.sh --dry-run
set -euo pipefail
cd "$(dirname "$0")"
exec python3 scripts/submit-indexnow.py "$@"

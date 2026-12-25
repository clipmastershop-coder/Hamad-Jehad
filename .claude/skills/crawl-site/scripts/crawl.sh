#!/bin/bash
# crawl.sh <out-folder> <url>...
set -e
V="${CRAWL_VENV:-$HOME/.cache/crawl-site}"
"$V/bin/python" -c 'import crawl4ai' 2>/dev/null || { python3 -m venv "$V"; "$V/bin/pip" install -q --disable-pip-version-check crawl4ai==0.9.7; }
export CRAWL4AI_NO_CLOUD_NOTICE=1
exec "$V/bin/python" -I "$(realpath "$(dirname "$0")")/crawl.py" "$@"

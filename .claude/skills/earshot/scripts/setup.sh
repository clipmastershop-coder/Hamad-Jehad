#!/usr/bin/env bash
# Installs Earshot (MIT, github.com/Leonxlnx/earshot) at the reviewed commit, in its own environment.
# Safe to run again. EARSHOT_VENV changes the folder.
set -euo pipefail
REV=613c86743cc912c1dbbbf7a8c54ac472184b5b05
V="${EARSHOT_VENV:-$HOME/.venvs/earshot}"
if [ "$(cat "$V/.earshot-rev" 2>/dev/null || true)" != "$REV" ]; then
  python3 -m venv "$V"
  "$V/bin/pip" install -q torch --index-url https://download.pytorch.org/whl/cpu
  "$V/bin/pip" install -q "earshot[listen,images] @ git+https://github.com/Leonxlnx/earshot@$REV"
  echo "$REV" > "$V/.earshot-rev"
fi
"$V/bin/earshot" doctor --fetch 2>/dev/null | head -1
echo "earshot: $V/bin/earshot"

#!/usr/bin/env bash
# Downloads the six reference repositories and two large design skills into this folder (shallow, not committed: they are large).
#   setup-toolkit.sh            all missing ones, at the versions pinned below
#   setup-toolkit.sh react      only the named ones
#   setup-toolkit.sh --latest [names]   move to the newest commit and print it, to update the pins
#   setup-toolkit.sh --check    verify what is on disk
# Needs only git. Nothing is installed or built.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
PINS="
react       frontend-frameworks/react               https://github.com/react/react                599f5cd016e136d27f191af4312be13d20284397
next.js     frontend-frameworks/next.js             https://github.com/vercel/next.js             bb76135c102b581f3ca4aa07cef0047b71cf727e
shadcn-ui   ui-component-libraries/shadcn-ui        https://github.com/shadcn-ui/ui               00d00f6a6c64c5854dcfa5be1351d9f00c57383c
ant-design  ui-component-libraries/ant-design       https://github.com/ant-design/ant-design      7a7cd3d5515449c83f2716e4386d6fa99ec08701
tailwindcss styling-systems/tailwindcss             https://github.com/tailwindlabs/tailwindcss   4a74dde2ee972de7f58548ac6f8b626ffc19f002
three.js    3d-and-visual-experiences/three.js      https://github.com/mrdoob/three.js            a4b7d83da139eb98d1db64a93deef319751abfc4
taste-skill ai-design-skills/taste-skill            https://github.com/Leonxlnx/taste-skill          033b4aa63209158a6a8dd90c8a20bc2e782efbca
img2threejs ai-design-skills/img2threejs            https://github.com/img2threejs/img2threejs        d4a67955a83f4b8c9a2a4da02fe9443f13c560e4
"
MODE=install
case "${1:-}" in --latest) MODE=latest; shift;; --check) MODE=check; shift;; esac
WANT=" $* "

one() { # name dir url commit
  local name=$1 dir=$2 url=$3 rev=$4 have
  have=$(git -C "$dir" rev-parse HEAD 2>/dev/null) && [ -d "$dir/.git" ] || have=
  if [ "$MODE" = check ]; then
    [ -n "$have" ] || { echo "MISSING $name"; return 1; }
    git -C "$dir" fsck --connectivity-only >/dev/null 2>&1 || { echo "BROKEN  $name"; return 1; }
    [ -z "$(git -C "$dir" status --porcelain | head -1)" ] || { echo "CHANGED $name"; return 1; }
    [ "$have" = "$rev" ] && echo "ok      $name ${have:0:7}" || echo "ok      $name ${have:0:7} (pin is ${rev:0:7})"
    return
  fi
  [ "$MODE" = latest ] && rev=HEAD
  if [ "$MODE" = install ] && [ "$have" = "$rev" ]; then echo "already $name"; return; fi
  mkdir -p "$dir"
  [ -d "$dir/.git" ] || git init -q "$dir"
  git -C "$dir" remote get-url origin >/dev/null 2>&1 || git -C "$dir" remote add origin "$url"
  # No --force on checkout: local edits stop the update instead of being lost.
  git -C "$dir" fetch -q --depth 1 origin "$rev" && git -C "$dir" -c advice.detachedHead=false checkout -q FETCH_HEAD \
    && echo "ready   $name $(git -C "$dir" rev-parse HEAD)" || { echo "FAILED  $name"; return 1; }
}

pids=()
while read -r name dir url rev; do
  [ -n "$name" ] || continue
  if [ "$WANT" != "  " ] && [[ "$WANT" != *" $name "* ]]; then continue; fi
  one "$name" "$dir" "$url" "$rev" & pids+=($!)
done <<< "$PINS"
bad=0
for p in ${pids[@]+"${pids[@]}"}; do wait "$p" || bad=1; done
[ ${#pids[@]} -gt 0 ] || { echo "No such repository:$WANT"; bad=1; }
exit $bad

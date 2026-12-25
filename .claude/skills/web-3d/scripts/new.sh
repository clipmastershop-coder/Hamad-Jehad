#!/bin/bash
# new.sh <folder>: copy the 3D starter and install its pinned packages
set -e
[ -n "$1" ] && [ ! -e "$1" ] || { echo "give a folder that does not exist yet"; exit 1; }
cp -r "$(dirname "$0")/../template" "$1"; cd "$1"; npm install --no-fund --no-audit --loglevel=error; echo "ready: $1"

#!/usr/bin/env bash
set -euo pipefail
DIR="${EC_DIR:-$HOME/effectcraft}"
REV=dfa38e9280a9ca421931f1f651d6f3b1c2763ef2 # v0.27.1, reviewed 2026-12-24
[ -d "$DIR/.git" ] || GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/storytold/effectcraft "$DIR"
cd "$DIR"
[ "$(git rev-parse HEAD)" = "$REV" ] || { git fetch --depth 1 origin "$REV"; git checkout -q --detach "$REV"; }
cargo build --release --locked -p effectcraft-cli
"$DIR/target/release/effectcraft-cli" --version

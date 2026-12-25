#!/usr/bin/env bash
# Builds ./preview: the site as plain files with relative paths, for any static host.
# Booking runs in the browser only, and says so. Nothing is sent or saved.
# Works in a temporary copy, so a running production build is left alone.
set -euo pipefail
cd "$(dirname "$0")/.."
root=$PWD
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cp -r app components config lib public ./*.json ./*.js ./*.ts "$tmp"
ln -s "$root/node_modules" "$tmp/node_modules"
(cd "$tmp" && PREVIEW=1 npx next build)
cd "$tmp/out"
rm -f robots.txt sitemap.xml
grep -rlE '/_next/|/images/|/icon\.svg' --include='*.html' --include='*.js' --include='*.txt' . |
  xargs sed -i -E 's#(["'"'"' (,\\])/(_next/|images/|icon\.svg)#\1\2#g'
find . -name '*.css' -exec sed -i 's#/_next/static/media/#../media/#g' {} +
rm -rf "$root/preview"
cp -r "$tmp/out" "$root/preview"
echo "Preview is ready in $root/preview"

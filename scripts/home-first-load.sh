#!/usr/bin/env bash
# Prints the homepage's first-load JS in gzipped bytes. Run after `npm run build`.
set -euo pipefail
cd "$(dirname "$0")/.."
html=.next/server/app/index.html
[ -f "$html" ] || { echo "missing $html: run npm run build first" >&2; exit 1; }
total=0
for p in $(grep -oE '/_next/static/chunks/[^"\\ ]+\.js' "$html" | sort -u); do
  f=".next/static/chunks/${p#/_next/static/chunks/}"
  [ -f "$f" ] || continue
  n=$(gzip -c "$f" | wc -c | tr -d ' ')
  total=$((total + n))
done
echo "$total"

#!/usr/bin/env bash
# Fails if the starter pack badge reaches the homepage's initial JS or CSS.
# The badge is loaded after the page is idle (components/starter-pack/
# StarterPackMount.tsx); none of it may be in the first load. Run after
# `npm run build`.
set -euo pipefail
html=.next/server/app/index.html
# Strings that survive minification and exist only in the badge's chunk:
# its asset paths, the clack's file and the toggle's label.
pattern='/starter-pack/logos/|clack\.mp3|mascot\.webp|mascot-frost\.webp|mascot-blur-|Show what I shipped'
css_pattern='StarterPack-module__'
hits=0
for c in $(grep -oE '/_next/static/chunks/[^"]+\.js' "$html" | sort -u); do
  f=".next${c#/_next}"
  if grep -qE "$pattern" "$f"; then echo "starter pack code in initial chunk: $c"; hits=1; fi
done
for c in $(grep -oE '<link[^>]*rel="stylesheet"[^>]*>' "$html" | grep -oE '/_next/static/[^"]+\.css' | sort -u); do
  f=".next${c#/_next}"
  if grep -qE "$css_pattern" "$f"; then echo "starter pack styles in homepage stylesheet: $c"; hits=1; fi
done
[ $hits -eq 0 ] && echo "starter pack: nothing in the homepage's first load"
exit $hits

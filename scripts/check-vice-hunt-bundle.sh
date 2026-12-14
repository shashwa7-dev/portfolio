#!/usr/bin/env bash
# Fails if the homepage's initial JS or CSS carries Vice Hunt (the game, its
# playlist, wallpapers or fonts): it must stay a lazy chunk behind /vice-hunt.
# A chunk or stylesheet the HTML references but that is missing on disk counts
# as a failure, so a broken build cannot pass silently.
set -euo pipefail
html=.next/server/app/index.html
pattern='xAgUYyosqVM|5dPwBWvmcbQ|/gta6/wallpapers|startHunt|preloadHunt|vice-hunt'
css_pattern='anton-latin'
hits=0
chunks=$(grep -oE '/_next/static/chunks/[^"]+\.js' "$html" | sort -u || true)
if [ -z "$chunks" ]; then echo "no initial chunks found in $html"; hits=1; fi
for c in $chunks; do
  f=".next${c#/_next}"
  if [ ! -f "$f" ]; then echo "referenced chunk missing: $c"; hits=1; continue; fi
  if grep -qE "$pattern" "$f"; then echo "Vice Hunt code in initial chunk: $c"; hits=1; fi
done
# Every stylesheet the homepage links, whatever the attribute order. None at
# all means the HTML changed shape and nothing was checked, so that fails too.
sheets=$(grep -oE '<link[^>]*rel="stylesheet"[^>]*>' "$html" | grep -oE '/_next/static/[^"]+\.css' | sort -u || true)
if [ -z "$sheets" ]; then echo "no stylesheets found in $html"; hits=1; fi
for c in $sheets; do
  f=".next${c#/_next}"
  if [ ! -f "$f" ]; then echo "referenced stylesheet missing: $c"; hits=1; continue; fi
  if grep -qE "$css_pattern" "$f"; then echo "Vice Hunt styles in homepage stylesheet: $c"; hits=1; fi
done
exit $hits

#!/bin/bash
# Führt einen Befehl aus, sobald einer von zwei Browser-Plätzen frei ist (8 GB RAM).
# tools/mit-browser.sh node tools/aufnahme.mjs ...
D="${TMPDIR:-/tmp}/frnt-browser"; mkdir -p "$D"
while :; do for n in 1 2; do
  if mkdir "$D/$n" 2>/dev/null; then echo $$ > "$D/$n/pid"; trap 'rm -rf "$D/'$n'"' EXIT INT TERM; "$@"; exit $?; fi
  p=$(cat "$D/$n/pid" 2>/dev/null); [ -n "$p" ] && ! kill -0 "$p" 2>/dev/null && rm -rf "$D/$n"
done; sleep 2; done

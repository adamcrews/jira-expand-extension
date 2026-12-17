#!/usr/bin/env bash
# Works out the version for the next release, so nobody has to edit the manifest.
# Prints two key=value lines for $GITHUB_OUTPUT:
#
#   latest  the newest vX.Y.Z release tag, or empty before the first release
#   next    the version a release of HEAD would get, or empty when extension/
#           has not changed since the latest release (nothing to ship)
#
# Releases count up from the latest tag, patch + 1. The manifest's version wins
# when it is higher, which is how to start a new minor or major version.
set -euo pipefail

latest=$(git tag --list 'v*' | grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' | sort -V | tail -n 1 || true)
next=$(jq -r .version extension/manifest.json)

if [ -n "$latest" ]; then
  if git diff --quiet "$latest" HEAD -- extension; then
    next=
  else
    IFS=. read -r major minor patch <<< "${latest#v}"
    next=$(printf '%s\n' "$major.$minor.$((patch + 1))" "$next" | sort -V | tail -n 1)
  fi
fi

echo "latest=$latest"
echo "next=$next"

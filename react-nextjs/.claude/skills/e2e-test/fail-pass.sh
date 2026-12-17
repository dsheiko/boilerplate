#!/usr/bin/env bash
# fail-pass.sh "<test command>" <file to revert>...
set -uo pipefail
cmd=$1; shift
delays=( 0 "${SLOW:-300}" ) # ms, fixtures.js slows the API down by API_DELAY
backup=$( mktemp -d )

restore() {
  for f in "$@"; do cp "$backup/$f" "$f"; done
}

for f in "$@"; do
  git cat-file -e "HEAD:./$f" || exit 3
  mkdir -p "$backup/$( dirname "$f" )"
  cp "$f" "$backup/$f" || exit 3
done

for ms in "${delays[@]}"; do
  API_DELAY=$ms bash -o pipefail -c "$cmd" || { echo "== FAILS with the change, API delay ${ms}ms"; exit 1; }
done

trap 'restore "$@"' EXIT
trap 'exit 130' INT TERM
for f in "$@"; do git show "HEAD:./$f" > "$f"; done
sleep "${SETTLE:-0}" # let the dev server recompile

for ms in "${delays[@]}"; do
  if API_DELAY=$ms bash -o pipefail -c "$cmd"; then
    echo "== PASSES without the change, API delay ${ms}ms, the test proves nothing"
    exit 2
  fi
done
echo "== PROVEN, if both errors above are your assertion"

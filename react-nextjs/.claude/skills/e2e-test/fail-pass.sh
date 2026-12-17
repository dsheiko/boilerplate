#!/usr/bin/env bash
# fail-pass.sh "<test command>" <file to revert>...
set -uo pipefail
cmd=$1; shift
backup=$( mktemp -d )

restore() {
  for f in "$@"; do cp "$backup/$f" "$f"; done
}

for f in "$@"; do
  git cat-file -e "HEAD:./$f" || exit 3
  mkdir -p "$backup/$( dirname "$f" )"
  cp "$f" "$backup/$f" || exit 3
done

bash -o pipefail -c "$cmd" || { echo "== FAILS with the change"; exit 1; }

trap 'restore "$@"' EXIT
trap 'exit 130' INT TERM
for f in "$@"; do git show "HEAD:./$f" > "$f"; done
sleep "${SETTLE:-0}" # let the dev server recompile

if bash -o pipefail -c "$cmd"; then
  echo "== PASSES without the change, the test proves nothing"
  exit 2
fi
echo "== PROVEN, if the error above is your assertion"
